// Keep file inspection local and discard late results when the selection changes.
let pdfLibrary;
export async function loadPDF() {
  if (!window.PDFLib) {
    pdfLibrary ??= new Promise((resolve,reject)=>{
      const script=document.createElement("script");
      script.src="/pdf.js";
      script.onload=resolve;
      script.onerror=()=>{pdfLibrary=null;reject(Error());};
      document.head.append(script);
    });
    await pdfLibrary;
  }
  return window.PDFLib;
}

async function pageInfo(file) {
  if (file.size>15000000) return {};
  await loadPDF();
  const doc=await window.PDFLib.PDFDocument.load(await file.arrayBuffer(),{ignoreEncryption:true,updateMetadata:false});
  return doc.isEncrypted ? {locked:true} : {pages:doc.getPageCount()};
}

export async function imageInfo(file) {
  const url=URL.createObjectURL(file);
  try {
    const img=new Image();
    img.src=url;
    await img.decode();
    const head=new TextDecoder("latin1").decode(await file.slice(0,131072).arrayBuffer());
    return {w:img.naturalWidth,h:img.naturalHeight,tags:/Exif\x00\x00|eXIf|<x:xmpmeta/.test(head)};
  } finally { URL.revokeObjectURL(url); }
}

export async function smartDrop(panel,batch,choices,{add,tools,size,openTool,jobs,cancel}) {
  panel.hidden=false;
  panel.replaceChildren();
  const file=batch[0], count=batch.length, single=count===1;
  const total=batch.reduce((sum,f)=>sum+f.size,0);
  const title=add(panel,"b",(single?file.name:count+" files")+" · "+size(total));
  const note=add(panel,"div","Checking on this device…");
  note.className="dropNote";
  note.setAttribute("role","status");
  const prompt=add(panel,"h2",single?"What would you like to do with this file?":"What would you like to do with these files?");
  const fixes=add(panel,"div","");
  fixes.className="dropFixes";
  const footer=add(panel,"div","");
  footer.className="dropFooter";
  const more=add(footer,"details","");
  more.hidden=true;
  const summary=add(more,"summary","More tools");
  const list=add(more,"div","");
  const clear=add(footer,"button","Clear",()=>{
    cancel();
    panel.replaceChildren();
    panel.hidden=true;
    document.querySelector("#pick").focus();
  });
  // Put Clear last in the tab order even while the preview is loading.
  clear.className="dropClear";
  panel.scrollIntoView({block:"nearest"});
  if (total>100000000 || count>200 || batch.some(f=>!f.size)) {
    prompt.remove();
    note.textContent="Choose up to 200 non-empty files totalling 100 MB or less.";
    return;
  }
  const used=new Set();
  function fix(n,label,slug,preset,parent=fixes) {
    used.add(n);
    add(parent,"button",label||tools[n][1],()=>openTool(n,batch,slug,preset));
  }
  let message="", quick=false, hasTags=false;
  if (choices.includes(0)) {
    let info={};
    if(single) {
      try { info=await imageInfo(file); }
      catch { message="Couldn’t preview this image. Check the file before converting it."; }
      if (!note.isConnected) return;
    }
    const {w,h,tags}=info;
    hasTags=!!tags;
    quick=single && /\.(jpe?g|png|webp|bmp|avif)$/i.test(file.name) && w && w*h<=32000000 && Math.max(w,h)<=16384;
    if(w) title.textContent+=" · "+w+" × "+h+" px";
    if(!/\.(png|jpe?g|webp)$/i.test(file.name) || w*h>32000000 || Math.max(w,h)>16384)
      choices=choices.filter(n=>n<68);
    choices=choices.filter(n=>count<=({0:50,4:50,53:16,55:12}[n]||200));
    if(single) {
      fix(0,"Make the file smaller");
      fix(4,"Resize the photo");
    }
    const max=Math.max(...batch.map(f=>f.size));
    const limits=[[2e6,"2 MB"],[1e6,"1 MB"],[5e5,"500 KB"],[2e5,"200 KB"],[1e5,"100 KB"],[5e4,"50 KB"]]
      .filter(([bytes])=>max>bytes).slice(0,3);
    if(count<=50 && limits.length) {
      message ||= single?"Make a smaller copy or choose another fix.":"Limits apply to each picture. Smaller originals stay unchanged.";
      for(const [,label] of limits) {
        const email=single && label==="1 MB";
        fix(0,(email?"Email · ":"Up to ")+label+(single?"":" each"),
          email?"make-photo-smaller-for-email":"compress-image-to-"+label.toLowerCase().replace(" ",""));
      }
    } else if(single) {
      message ||= "Already 50 KB or less. Try a different size or format.";
    }
    if(!single) {
      fix(14,"Make one PDF");
      if(count<=50) fix(4,"Resize all");
      if(count<=12) fix(55,"Make a collage");
      message ||= "Combine these images or pick a batch tool.";
    } else {
      if(tags && choices.includes(71)) {
        message ||= "Choose a fix.";
        message+=" Metadata detected. Remove it before sharing if it’s private.";
        fix(71,"Remove hidden details");
      }
      if(w && w<800 && h<800 && choices.includes(69)) fix(69,"Enlarge image");
      if(h>w) fix(58,"Fit Instagram story","instagram-story-size");
      else if(w>h) fix(58,"Fit Facebook post",undefined,"Landscape post");
      fix(58,"Fit Instagram square","resize-image-for-instagram");
      if(w<=h) fix(58,"Fit Facebook post",undefined,"Landscape post");
      if(choices.includes(68)) fix(68,"Remove background");
      if(choices.includes(71) && !tags) fix(71,"Remove hidden details");
      if(/\.webp$/i.test(file.name)) fix(9,"Convert to JPG","webp-to-jpg");
      else fix(9,"Change format");
    }
    if(count<=20) fix(72,"Scan to PDF");
  } else if(choices.includes(1)) {
    if(!single) {
      fix(1,"Merge PDFs",count===2?"combine-two-pdfs":undefined);
      message="Check the order before combining these documents.";
    } else {
      let pdf={};
      try { pdf=await pageInfo(file); } catch { /* Keep manual tools available. */ }
      if(!note.isConnected) return;
      if(pdf.pages) title.textContent+=" · "+pdf.pages+(pdf.pages===1?" page":" pages");
      if(pdf.locked) {
        message="Protected PDF. You’ll need its password to unlock a copy.";
        fix(62,"Unlock with password");
        choices=[];
      } else {
        if(total>1e6 && !(pdf.pages>50)) fix(25,"Shrink for upload","reduce-pdf-size-for-upload");
        if(pdf.pages>1 && pdf.pages<=150) fix(1,"Reorder pages","reorder-pdf-pages");
        if(pdf.pages===1) fix(41);
        fix(23);fix(63);
        choices=choices.filter(n=>n!==62 || !pdf.pages);
      }
    }
  } else {
    if(choices.includes(64) && total>50000000)
      message="Large video. Compression can take a while on a phone.";
    for(const n of choices) fix(n);
    if(!choices.length) {
      message=single?"No specialist fix for this format. You can still package or rename it.":"Try one file type at a time for more fixes.";
      fix(2);fix(16);
    }
  }
  jobs.suggest(batch,footer);
  for(const n of [...choices,2,16]) if(!used.has(n)) fix(n,null,undefined,undefined,list);
  summary.textContent="More tools ("+list.childElementCount+")";
  more.hidden=!list.childElementCount;
  note.textContent=message||"Choose a fix. Your original stays on this device.";
  if(quick) {
    const box=add(panel,"div","");
    box.className="quickPhoto";
    title.before(box);
    prompt.remove();
    more.append(fixes,panel.querySelector(".jobBar"),list);
    summary.textContent="More tools and manual settings";
    if(hasTags) note.textContent="Metadata detected. This photo may contain private details.";
    else note.textContent="";
    jobs.quick(file,box,hasTags);
    panel.scrollIntoView({block:"start"});
  } else panel.scrollIntoView({block:"nearest"});
}
