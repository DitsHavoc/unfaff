// Both panes use the actual files. The detail bar measures linear resolution,
// never a quality score inferred from how many bytes the encoder saved.
export function comparePhotos(parent,{original,copy,type,add,square=false}) {
  const host=add(parent,"div","");
  host.className="photoCheck";
  const box=add(host,"div","");
  box.className=square?"splitView squareFit":"splitView";
  const images=[original,copy].map((src,index)=>{
    const pane=add(box,"div","");
    pane.className="splitPane";
    const image=add(pane,"img","");
    image.alt=index?"Finished copy":"Original photo";
    image.draggable=false;
    image.src=src;
    return image;
  });
  const slider=add(box,"input","");
  Object.assign(slider,{type:"range",min:"0",max:"100",value:"50",ariaLabel:"Compare photos. Original on the left, copy on the right."});
  const bar=add(host,"div","");
  bar.className="splitButtons";
  function update() {
    const value=slider.valueAsNumber;
    box.style.setProperty("--cut",value+"%");
    slider.setAttribute("aria-valuetext",value+"% original, "+(100-value)+"% copy");
    for(const b of bar.querySelectorAll("[data-position]"))
      b.setAttribute("aria-pressed",b.dataset.position===slider.value);
  }
  for(const [text,value] of [["Original",100],["Split",50],["Copy",0]]) {
    const button=add(bar,"button",text,()=>{slider.value=value;update();});
    button.dataset.position=value;
  }
  slider.oninput=update;
  update();
  const zoom=add(bar,"button","2× zoom",()=>{
    const on=box.classList.toggle("closer");
    zoom.setAttribute("aria-pressed",on);
  });
  zoom.setAttribute("aria-pressed","false");
  add(host,"small","Drag the handle or choose a view.");
  const info=add(host,"div","");
  info.className="photoDetail";
  Promise.all(images.map(image=>image.decode())).then(()=>{
    if(!host.isConnected) return;
    const [a,b]=images;
    const w=a.naturalWidth,h=a.naturalHeight,x=b.naturalWidth,y=b.naturalHeight;
    box.style.aspectRatio=x+"/"+y;
    // Square social copies have white padding, so measure the picture inside.
    const ratio=square?x/Math.max(w,h):x/w;
    const reduction=Math.floor((1-ratio)*100);
    const label=ratio<1?"Photo scaled down by "+(reduction||"less than 1")+"%":ratio>1?"Enlarged picture":"Same picture dimensions";
    const detail=add(info,"div","");
    detail.className="resolution";
    add(detail,"strong",label);
    if(ratio<1) {
      const meter=add(detail,"span","");
      meter.setAttribute("aria-hidden","true");
      meter.style.setProperty("--retained",100-reduction+"%");
    }
    add(info,"small",w+" × "+h+" → "+x+" × "+y+" pixels");
    const hint=ratio>1?"Enlarging won’t add new detail.":ratio<1?"Fine details may look softer.":/image\/(jpeg|webp)/.test(type)?"Compression can soften fine details.":"";
    if(hint) add(info,"small",hint+" Check at 2× zoom.");
  }).catch(()=>{
    if(host.isConnected) host.textContent="Preview unavailable. Open your saved copy to check it.";
  });
}
