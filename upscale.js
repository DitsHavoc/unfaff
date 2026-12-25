export function enhance(output,source,scale,progress,signal) {
  return new Promise((resolve,reject)=>{
    const w=source.width,h=source.height;
    const c=document.createElement("canvas");
    c.width=w;c.height=h;
    const ctx=c.getContext("2d");
    ctx.drawImage(source,0,0);
    const pixels=ctx.getImageData(0,0,w,h).data;
    c.width=c.height=1;
    const dest=output.getContext("2d",{willReadFrequently:true});
    const worker=new Worker("/upscale-worker.js",{type:"module"});
    const stop=()=>finish(new Error("Cancelled"));
    let timer;
    function finish(error) {
      clearTimeout(timer);
      worker.terminate();
      signal.removeEventListener("abort",stop);
      if(error) reject(error);
      else resolve();
    }
    function timeout() {
      clearTimeout(timer);
      timer=setTimeout(()=>finish(Error("Timed out")),60000);
    }
    signal.addEventListener("abort",stop,{once:true});
    worker.onerror=()=>finish(Error("Worker unavailable"));
    worker.onmessage=({data})=>{
      if(signal.aborted) return;
      try {
        if(data.error) throw Error("Model unavailable");
        const {tile,x,y,tw,th,done,total}=data;
        // Preserve the smooth alpha plane and blend at semi-transparent edges.
        const patch=dest.getImageData(x,y,tw,th);
        const rgba=patch.data;
        for(let i=0;i<tw*th;i++) {
          const strength=rgba[4*i+3]/255;
          for(let c=0;c<3;c++) rgba[i*4+c]+=strength*(tile[3*i+c]-rgba[i*4+c]);
        }
        dest.putImageData(patch,x,y);
        progress(done,total);
        if(done===total) finish();
        else timeout();
      } catch(error) { finish(error); }
    };
    timeout();
    try {worker.postMessage({pixels,w,h,scale},[pixels.buffer]);}
    catch(error) {finish(error);}
  });
}

export function compare(parent,original,output,label,add) {
  const box=add(parent,"section","");
  box.className="upCompare";
  const labels=add(box,"div","");
  add(labels,"b","Original");
  add(labels,"b",label);
  const view=add(box,"canvas","");
  view.setAttribute("aria-label","Original on the left, enlarged copy on the right");
  const slider=add(box,"input","");
  slider.type="range";
  slider.value="50";
  slider.setAttribute("aria-label","Compare original and enlarged image");
  const zoom=add(box,"button","Inspect centre",()=>{detail=!detail;render();});
  const {width:w,height:h}=output;
  const ratio=Math.min(1,850/w,390/h);
  let detail=false;
  function render() {
    // Store two small preview rasters so the large export canvas can be released.
    const active=detail?cropped:full;
    const {width,height}=active[0];
    view.width=width;
    view.height=height;
    view.style.width=width+"px";
    zoom.textContent=detail?"Show whole image":"Inspect centre";
    const x=Math.round(width*Number(slider.value)/100);
    const ctx=view.getContext("2d");
    if(x) ctx.drawImage(active[0],0,0,x,height,0,0,x,height);
    if(x<width) ctx.drawImage(active[1],x,0,width-x,height,x,0,width-x,height);
    if(x && x<width) {
      ctx.fillStyle="#201e20";
      ctx.fillRect(x-2,0,4,height);
      ctx.fillStyle="#ffda59";
      ctx.fillRect(x-1,0,2,height);
    }
    slider.setAttribute("aria-valuetext",slider.value+"% original");
  }
  function pair(crop) {
    const width=crop?Math.min(340,w):Math.max(1,Math.round(w*ratio));
    const height=crop?Math.min(260,h):Math.max(1,Math.round(h*ratio));
    return [original,output].map(img=>{
      const c=document.createElement("canvas");
      c.width=width;c.height=height;
      const ctx=c.getContext("2d");
      const sw=crop?width*img.width/w:img.width,sh=crop?height*img.height/h:img.height;
      ctx.imageSmoothingQuality="high";
      ctx.drawImage(img,(img.width-sw)/2,(img.height-sh)/2,sw,sh,0,0,width,height);
      return c;
    });
  }
  const full=pair(false),cropped=pair(true);
  zoom.hidden=w<=340 && h<=260;
  // The native range supports keyboard input. Dragging directly on the picture
  // also moves the divider and still allows vertical scrolling on a phone.
  function move(e) {
    const rect=view.getBoundingClientRect();
    slider.value=String(Math.round(100*(e.clientX-rect.left)/rect.width));
    render();
  }
  view.onpointerdown=e=>{
    if(!e.isPrimary || e.button!==0) return;
    view.setPointerCapture(e.pointerId);
    move(e);
  };
  view.onpointermove=e=>{if(view.hasPointerCapture(e.pointerId)) move(e);};
  slider.oninput=render;
  render();
}
