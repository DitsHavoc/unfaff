// Pages and marks use immutable snapshots. Page numbers refer to the original
// document even when a page is moved or deleted in the working copy.
function rotated(ctx,turn) {
  const {width:w,height:h}=ctx.canvas;
  ctx.translate([0,w,w,0][turn],[0,0,h,h][turn]);
  ctx.rotate(turn*Math.PI/2);
}
function draw(canvas,page,active) {
  const ctx=canvas.getContext("2d");
  const marks=active?page.marks.concat(active):page.marks;
  // Always burn covers last, even if another tool was used after redaction.
  for(const cover of [false,true]) for(const a of marks) {
    if((a.type==="Redact")!==cover) continue;
    ctx.save();
    rotated(ctx,(page.turn-a.turn+4)%4);
    const [x,y]=a.points[0];
    ctx.fillStyle=ctx.strokeStyle=a.colour;
    ctx.lineJoin=ctx.lineCap="round";
    if(cover) {
      const [u,v]=a.points.at(-1);
      const l=Math.floor(Math.min(x,u)),t=Math.floor(Math.min(y,v));
      ctx.fillStyle="#000";
      ctx.fillRect(l,t,Math.ceil(Math.max(x,u))-l,Math.ceil(Math.max(y,v))-t);
    } else if(a.type==="Text") {
      ctx.font=a.size+"px sans-serif";
      ctx.fillText(a.text,x,y);
    } else if(a.type==="Signature") {
      ctx.drawImage(a.stamp,x,y,a.stampWidth,a.stampHeight);
    } else {
      ctx.lineWidth=a.size;
      if(a.type==="Highlight") {
        ctx.globalAlpha=.4;
        ctx.strokeStyle="#ffde00";
      }
      ctx.beginPath();
      ctx.moveTo(x,y);
      for(const pt of a.points) ctx.lineTo(...pt);
      if(a.points.length===1) ctx.lineTo(x+.1,y);
      ctx.stroke();
    }
    ctx.restore();
  }
}

async function savePages(doc,file,pages,flat,{say,encode},render) {
  const {PDFDocument,degrees}=window.PDFLib;
  const dest=await PDFDocument.create();
  if(flat) {
    // Never copy any PDF objects or embed a source image on this path.
    for(const [i,item] of pages.entries()) {
      say("Flattening page "+(i+1)+" of "+pages.length+"…");
      const source=await doc.getPage(item.id);
      const {canvas,w,h}=await render(source,1600,item.turn);
      draw(canvas,item);
      const png=await dest.embedPng(await (await encode(canvas,"png")).arrayBuffer());
      dest.addPage([w,h]).drawImage(png,{x:0,y:0,width:w,height:h});
      canvas.width=canvas.height=1;
      source.cleanup();
    }
  } else {
    const src=await PDFDocument.load(await file.arrayBuffer());
    const copies=await dest.copyPages(src,pages.map(p=>p.id-1));
    for(const [i,page] of copies.entries()) {
      const item=pages[i];
      const deg=((page.getRotation().angle+90*item.turn)%360+360)%360;
      page.setRotation(degrees(deg));
      dest.addPage(page);
      if(!item.marks.length) continue;
      const {x,y,width:w,height:h}=page.getCropBox();
      const overlay=document.createElement("canvas");
      const {width,height}= (await doc.getPage(item.id)).getViewport({scale:1,rotation:deg});
      overlay.width=Math.max(1,Math.round(1600*width/Math.max(width,height)));
      overlay.height=Math.max(1,Math.round(1600*height/Math.max(width,height)));
      draw(overlay,item);
      const image=await dest.embedPng(await (await encode(overlay,"png")).arrayBuffer());
      page.drawImage(image,{
        x:x+([90,180].includes(deg)?w:0),y:y+([180,270].includes(deg)?h:0),
        width:deg%180?h:w,height:deg%180?w:h,rotate:degrees(deg)
      });
      overlay.width=overlay.height=1;
    }
  }
  return new Blob([await dest.save()],{type:"application/pdf"});
}

function point(canvas,e) {
  const r=canvas.getBoundingClientRect();
  return [canvas.width*Math.max(0,Math.min(1,(e.clientX-r.left)/r.width)),
    canvas.height*Math.max(0,Math.min(1,(e.clientY-r.top)/r.height))];
}
function signature(parent,add) {
  const pad=add(parent,"canvas","");
  pad.width=720;
  pad.height=220;
  pad.ariaLabel="Draw a signature here";
  let line=null,box=null;
  const ctx=pad.getContext("2d");
  ctx.strokeStyle="#153071";
  ctx.lineWidth=5;
  ctx.lineCap="round";
  pad.onpointerdown=e=>{
    if(!e.isPrimary) return;
    pad.setPointerCapture(e.pointerId);
    line=point(pad,e);
  };
  pad.onpointermove=e=>{
    if(!line||!e.isPrimary) return;
    const end=point(pad,e);
    ctx.beginPath();
    ctx.moveTo(...line);
    ctx.lineTo(...end);
    ctx.stroke();
    for(const [x,y] of [line,end]) {
      box??=[x,y,x,y];
      box=[Math.min(box[0],x),Math.min(box[1],y),Math.max(box[2],x),Math.max(box[3],y)];
    }
    line=end;
  };
  pad.onlostpointercapture=()=>line=null;
  let cached=null;
  add(parent,"button","Clear signature",()=>{
    ctx.clearRect(0,0,pad.width,pad.height);
    box=cached=null;
  });
  pad.addEventListener("pointerdown",()=>cached=null);
  return ()=>{
    if(!box) return null;
    if(cached) return cached;
    const [x,y,r,b]=box;
    cached=document.createElement("canvas");
    cached.width=Math.ceil(r-x)+12;
    cached.height=Math.ceil(b-y)+12;
    cached.getContext("2d").drawImage(pad,6-x,6-y);
    return cached;
  };
}

export async function editor(doc,file,sign,api,render) {
  const {add,save,say,check}=api;
  check(doc.numPages<=200,"This editor supports up to 200 pages. Split the PDF first.");
  const res=document.querySelector("#result"),ui=add(res,"div","");
  ui.className="edit";
  let pages=Array.from({length:doc.numPages},(_,i)=>({id:i+1,turn:0,marks:[]}));
  let index=0,active=null;
  const current=()=>pages[index];
  const past=[],future=[];
  const row=()=>{const r=add(ui,"div","");r.className="tools";return r;};
  const nav=row();
  const prev=add(nav,"button","←",()=>navigate(index-1));
  prev.ariaLabel="Previous page";
  const number=add(nav,"b","");
  const next=add(nav,"button","→",()=>navigate(index+1));
  next.ariaLabel="Next page";
  const jump=add(nav,"select","");
  jump.ariaLabel="Jump to page";
  jump.onchange=()=>navigate(jump.selectedIndex);
  const zoom=add(nav,"select","");
  zoom.ariaLabel="Page zoom";
  for(const s of ["Fit","150%","200%","300%"]) add(zoom,"option",s);
  const pan=add(nav,"button","Pan",()=>{
    pan.setAttribute("aria-pressed",String(pan.getAttribute("aria-pressed")!=="true"));
    layer.style.cursor=pan.getAttribute("aria-pressed")==="true"?"grab":"crosshair";
    tip.textContent=pan.getAttribute("aria-pressed")==="true"
      ?"Drag to move around the page. Tap Pan again to resume editing.":tips[mode.value];
  });
  pan.setAttribute("aria-pressed","false");
  const manage=add(ui,"details","");
  add(manage,"summary","Manage pages");
  const actions=add(manage,"div","");
  actions.className="tools";
  const earlier=add(actions,"button","Move earlier",()=>move(-1));
  const later=add(actions,"button","Move later",()=>move(1));
  add(actions,"button","Rotate 90°",()=>change({...current(),turn:(current().turn+1)%4}));
  const remove=add(actions,"button","Delete page",()=>commit(pages.filter((_,j)=>j!==index),Math.min(index,pages.length-2)));
  const tools=row();
  const modes=["Text","Signature","Pen","Highlight","Redact"];
  const mode=add(tools,"select","");
  mode.ariaLabel="Mark type";
  for(const t of modes) add(mode,"option",t);
  mode.value=sign?"Pen":"Text";
  const colour=add(tools,"input","");
  colour.type="color";
  colour.value="#153071";
  colour.ariaLabel="Ink colour";
  const size=add(tools,"select","");
  size.ariaLabel="Mark size";
  for(const s of ["Small","Medium","Large","Extra large"]) add(size,"option",s);
  size.selectedIndex=1;
  const undo=add(tools,"button","Undo",()=>restore(past,future));
  const redo=add(tools,"button","Redo",()=>restore(future,past));
  const text=add(ui,"input","");
  text.placeholder="Type here, then tap the page";
  text.ariaLabel="Text to place";
  text.maxLength=180;
  const pad=add(ui,"section","");
  pad.className="signaturePad";
  const stamp=signature(pad,add);
  const tip=add(ui,"p","");
  const pane=add(ui,"section","");
  pane.className="pdfPane";
  const stage=add(pane,"div","");
  stage.className="stage";
  const layer=add(stage,"canvas","");
  zoom.onchange=()=>{
    stage.style.maxWidth=zoom.selectedIndex?"none":"650px";
    stage.style.width=zoom.selectedIndex?zoom.value:"100%";
  };
  const notice=add(ui,"p","");
  notice.setAttribute("role","status");
  const redacted=()=>pages.some(p=>p.marks.some(a=>a.type==="Redact"));
  const submit=add(ui,"button","",async()=>{
    if(active||!past.length) return;
    invalidate();
    const flat=redacted();
    const work=document.querySelector("#work");
    work.inert=true;
    try {
      const blob=await savePages(doc,file,pages,flat,api,render);
      if(!ui.isConnected) return;
      save(blob,flat?"redacted.pdf":sign?"signed.pdf":"edited.pdf");
      say("Ready. Open your copy and check every page before sharing.");
      res.querySelector(".download").scrollIntoView({block:"nearest"});
    } catch {
      if(ui.isConnected) say("Couldn’t save this copy. Try a smaller PDF. Your edits are still here.");
    } finally { work.inert=false; }
  });
  function invalidate() {
    const link=res.querySelector(".download");
    if(link) {URL.revokeObjectURL(link.href);link.remove();}
    say("");
  }
  function update() {
    const flat=redacted();
    prev.disabled=earlier.disabled=index===0;
    next.disabled=later.disabled=index===pages.length-1;
    remove.disabled=pages.length===1;
    number.textContent=(index+1)+" / "+pages.length;
    jump.replaceChildren();
    for(const p of pages) add(jump,"option","Original "+p.id);
    jump.selectedIndex=index;
    undo.disabled=submit.disabled=!past.length;
    redo.disabled=!future.length;
    submit.textContent=flat?"Save redacted PDF":sign?"Save signed PDF":"Save edited PDF";
    notice.className=flat?"flattenNotice":"";
    notice.textContent=flat?"Redaction turns every page into an image. Searchable text, links, forms and digital signatures will be lost. Check all sensitive areas.":
      "Save a separate copy. Check forms and links. Changes can invalidate digital signatures.";
  }
  function paint() {
    layer.getContext("2d").clearRect(0,0,layer.width,layer.height);
    draw(layer,current(),active);
  }
  async function show() {
    ui.inert=true;
    const item=current();
    try {
      const source=await doc.getPage(item.id);
      const {canvas}=await render(source,1600,item.turn);
      source.cleanup();
      stage.replaceChildren(canvas,layer);
      layer.width=canvas.width;
      layer.height=canvas.height;
      pane.scrollTo(0,0);
      paint();
      update();
    } finally {ui.inert=false;}
  }
  async function apply(state) {
    const old={pages,index},before=current();
    pages=state.pages;
    index=state.index;
    active=null;
    try {
      if(before.id!==current().id || before.turn!==current().turn) await show();
      else {paint();update();}
      return true;
    } catch {
      pages=old.pages;
      index=old.index;
      update();
      say("This page could not be displayed.");
      return false;
    }
  }
  function navigate(index) {return apply({pages,index});}
  async function commit(next,i=index) {
    const old={pages,index};
    invalidate();
    if(await apply({pages:next,index:i})) {
      past.push(old);
      future.length=0;
      update();
    }
  }
  function move(delta) {
    const reordered=pages.slice(),j=index+delta;
    [reordered[index],reordered[j]]=[reordered[j],reordered[index]];
    return commit(reordered,j);
  }
  function change(item) {
    const next=pages.slice();
    next[index]=item;
    return commit(next);
  }
  async function restore(from,to) {
    if(!from.length) return;
    const old={pages,index};
    invalidate();
    if(await apply(from.at(-1))) {
      to.push(old);
      from.pop();
      update();
    }
  }
  const tips={
      Text:"Tap or drag to place new text. Existing PDF text stays unchanged.",
      Signature:"Sign in the box, then tap the page to stamp it. You can reuse it on other pages in this session.",
      Pen:"Draw directly on the page with your finger, mouse or stylus.",
      Highlight:"Drag across the text you want to highlight.",
      Redact:"Drag a rectangle over private details. Cover the edges too. Only the black areas will be removed."
  };
  mode.onchange=()=>{
    const type=mode.value;
    text.hidden=type!=="Text";
    pad.hidden=type!=="Signature";
    colour.hidden=!["Text","Pen"].includes(type);
    size.hidden=type==="Redact";
    pan.setAttribute("aria-pressed","false");
    layer.style.cursor="crosshair";
    tip.textContent=tips[type];
  };
  mode.onchange();
  function position(e) {
    const pt=point(layer,e);
    if(active.type==="Text" || active.type==="Signature") {
      const ctx=layer.getContext("2d");
      ctx.font=active.size+"px sans-serif";
      const w=active.stampWidth || ctx.measureText(active.text).width;
      const h=active.stampHeight || active.size;
      pt[0]=Math.max(0,Math.min(pt[0],layer.width-w));
      pt[1]=active.stamp?Math.max(0,Math.min(pt[1],layer.height-h)):Math.max(h,Math.min(pt[1],layer.height-6));
      active.points=[pt];
    } else if(active.type==="Redact" && active.points.length) active.points[1]=pt;
    else active.points.push(pt);
    paint();
  }
  let panning;
  layer.onpointerdown=e=>{
    if(!e.isPrimary || e.button!==0 || active) return;
    if(pan.getAttribute("aria-pressed")==="true") {
      panning=[e.clientX+pane.scrollLeft,e.clientY+pane.scrollTop];
      layer.setPointerCapture(e.pointerId);
      return;
    }
    const type=mode.value,signature=type==="Signature"?stamp():null;
    if(type==="Text" && !text.value.trim()) return text.focus();
    if(type==="Signature" && !signature) return say("Draw a signature in the box first.");
    if(type==="Text") {
      const ctx=layer.getContext("2d");
      ctx.font=[20,32,46,64][size.selectedIndex]+"px sans-serif";
      if(ctx.measureText(text.value).width>layer.width)
        return say("This line is too long. Choose smaller text or place it in separate lines.");
    }
    invalidate();
    layer.setPointerCapture(e.pointerId);
    const widths=type==="Pen"?[2,4,8,14]:[20,32,46,64];
    active={type,stamp:signature,size:widths[size.selectedIndex],colour:colour.value,
      text:text.value,turn:current().turn,points:[]};
    if(signature) {
      const ratio=Math.min(active.size*10/signature.width,layer.width/signature.width,layer.height/signature.height,active.size*5/signature.height);
      active.stampWidth=signature.width*ratio;
      active.stampHeight=signature.height*ratio;
    }
    position(e);
  };
  layer.onpointermove=e=>{
    if(!e.isPrimary) return;
    if(panning) pane.scrollTo(panning[0]-e.clientX,panning[1]-e.clientY);
    else if(active) position(e);
  };
  layer.onpointerup=e=>{
    if(!active || !e.isPrimary) return;
    position(e);
    const mark=active;
    active=null;
    if(mark.type==="Redact" && mark.points[0].some((v,i)=>Math.abs(v-mark.points[1][i])<2)) {
      paint();
      return say("Drag out a rectangle to redact the area.");
    }
    change({...current(),marks:current().marks.concat(mark)});
  };
  layer.onlostpointercapture=layer.onpointercancel=()=>{panning=null;if(active){active=null;paint();}};
  await show();
  document.querySelector("#controls").hidden=true;
  say("Page ready. Choose a mark or manage pages below.");
}
