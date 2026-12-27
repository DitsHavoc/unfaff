import {quickPhoto} from "./quick.js";
import {loadPDF} from "./smart.js";

const photos=".jpg,.jpeg,.png,.webp,.bmp,.avif";
const tasks=[
  ["email","Email photos","Up to 5 MB total. Multiple JPGs come in one ZIP.",photos],
  ["job","Prepare a job application","Combine DOCX, PDF and images into one PDF. Check layout and order before sending.",photos+",.docx,.pdf"],
  ["pages","Photos to one PDF","Fit each picture on an A4 page without cropping.",photos],
  ["ebay","Prepare eBay photos","Square 1600 px JPGs with a white background. Small images are enlarged to fit.",photos],
  ["whatsapp","Video for WhatsApp","Compress one video to MP4 with sound. First use loads about 31 MB.",".mp4,.mov,.webm,.m4v,.mkv,.avi",1],
  ["redact","Hide screenshot details","Mark private areas with solid covers. Export a fresh PNG.",photos,1],
];
function matches(task,files) {
  return files.length<=(task[4]||50) && files.every(f=>
    task[3].split(",").some(ext=>f.name.toLowerCase().endsWith(ext)));
}

async function picture(file,edge,square,encode,limit=Infinity) {
  const img=await createImageBitmap(file);
  try {
    const c=document.createElement("canvas");
    const ctx=c.getContext("2d");
    const fit=edge/Math.max(img.width,img.height);
    let factor=square?fit:Math.min(1,fit);
    for(let pass=0;pass<20;pass++) {
      const w=Math.max(1,Math.round(img.width*factor)),h=Math.max(1,Math.round(img.height*factor));
      c.width=square?edge:w;
      c.height=square?edge:h;
      ctx.fillStyle="white";
      ctx.fillRect(0,0,c.width,c.height);
      ctx.imageSmoothingQuality="high";
      ctx.drawImage(img,Math.floor((c.width-w)/2),Math.floor((c.height-h)/2),w,h);
      const blob=await encode(c,"jpeg",[.92,.84,.76][pass]||.72);
      if(blob.size<=limit) return blob;
      if(w===1 && h===1 && pass>=3) break;
      if(pass>=2) factor*=.78;
    }
    throw Error("Try a smaller batch.");
  } finally { img.close(); }
}

async function prepare(key,files,{encode,check},report) {
  const pdf=key==="job" || key==="pages";
  const lib=pdf && await loadPDF(), doc=pdf && await lib.PDFDocument.create();
  const entries={};
  let bytes=0, skipped=false;
  for(const [index,file] of files.entries()) {
    report("Preparing "+(index+1)+" of "+files.length+" · "+file.name);
    if(!pdf) {
      const square=key==="ebay";
      const blob=await picture(file,square?1600:2048,square,encode,square?Infinity:Math.floor(4950000/files.length));
      const name=key+"-"+String(index+1).padStart(2,"0")+".jpg";
      if(files.length===1) return {blob,name};
      bytes+=blob.size;
      check(bytes<=100000000,"The output exceeds 100 MB. Try fewer photos.");
      entries[name]=new Uint8Array(await blob.arrayBuffer());
    } else if(/\.(pdf|docx)$/i.test(file.name)) {
      let input=file;
      if(/\.docx$/i.test(file.name)) {
        const {office}=await import("./office.js");
        await office(60,file,0,{check,save:blob=>input=blob,say:msg=>{
          if(msg.includes("unsupported")) skipped=true;
          report(msg);
        }});
      }
      const source=await lib.PDFDocument.load(await input.arrayBuffer());
      check(doc.getPageCount()+source.getPageCount()<=200,"Use up to 200 pages.");
      for(const page of await doc.copyPages(source,source.getPageIndices())) doc.addPage(page);
    } else {
      check(doc.getPageCount()<200,"Use up to 200 pages.");
      const jpg=await picture(file,2400,false,encode);
      const img=await doc.embedJpg(await jpg.arrayBuffer());
      const [w,h]=img.width>img.height?[842,595]:[595,842];
      const {width,height}=img.scaleToFit(w-36,h-36);
      doc.addPage([w,h]).drawImage(img,{width,height,x:(w-width)/2,y:(h-height)/2});
    }
  }
  report("Finishing your copy…");
  if(pdf) {
    const blob=new Blob([await doc.save()],{type:"application/pdf"});
    return {blob,name:key==="job"?"application.pdf":"photos.pdf",
      note:doc.getPageCount()+(doc.getPageCount()===1?" page · ":" pages · ")+(skipped?"Some Word pictures were skipped. ":"")+"Check the PDF before sharing."};
  }
  const {zipSync}=await import("/zip.js");
  return {blob:new Blob([zipSync(entries,{level:0})],{type:"application/zip"}),name:key+"-photos.zip"};
}

export function workflows(api) {
  const {add,size,openTool,receive,cancel}=api;
  const menu=document.querySelector("#jobs"), panel=document.querySelector("#suggest");
  let revision=0, url, original;
  function reset(cancelNavigation=true) {
    revision++;
    if(cancelNavigation) cancel();
    if(url) URL.revokeObjectURL(url);
    if(original) URL.revokeObjectURL(original);
    url=original=null;
    if(menu) menu.open=false;
  }
  function start(task,batch) {
    reset();
    const [key,title,help]=task;
    const files=[...batch];
    panel.hidden=false;
    panel.replaceChildren();
    add(panel,"b",title);
    add(panel,"div",help).className="jobHelp";
    const note=add(panel,"div","");
    note.className="dropNote";
    note.setAttribute("role","status");
    const order=add(panel,"div","");
    order.className="jobOrder";
    const result=add(panel,"div","");
    result.className="jobResult";
    if(menu) add(panel,"button","Other fixes",()=>receive(files));
    add(panel,"button","Clear",()=>{
      reset();
      panel.hidden=true;
      panel.replaceChildren();
      document.querySelector("#pick").focus();
    });
    panel.scrollIntoView({block:"nearest"});
    if(!matches(task,files) || files.some(f=>!f.size) || files.reduce((a,f)=>a+f.size,0)>100000000) {
      note.textContent="Choose "+(task[4]?"one file":"up to 50 files")+" within 100 MB. Supported formats include "+task[3].replaceAll(",",", ")+".";
      return;
    }
    if(key==="whatsapp" || key==="redact") {
      note.textContent="Opening your file…";
      return openTool(key==="whatsapp"?64:46,files,undefined,key);
    }
    const input=add(panel,"input","");
    Object.assign(input,{type:"file",hidden:true,multiple:true,accept:task[3]});
    const extra=add(panel,"button","Add files",()=>input.click());
    result.after(extra);
    input.onchange=()=>{
      const next=files.concat([...input.files]);
      input.value="";
      if(!matches(task,next) || next.some(f=>!f.size) || next.reduce((a,f)=>a+f.size,0)>100000000) {
        note.textContent="Couldn’t add those files. Keep to 50 supported files and 100 MB in total. Your selection hasn’t changed.";
        return;
      }
      files.splice(0,files.length,...next);
      make();
    };
    async function make() {
      reset();
      const id=revision;
      result.replaceChildren();
      order.replaceChildren();
      extra.disabled=files.length>=50;
      for(const [n,f] of files.entries()) {
        const line=add(order,"div","");
        add(line,"span",(n+1)+". "+f.name);
        if(files.length>1) for(const delta of [-1,1]) {
          const j=n+delta;
          const btn=add(line,"button",delta<0?"↑":"↓",()=>{
            [files[j],files[n]]=[files[n],files[j]];
            make();
          });
          btn.disabled=j<0 || j>=files.length;
          btn.ariaLabel="Move "+f.name+(delta<0?" up":" down");
        }
        if(files.length>1) {
          const remove=add(line,"button","×",()=>{
            files.splice(n,1);
            make();
          });
          remove.ariaLabel="Remove "+f.name;
        }
      }
      function report(message) {
        if(id!==revision) throw Error();
        note.textContent=message;
      }
      try {
        report("Starting…");
        const output=await prepare(key,files.slice(),api,report);
        report(output.note||"Your copy is ready.");
        url=URL.createObjectURL(output.blob);
        if(output.blob.type==="image/jpeg") {
          const img=add(result,"img","");
          img.src=url;
          img.alt="Prepared photo";
        }
        const link=add(result,"a","Download "+output.name+" · "+size(output.blob.size));
        link.className="download";
        link.href=url;
        link.download=output.name;
        if(output.blob.type==="application/pdf") {
          const view=add(result,"a","View PDF");
          view.href=url;
          view.target="_blank";
          view.rel="noopener";
        }
      } catch(err) {
        if(id===revision) note.textContent=err.constructor.name==="Friendly"?err.message:
          "Couldn’t prepare this selection. Check that files open, PDFs are unlocked and the batch fits in memory.";
      }
    }
    make();
  }
  if(menu) for(const task of tasks) {
    const btn=add(menu.querySelector(".jobGrid"),"button","");
    add(btn,"strong",task[1]);
    add(btn,"small",task[2]);
    const input=add(menu,"input","");
    Object.assign(input,{type:"file",hidden:true,multiple:!task[4],accept:task[3],id:"job-"+task[0]});
    btn.onclick=()=>input.click();
    input.onchange=()=>{
      if(input.files.length) start(task,input.files);
      input.value="";
    };
  }
  function quick(file,box,hasTags) {
    async function make(key,limit) {
      if(key==="print") {
        const output=await prepare("pages",[file],api,()=>{});
        return {...output,detail:"Your photo fits on one A4 page. Open the PDF to print it."};
      }
      const social=key==="social";
      const target=limit ?? (key==="smaller"?Math.floor(file.size/2):key==="email"?1000000:2000000);
      const unchanged=()=>({blob:file,name:"copy-"+file.name,detail:"I kept the original format and quality."});
      if(key==="smaller" && file.size<2000)
        return {...unchanged(),detail:"This file is already tiny. I kept its quality."};
      if(!social && file.size<=target) return unchanged();
      const blob=await picture(file,social?1080:key==="form"?4096:2048,social,api.encode,social?Infinity:target);
      const name=file.name.replace(/\.[^.]+$/,"")+"-"+key+".jpg";
      const detail=social?"A 1,080 × 1,080 JPG with white space where needed. Nothing cropped.":
        "Your JPG fits within "+size(target)+". Transparent areas become white.";
      return {blob,name,detail};
    }
    quickPhoto({file,box,add,size,openTool,make,reset,hasTags,preview:(blob,source)=>{
      url=URL.createObjectURL(blob);
      if(blob!==source && blob.type!=="application/pdf") original=URL.createObjectURL(source);
      return {url,original};
    }});
  }
  function suggest(batch,footer) {
    const available=tasks.filter(task=>matches(task,batch));
    if(!available.length) return;
    const bar=add(panel,"div","");
    bar.className="jobBar";
    footer.before(bar);
    add(bar,"strong","Just fix it");
    for(const task of available) add(bar,"button",task[1],()=>start(task,batch)).title=task[2];
  }
  const direct=tasks.find(t=>"flow:"+t[0]===document.body.dataset.task);
  if(direct) document.querySelector("#file").accept=direct[3];
  return {suggest,quick,reset,run:files=>start(direct,files)};
}
