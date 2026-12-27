export function startReader(examples,analyse){
  const $=id=>document.getElementById(id);
  const input=$("message"),panel=$("findings");
  const dialog=input.closest("dialog");
  dialog?.addEventListener("close",clear);
  function reset(){
    panel.hidden=true;
    $("signs").replaceChildren();
    $("inputError").textContent="";
  }
  function clear(){
    removeShot();
    input.value="";
    reset();
  }
  input.oninput=reset;
  window.addEventListener("pagehide",clear);
  $("erase").onclick=$("another").onclick=()=>{clear();input.focus();};
  $("inspect").onclick=()=>{
    reset();
    const raw=input.value.trim();
    if(!raw || raw.length>20000){
      $("inputError").textContent=raw?"Try a shorter section of up to 20,000 characters.":"Paste a message first or choose an example.";
      input.focus();
      return;
    }
    analyse(raw);
    panel.hidden=false;
    $("outcome").focus({preventScroll:true});
    panel.scrollIntoView({block:"start"});
  };
  document.querySelectorAll("#samples button").forEach((button,i)=>{
    button.onclick=()=>{
      if(input.value.trim() && !examples.includes(input.value) && !confirm("Replace your message with an example?")) return;
      removeShot();
      input.value=examples[i];
      reset();
      input.focus();
    };
  });

  // Only load the local OCR engine when somebody chooses an image.
  const picker=$("shotFile"), review=$("shotReview"), preview=review.querySelector("img");
  const statusLine=$("readStatus"), label=document.querySelector('label[for="message"]');
  const defaultLabel=label.textContent;
  let reading, readerScript;
  function busy(state){
    input.readOnly=state;
    $("inspect").disabled=state;
    $("pickShot").disabled=state;
    $("stopRead").hidden=!state;
    input.setAttribute("aria-busy",String(state));
  }
  function stopReading(){
    if(!reading) return;
    const job=reading;
    reading=null;
    clearTimeout(job.timer);
    job.worker?.terminate();
    if(job.url) URL.revokeObjectURL(job.url);
    busy(false);
  }
  function removeShot(){
    stopReading();
    if(preview.hasAttribute("src")) URL.revokeObjectURL(preview.src);
    preview.removeAttribute("src");
    review.hidden=true;
    review.open=false;
    statusLine.textContent="";
    label.textContent=defaultLabel;
    picker.value="";
  }
  function loadReader(){
    if(window.Tesseract) return Promise.resolve();
    if(!readerScript) readerScript=new Promise((resolve,reject)=>{
      const script=document.createElement("script");
      script.onload=resolve;
      script.onerror=()=>{ readerScript=null;script.remove();reject(); };
      script.src="/ocr.js";
      document.head.append(script);
    });
    return readerScript;
  }
  function prepareImage(image){
    const w=image.naturalWidth,h=image.naturalHeight;
    if(!w||!h||w*h>32000000) return null;
    // Keep small letters legible, but cap memory on phones and long captures.
    const scale=Math.min(2,Math.max(1,1100/w),Math.sqrt(4200000/(w*h)),4200/Math.max(w,h));
    const canvas=document.createElement("canvas");
    canvas.width=Math.max(1,Math.round(w*scale));
    canvas.height=Math.max(1,Math.round(h*scale));
    const ctx=canvas.getContext("2d",{willReadFrequently:true});
    ctx.fillStyle="white";
    ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.drawImage(image,0,0,canvas.width,canvas.height);
    const pixels=ctx.getImageData(0,0,canvas.width,canvas.height);
    const data=pixels.data;
    let dark=0;
    for(let i=0;i<data.length;i+=4){
      const grey=(data[i]*77+data[i+1]*150+data[i+2]*29)>>8;
      data[i]=data[i+1]=data[i+2]=grey;
      if(grey<110) dark++;
    }
    if(dark>data.length/8){
      for(let i=0;i<data.length;i+=4) data[i]=data[i+1]=data[i+2]=255-data[i];
    }
    ctx.putImageData(pixels,0,0);
    return canvas;
  }
  async function readShot(file){
    if(reading||!file||(dialog&&!dialog.open)) return;
    if(!["image/png","image/jpeg","image/webp"].includes(file.type)||file.size>15*1024*1024){
      statusLine.textContent="Choose a PNG, JPG or WebP screenshot up to 15 MB. You can also paste the words below.";
      return;
    }
    if(input.value.trim()&&!confirm("Replace your current message if the screenshot can be read?")) return;
    reset();
    const job=reading={url:URL.createObjectURL(file)};
    busy(true);
    function fail(message){
      if(reading!==job) return;
      stopReading();
      statusLine.textContent=message;
    }
    const unavailable="The reader couldn’t start. Try again online, refresh your offline pack or paste the words below.";
    job.timer=setTimeout(()=>fail("That took too long. Try a smaller screenshot or paste the words below."),90000);
    statusLine.textContent="Opening your screenshot…";
    let canvas;
    try{
      const image=new Image();
      image.src=job.url;
      await image.decode();
      if(reading!==job) return;
      canvas=prepareImage(image);
      if(!canvas) return fail("Please crop the screenshot to just the message and try again.");
      statusLine.textContent="Getting the English text reader ready…";
      await loadReader();
      if(reading!==job) return;
      const base=location.origin;
      const worker=await window.Tesseract.createWorker("eng",1,{
        workerPath:base+"/worker.min.js",workerBlobURL:false,cacheMethod:"none",
        corePath:base+"/tesseract-core-lstm.wasm.js",langPath:base,
        errorHandler:()=>fail(unavailable),
        logger:m=>{
          if(reading===job&&m.status==="recognizing text")
            statusLine.textContent="Reading words… "+Math.round(m.progress*100)+"%";
        }
      });
      if(reading!==job){worker.terminate();return;}
      job.worker=worker;
      const {data}=await worker.recognize(canvas);
      if(reading!==job) return;
      const text=data.text.trim();
      if(!/[a-z]{2}/i.test(text))
        return fail("I couldn’t find readable words. Crop to the message, try a clearer screenshot or paste the text.");
      if(preview.hasAttribute("src")) URL.revokeObjectURL(preview.src);
      preview.src=job.url;
      job.url=null;
      review.open=false;
      review.hidden=false;
      input.value=text;
      input.scrollTop=0;
      stopReading();
      label.textContent="Review and edit the words";
      statusLine.textContent=(data.confidence<65?"Some words were hard to read. ":"")+`Check for mistakes or missing lines. Then choose “${$("inspect").textContent}”.`;
      statusLine.scrollIntoView({block:"nearest"});
    }catch{
      fail(canvas?unavailable:"I couldn’t open that image. Try a different screenshot or paste the message.");
    }finally{
      if(canvas) canvas.width=canvas.height=1;
    }
  }
  $("stopRead").onclick=()=>{
    stopReading();
    statusLine.textContent="Reading cancelled.";
    $("pickShot").focus();
  };
  $("pickShot").onclick=()=>picker.click();
  picker.onchange=()=>{
    const file=picker.files[0];
    picker.value="";
    readShot(file);
  };
  if(!dialog) document.addEventListener("readshot",event=>readShot(event.detail),{once:true});
  document.addEventListener("paste",event=>{
    if(dialog&&!dialog.open) return;
    const image=[...event.clipboardData.files].find(file=>file.type.startsWith("image/"));
    if(image){event.preventDefault();readShot(image);}
  });
  const box=document.querySelector(".messageBox");
  document.addEventListener("dragover",event=>{
    if(dialog&&!dialog.open) return;
    if(!event.dataTransfer.types.includes("Files")) return;
    event.preventDefault();
    box.classList.add("dragShot");
  });
  document.addEventListener("dragleave",event=>{
    if(dialog&&!dialog.open) return;
    if(!event.relatedTarget) box.classList.remove("dragShot");
  });
  document.addEventListener("drop",event=>{
    if(dialog&&!dialog.open) return;
    box.classList.remove("dragShot");
    if(!event.dataTransfer.files.length) return;
    event.preventDefault();
    readShot(event.dataTransfer.files[0]);
  });
}
