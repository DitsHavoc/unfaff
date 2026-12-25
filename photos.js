const $ = s => document.querySelector(s);
function canvas(w,h) {
  return Object.assign(document.createElement("canvas"),{width:w,height:h});
}
function fits(w,h) {
  return Math.max(w,h)<=16384 && w*h<=32000000;
}

async function sheet(bitmap,encode) {
  if (!window.PDFLib) await new Promise((resolve,reject)=>{
    const s=document.createElement("script");
    s.src="/pdf.js";
    s.onload=resolve;
    s.onerror=reject;
    document.head.append(s);
  });
  const src=canvas(bitmap.width,bitmap.height);
  src.getContext("2d").drawImage(bitmap,0,0);
  const pdf=await window.PDFLib.PDFDocument.create();
  const img=await pdf.embedPng(await (await encode(src,"png")).arrayBuffer());
  const page=pdf.addPage([432,288]), mm=72/25.4;
  for (const centre of [144,288]) {
    page.drawImage(img,{x:centre-17.5*mm,y:144-22.5*mm,width:35*mm,height:45*mm});
    for (const dx of [-1,1]) for (const dy of [-1,1]) {
      const x=centre+dx*17.5*mm,y=144+dy*22.5*mm;
      for (const [a,b] of [[dx,0],[0,dy]])
        page.drawLine({start:{x:x+3*a,y:y+3*b},end:{x:x+10*a,y:y+10*b},thickness:.5});
    }
  }
  return new Blob([await pdf.save()],{type:"application/pdf"});
}

export function photoEditor(tool,{add,clear,save,say,encode,size}) {
  const ai=tool===68, upscale=tool===69, passport=tool===70;
  const controls=$("#controls"), list=$("#list"), picker=$("#file");
  let bitmap,file,worker,mask,inference,revision=0;
  $("#work").classList.add("photoWork");
  picker.accept="image/jpeg,image/png,image/webp";
  picker.multiple=false;
  $("#pick").lastChild.textContent=" Choose image";
  $("#hint").textContent="Drop one JPG, PNG or WebP · Still images up to 32 MP";
  const row=add(controls,"div","");
  row.className="photoFields";
  function select(label,id,choices) {
    const el=add(add(row,"label",label),"select","");
    el.id=id;
    for(const [value,text] of choices) add(el,"option",text).value=value;
    el.onchange=()=>{ if (!file || bitmap) refresh(); };
    return el;
  }
  const mode=ai ? select("Background","background",[["","Transparent"],["white","White"],["black","Black"]])
    : upscale ? select("Enlarge by","scale",[[2,"2×"],[3,"3×"],[4,"4×"]])
    : passport ? select("Photo for","purpose",[["digital","UK digital application"],["print","Two 35 × 45 mm prints"]])
    : select("Clean copy","format",[["png","PNG · lossless"],["jpeg","JPG · smaller"]]);
  const style=upscale && select("Style","style",[["ai","AI · enhance detail"],["smooth","Smooth photo"],["pixel","Pixel art"]]);
  const info=add(controls,"div","");
  info.className="photoInfo";
  info.setAttribute("aria-live","polite");
  const meter=add(controls,"progress","");
  meter.hidden=true;
  meter.setAttribute("aria-label","AI enlargement progress");
  const maxAI=8000000;
  const go=add(controls,"button",ai?"Remove background":upscale?"Enlarge image":passport?"Make print PDF":"Remove metadata",run);
  go.id="go";
  const reset=add(controls,"button","Clear image");
  const preview=canvas(1,1);
  preview.setAttribute("aria-label","Image preview");
  function dispose() {
    revision++;
    inference?.abort();
    worker?.terminate();
    bitmap?.close();
    file=worker=bitmap=mask=null;
  }
  function draw(target,source) {
    const ctx=target.getContext("2d"), w=target.width,h=target.height;
    ctx.clearRect(0,0,w,h);
    ctx.imageSmoothingEnabled=style?.value!=="pixel";
    ctx.imageSmoothingQuality="high";
    ctx.drawImage(source,0,0,w,h);
    if (ai && mask) {
      ctx.globalCompositeOperation="destination-in";
      ctx.drawImage(mask,0,0,w,h);
      ctx.globalCompositeOperation="source-over";
    }
    if ((ai && mode.value) || mode.value==="jpeg") {
      ctx.globalCompositeOperation="destination-over";
      ctx.fillStyle=ai?mode.value:"white";
      ctx.fillRect(0,0,w,h);
      ctx.globalCompositeOperation="source-over";
    }
  }
  function refresh() {
    revision++;
    clear();
    info.replaceChildren();
    reset.hidden=!file;
    go.hidden=!bitmap || mode.value==="digital";
    go.disabled=false;
    if(passport) {
      const print=mode.value==="print";
      add(info,"p",print?"Use a correctly framed original with a 29–34 mm head height from crown to chin. Print at actual size on 6 × 4 inch professional photo paper. Switch off fit-to-page and borderless enlargement."
        :"Use an unedited colour photo taken in the last month. Include your head, shoulders and upper body. Leave cropping to the application service.");
      add(info,"a","Read GOV.UK photo rules ↗").href="https://www.gov.uk/photos-for-passports"+(print?"/photo-requirements":"");
    }
    if (!bitmap) return;
    const {width:w,height:h}=bitmap;
    draw(preview,bitmap);
    if (upscale) {
      const x=w*mode.value,y=h*mode.value;
      go.disabled=!fits(x,y);
      const neural=style.value==="ai";
      go.textContent=neural && x*y<=maxAI?"Enhance with AI":"Enlarge image";
      if(neural && !go.disabled) add(info,"span",x*y>maxAI?
        "Above the 8 MP AI limit. This size will use smooth scaling.":"Runs on your device. First use loads about 12 MB. You can cancel and keep your image.");
      add(info,"b",x+" × "+y+" px"+(go.disabled?" · Exceeds 32 MP or 16,384 px per side. Choose a smaller scale or source.":""));
    } else if (passport && mode.value==="digital") {
      const ok=w>=600 && h>=750, bytes=file.size>=50000 && file.size<=10000000;
      add(info,"p",(ok?"✓ Dimensions meet":"Dimensions fall below")+" the 600 × 750 px minimum.");
      add(info,"p",(bytes?"✓ File size within":"File size outside")+" 50 KB to 10 MB ("+file.size.toLocaleString("en-GB")+" bytes).");
      add(info,"b",ok && bytes?"Both size checks passed. Use the original if it meets the other rules.":"Take a new photo that meets both limits.");
      add(info,"p","Only dimensions and file size checked. Acceptance isn’t guaranteed.");
    } else if (passport) {
      go.disabled=Math.abs(w*9/(h*7)-1)>.005;
      add(info,"b",go.disabled?"This photo needs a 7:9 width-to-height ratio. Use an original framed for 35 × 45 mm prints.":"Proportions match. Check head height on the print.");
    } else if (ai) {
      go.textContent=mask?"Save cutout":"Remove background";
      if(mask) add(info,"b","Check the edges before sharing.");
    }
  }
  async function receive(batch) {
    busy(false);
    dispose();
    list.replaceChildren();
    refresh();
    if(batch.length!==1 || !/\.(png|webp|jpe?g)$/i.test(batch[0].name)) return say("Choose one JPG, PNG or WebP image.");
    file=batch[0];
    const id=revision;
    reset.hidden=false;
    say("Reading image…");
    try {
      const src=await createImageBitmap(file);
      if(id!==revision){src.close();return;}
      if(!fits(src.width,src.height)) {
        src.close();
        return say("Choose an image up to 32 MP and 16,384 px per side.");
      }
      bitmap=src;
      const ratio=Math.min(1,760/src.width,540/src.height);
      preview.width=Math.max(1,Math.round(src.width*ratio));
      preview.height=Math.max(1,Math.round(src.height*ratio));
      list.append(preview);
      add(list,"small",file.name+" · "+src.width+" × "+src.height+" px · "+size(file.size));
      refresh();
    } catch { if(id===revision) say("Couldn’t read this image. Try a different photo."); }
  }
  function busy(on) {
    for(const el of row.querySelectorAll("select")) el.disabled=on;
    go.disabled=on;
    if(!on) meter.hidden=true;
    reset.textContent=on?"Cancel":"Clear image";
  }
  reset.onclick=()=>{
    if(bitmap && go.disabled && reset.textContent==="Cancel"){
      inference?.abort();
      worker?.terminate();
      worker=null;
      busy(false);
      refresh();
      return;
    }
    dispose();busy(false);clear();list.replaceChildren();refresh();
  };
  async function run() {
    if(!bitmap || go.disabled) return;
    const id=++revision;
    clear();
    busy(true);
    let message="Your copy is ready.";
    say("Preparing your copy…");
    try {
      if(ai && !mask) {
        say("Finding the subject on this device… First use loads about 16 MB.");
        const input=canvas(320,320),ctx=input.getContext("2d");
        ctx.drawImage(bitmap,0,0,320,320);
        const pixels=ctx.getImageData(0,0,320,320).data;
        worker=new Worker("/ai-worker.js",{type:"module"});
        const finish=data=>{
          if(id!==revision)return;
          worker.terminate();
          worker=null;
          busy(false);
          if(data.error)return say(data.error);
          mask=canvas(320,320);
          mask.getContext("2d").putImageData(new ImageData(data.mask,320,320),0,0);
          refresh();
          run();
        };
        worker.onmessage=e=>finish(e.data);
        worker.onerror=()=>finish({error:"Couldn’t load background removal. Check your connection and try again."});
        worker.postMessage(pixels,[pixels.buffer]);
        return;
      }
      if(passport) {
        const blob=await sheet(bitmap,encode);
        if(id===revision) save(blob,"photo-prints.pdf");
      } else {
        const scale=upscale?Number(mode.value):1;
        const out=canvas(bitmap.width*scale,bitmap.height*scale);
        draw(out,bitmap);
        let up,method;
        if(upscale) {
          up=await import("./upscale.js");
          if(id!==revision) return;
          method=style.value;
          if(method==="ai" && out.width*out.height>maxAI) {
            method="smooth";
            message="Smooth copy ready. This size exceeds the 8 MP AI limit.";
          }
          if(method==="ai") {
            inference=new AbortController();
            meter.removeAttribute("value");
            meter.hidden=false;
            say("Loading the "+scale+"× model…");
            try {
              await up.enhance(out,bitmap,scale,(n,total)=>{
                meter.max=total;
                meter.value=n;
                say("Enhancing detail · "+Math.round(n*100/total)+"%");
              },inference.signal);
              if(id!==revision) return;
              say("Saving enhanced PNG…");
            } catch {
              if(id!==revision) return;
              draw(out,bitmap);
              method="smooth";
              message="AI couldn’t run here. A smooth copy is ready instead. You can retry AI with the same original.";
            }
          }
        }
        const type=mode.value==="jpeg"?"jpeg":"png";
        const blob=await encode(out,type,.95);
        if(id!==revision) return;
        if(upscale) {
          const label={ai:"AI",smooth:"Smooth",pixel:"Pixel art"}[method]+" · "+scale+"×";
          if(method!==style.value) add($("#result"),"small",message);
          up.compare($("#result"),bitmap,out,label,add);
          save(blob,method+"-"+scale+"x.png");
          out.width=out.height=1;
          $("#result").scrollIntoView({block:"start"});
        } else save(blob,(ai?"cutout":"clean-photo")+(type==="jpeg"?".jpg":".png"));
      }
      if(id===revision) say(message);
    } catch {
      if(id===revision) say("Couldn’t make a copy. Try a smaller image or a different browser.");
    } finally { if(id===revision && !worker) busy(false); }
  }
  refresh();
  return {receive,dispose};
}
