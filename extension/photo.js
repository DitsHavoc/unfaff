import {workflows} from "./workflows.js";
import {imageInfo} from "./smart.js";
const file=document.querySelector("#file"), pick=document.querySelector("#pick");
const panel=document.querySelector("#suggest"),note=document.querySelector("#notice"),saved=document.querySelector("#saved");
const jobs=workflows({
  add(parent,tag,text,click){
    const el=document.createElement(tag);
    el.textContent=text;
    if(click) el.onclick=click;
    parent.append(el);
    return el;
  },
  cancel(){saved.textContent="";},
  check(ok,message){if(!ok) throw Error(message);},
  size:n=>n>=1e6?(n/1e6).toFixed(2)+" MB":Math.ceil(n/1000)+" KB",
  encode:(canvas,type,q)=>new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(Error()),"image/"+type,q))
});
let revision=0;
async function choose(files){
  if(!files.length) return;
  const id=++revision,photo=files[0];
  if(files.length!==1 || !/\.(png|jpe?g|webp|avif|bmp)$/i.test(photo.name) || !photo.size || photo.size>1e8){
    note.textContent="Choose one JPG, PNG, WebP, AVIF or BMP under 100 MB.";
    return;
  }
  note.textContent="Checking this photo…";
  try {
    const {w,h,tags}=await imageInfo(photo);
    if(id!==revision) return;
    if(!w || w*h>32000000 || Math.max(w,h)>16384){
      note.textContent="Try a smaller photo, up to 32 megapixels and 16,384 pixels per side.";
      return;
    }
    const box=document.createElement("div");
    box.className="quickPhoto";
    panel.replaceChildren(box);
    panel.hidden=false;
    pick.querySelector("strong").textContent="Change photo";
    note.textContent=photo.name+" · "+w+" × "+h+" pixels · On this device";
    jobs.quick(photo,box,tags);
    box.querySelector("h2").focus();
  } catch {
    if(id===revision) note.textContent="Couldn’t open that photo. Try another one.";
  }
}
pick.onclick=()=>file.click();
file.onchange=()=>{choose([...file.files]);file.value="";};
document.ondragover=e=>e.preventDefault();
document.ondrop=e=>{e.preventDefault();choose([...e.dataTransfer.files]);};
panel.onclick=e=>{
  const link=e.target.closest("a[download]");
  if(link) saved.textContent="Look for "+link.download+" in Downloads or the folder you chose.";
};
