import {loadPDF} from "./smart.js";

const full=()=>[[0,0],[1,0],[1,1],[0,1]];
const valid=points=>points.every(([x,y],i)=>{
  const [a,b]=points[(i+1)%4], [c,d]=points[(i+2)%4];
  return (a-x)*(d-y)-(b-y)*(c-x)>.01;
});

function scaled(image,limit){
  const canvas=document.createElement("canvas");
  const scale=Math.min(1,limit/Math.max(image.width,image.height));
  canvas.width=Math.max(2,Math.round(image.width*scale));
  canvas.height=Math.max(2,Math.round(image.height*scale));
  const ctx=canvas.getContext("2d");
  ctx.fillStyle="white";
  ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.drawImage(image,0,0,canvas.width,canvas.height);
  return canvas;
}

async function read(file,limit){
  let image;
  try { image=await createImageBitmap(file); }
  catch(error){
    if(!/\.hei[cf]$/i.test(file.name)) throw error;
    const {heicTo}=await import("/heic.mjs");
    image=await createImageBitmap(await heicTo({blob:file,type:"image/jpeg",quality:.94}));
  }
  try {
    if(Math.min(image.width,image.height)<2) throw Error();
    return scaled(image,limit);
  } finally { image.close(); }
}

// Find the largest connected light region and its four diagonal extremes.
function detect(image){
  const small=scaled(image,280), {width:w,height:h}=small;
  const {data}=small.getContext("2d").getImageData(0,0,w,h);
  const grey=new Uint8Array(w*h), hist=new Uint32Array(256);
  for(let i=0;i<grey.length;i++){
    grey[i]=(data[4*i]+2*data[4*i+1]+data[4*i+2])>>2;
    hist[grey[i]]++;
  }
  function percentile(p){
    let sum=0;
    return hist.findIndex(n=>(sum+=n)>=p*w*h);
  }
  const dark=percentile(.1),light=percentile(.9);
  if(light-dark<40) return full();
  const threshold=dark+.4*(light-dark);
  const queue=new Int32Array(w*h);
  let best=w*h*.15,result=full();
  for(let start=0;start<w*h;start++){
    if(grey[start]<threshold) continue;
    let end=0;
    const scores=[-Infinity,-Infinity,-Infinity,-Infinity], points=[];
    function visit(i){
      if(grey[i]>=threshold){ grey[i]=0; queue[end++]=i; }
    }
    visit(start);
    for(let j=0;j<end;j++){
      const i=queue[j], x=i%w, y=Math.floor(i/w);
      if(x) visit(i-1);
      if(x<w-1) visit(i+1);
      if(y) visit(i-w);
      if(y<h-1) visit(i+w);
      [-x-y,x-y,x+y,y-x].forEach((s,n)=>{
        if(s>scores[n]){ scores[n]=s; points[n]=[x/(w-1),y/(h-1)]; }
      });
    }
    if(end>best && valid(points)){ best=end; result=points; }
  }
  return result;
}

export function scanner({add,clear,save,say,encode,openTool}){
  const $=s=>document.querySelector(s);
  const work=$("#work"),drop=$("#drop"),list=$("#list"),bar=$("#controls");
  const pages=[];
  let index=0,preview=false,worker;
  work.classList.add("scanWork");
  $("#file").accept="image/*";
  $("#pick").lastChild.textContent=" Add photos";
  const camera=add(drop,"input","");
  camera.type="file";
  camera.accept="image/*";
  camera.setAttribute("capture","environment");
  camera.hidden=true;
  camera.onchange=()=>{ receive([...camera.files]); camera.value=""; };
  drop.prepend(add(drop,"button","Take photo",()=>camera.click()));
  $("#hint").textContent="One sheet per photo · Up to 20 pages and 100 MB · Stays on this device";

  async function run(action){
    if(work.inert) return;
    work.inert=true;
    try { await action(); }
    catch { say("Couldn’t process this scan. Try a smaller JPEG or fewer pages. Your pages are still here."); }
    finally { work.inert=false; }
  }

  function receive(files){
    if(!files.length) return;
    return run(async()=>{
      if(files.length+pages.length>20 || [...pages.map(p=>p.file),...files].reduce((s,f)=>s+f.size,0)>1e8){
        say("Choose up to 20 photos totalling 100 MB including the current pages.");
        return;
      }
      const first=pages.length;
      let failed=0;
      say("Reading photos…");
      for(const file of files){
        try {
          const thumb=await read(file,800);
          pages.push({file,thumb,corners:detect(thumb),turn:0,mode:"Clean"});
        } catch { failed++; }
      }
      if(first<pages.length){ clear(); index=first; preview=false; draw(); }
      if(failed) say("Couldn’t read "+failed+" file(s). Try a JPEG or PNG.");
    });
  }

  async function render(page,limit){
    const input=limit===800?page.thumb:await read(page.file,limit);
    const pixels=input.getContext("2d").getImageData(0,0,input.width,input.height);
    if(input!==page.thumb) input.width=1;
    const {corners,turn,mode}=page;
    const output=await new Promise((resolve,reject)=>{
      worker??=new Worker("/scan-worker.js");
      worker.onerror=()=>{ worker.terminate(); worker=null; reject(Error()); };
      worker.onmessage=e=>e.data?resolve(e.data):reject(Error());
      worker.postMessage({pixels,corners,turn,mode,limit},[pixels.data.buffer]);
    });
    const canvas=document.createElement("canvas");
    canvas.width=output.width;
    canvas.height=output.height;
    canvas.getContext("2d").putImageData(output,0,0);
    return canvas;
  }

  async function exportPDF(){
    clear();
    say("Preparing PDF…");
    const {PDFDocument}=await loadPDF(), pdf=await PDFDocument.create();
    for(const [n,page] of pages.entries()){
      say("Scanning page "+(n+1)+" of "+pages.length+"…");
      const canvas=await render(page,2200);
      const jpg=await encode(canvas,"jpeg",.92);
      canvas.width=1;
      const image=await pdf.embedJpg(await jpg.arrayBuffer());
      const [w,h]=image.width>image.height?[842,595]:[595,842];
      const {width,height}=image.scaleToFit(w-24,h-24);
      pdf.addPage([w,h]).drawImage(image,{width,height,x:(w-width)/2,y:(h-height)/2});
    }
    const blob=new Blob([await pdf.save()],{type:"application/pdf"});
    save(blob,"scans.pdf");
    add($("#result"),"button","Edit PDF",()=>openTool(24,[new File([blob],"scans.pdf",{type:blob.type})]));
    say("Ready · "+pages.length+(pages.length===1?" page":" pages"));
    $("#result").scrollIntoView({block:"nearest"});
  }

  function draw(){
    list.replaceChildren();
    bar.replaceChildren();
    drop.classList.toggle("loaded",!!pages.length);
    if(!pages.length) return;
    const page=pages[index];
    const nav=add(list,"div","");
    nav.className="scanNav";
    const select=add(nav,"select","");
    select.setAttribute("aria-label","Current page");
    pages.forEach((_,i)=>add(select,"option","Page "+(i+1)+" of "+pages.length));
    select.selectedIndex=index;
    select.onchange=()=>{index=select.selectedIndex; preview=false; draw();};
    function move(offset){
      pages.splice(index,1);
      index+=offset;
      pages.splice(index,0,page);
      clear(); preview=false; draw();
    }
    if(pages.length>1){
      add(nav,"button","Earlier",()=>move(-1)).disabled=!index;
      add(nav,"button","Later",()=>move(1)).disabled=index===pages.length-1;
    }
    add(nav,"button","Remove",()=>{
      pages.splice(index,1);
      index=Math.max(0,Math.min(index,pages.length-1));
      clear(); preview=false; draw();
    });
    add(list,"p",preview?"Scan preview · "+page.mode:"Drag the four dots to the corners of the paper.");
    const stage=add(list,"div","");
    stage.className="scanStage";
    function show(canvas){
      stage.style.maxWidth=Math.min(600,440*canvas.width/canvas.height)+"px";
      stage.replaceChildren(canvas);
    }
    async function update(){
      const result=await render(page,800);
      preview=true;
      show(result);
      list.querySelector("p").textContent="Scan preview · "+page.mode;
      toggle.textContent="Adjust corners";
      edges.hidden=true;
    }
    const edges=add(list,"div","");
    edges.className="scanEdges";
    if(!preview){
      show(page.thumb);
      handles(stage,page,add,clear);
    }
    add(edges,"button","Find edges",()=>{page.corners=detect(page.thumb); clear(); draw();});
    add(edges,"button","Full photo",()=>{page.corners=full(); clear(); draw();});
    const mode=add(bar,"select","");
    mode.setAttribute("aria-label","Page finish");
    for(const label of ["Clean","Black & white","Original"]) add(mode,"option",label);
    mode.value=page.mode;
    mode.onchange=()=>run(()=>{clear(); page.mode=mode.value; return update();});
    add(bar,"button","Rotate ↻",()=>run(()=>{clear(); page.turn=(page.turn+1)%4; return update();}));
    const toggle=add(bar,"button","Preview",()=>{
      if(preview){preview=false; draw();}
      else run(update);
    });
    add(bar,"button","Make PDF",()=>run(exportPDF)).id="scanSave";
  }

  return {receive,dispose(){ worker?.terminate(); pages.length=0; }};
}

function handles(stage,page,add,clear){
  const outline=add(stage,"canvas","");
  outline.width=page.thumb.width;
  outline.height=page.thumb.height;
  const ctx=outline.getContext("2d");
  const clamp=n=>Math.min(1,Math.max(0,n));
  const buttons=page.corners.map((_,i)=>{
    const button=add(stage,"button","");
    button.setAttribute("aria-label",["Top left","Top right","Bottom right","Bottom left"][i]+" corner");
    function move(x,y){
      const points=page.corners.slice();
      points[i]=[clamp(x),clamp(y)];
      if(valid(points)){page.corners=points; clear(); paint();}
    }
    button.onpointerdown=e=>button.setPointerCapture(e.pointerId);
    button.onpointermove=e=>{
      if(!button.hasPointerCapture(e.pointerId)) return;
      const r=stage.getBoundingClientRect();
      move((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height);
    };
    button.onkeydown=e=>{
      const [x,y]=page.corners[i];
      const step={ArrowLeft:[-.005,0],ArrowRight:[.005,0],ArrowUp:[0,-.005],ArrowDown:[0,.005]}[e.key];
      if(step){ e.preventDefault(); move(x+step[0],y+step[1]); }
    };
    return button;
  });
  function paint(){
    const {width:w,height:h}=outline;
    ctx.clearRect(0,0,w,h);
    ctx.beginPath();
    page.corners.forEach(([x,y],i)=>{
      buttons[i].style.left=x*100+"%";
      buttons[i].style.top=y*100+"%";
      ctx.lineTo(x*w,y*h);
    });
    ctx.closePath();
    ctx.strokeStyle="#ffcf38";
    ctx.lineWidth=Math.max(w,h)/130;
    ctx.stroke();
    ctx.rect(0,0,w,h);
    ctx.fillStyle="#1119";
    ctx.fill("evenodd");
  }
  paint();
}
