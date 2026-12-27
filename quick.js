import {comparePhotos} from "./photo-compare.js";
// Single-photo assistant. Keep the source available for every change of mind.
export function quickPhoto({file,box,add,size,openTool,make,reset,preview,hasTags}) {
  const intro=add(box,"div","");
  intro.className="quickIntro";
  const mascot=add(intro,"span","");
  mascot.className="miniButton";
  mascot.append(document.querySelector("#pick .button-face").cloneNode(true));
  const heading=add(intro,"h2","");
  heading.tabIndex=-1;
  const note=add(box,"p","");
  note.setAttribute("role","status");
  const content=add(box,"div","");
  const back=add(box,"button","Choose another fix",()=>menu(true));
  let version=0, last, previous;
  const undo=add(box,"button","Undo last fix",()=>{
    const restore=previous;
    previous=null;
    run(restore.key,restore.limit,true);
  });
  function screen(title,message,focus=true) {
    version++;
    undo.hidden=true;
    mascot.classList.remove("cheer");
    reset();
    heading.textContent=title;
    note.textContent=message;
    content.replaceChildren();
    back.hidden=false;
    if(focus) {
      heading.focus({preventScroll:true});
      box.scrollIntoView({block:"start"});
    }
  }
  function menu(focus=false) {
    screen("What are you trying to do?","I’ll make a copy on this device. Your original stays safe.",focus);
    back.hidden=true;
    if(last) add(content,"button","Return to my last copy",()=>run(last.key,last.limit,true));
    if(openTool && /^(image\/(png|jpeg|webp))$/.test(file.type) && file.size<=15*1024*1024){
      const read=add(content,"div","");
      read.className="readChoices";
      add(read,"strong","Is this a screenshot?");
      add(read,"button","Explain this message",()=>openTool(-3,[file],"explain"));
      add(read,"button","Check for a scam",()=>openTool(-3,[file],"scam-check"));
    }
    const grid=add(content,"div","");
    grid.className="quickGrid";
    for(const [key,label,hint] of [
      ["auto","Just fix it","I’ll choose a size for you"],
      ["email","Send by email","Aim for 1 MB or less"],
      ["form","Upload to a form","Match a file size limit"],
      ["print","Print it","A4 PDF with no cropping"],
      ["social","Share on social media","Fit the whole photo in a square"],
      ["smaller","Make it smaller","Aim for half the file size"]
    ]) {
      const button=add(grid,"button","",()=>key==="form"?form():run(key));
      add(button,"strong",label);
      add(button,"span",hint);
    }
  }
  function form() {
    screen("What size does the form allow?","Choose the maximum size shown on the form. Check which file types it accepts too.");
    const limits=add(content,"div","");
    limits.className="quickSizes";
    for(const kb of [50,100,200,500,1000,2000,5000])
      add(limits,"button",kb<1000?kb+" KB":kb/1000+" MB",()=>run("form",kb*1000));
    const custom=add(content,"form","");
    const label=add(custom,"label","Other limit in KB (1 MB = 1,000 KB)");
    const input=add(label,"input","");
    Object.assign(input,{type:"number",min:10,max:100000,required:true,placeholder:"e.g. 350"});
    add(custom,"button","Use this limit");
    custom.onsubmit=e=>{e.preventDefault();run("form",input.valueAsNumber*1000);};
  }
  async function run(key,limit,restore=false) {
    screen("Just a moment…","Preparing your copy on this device.");
    const id=version;
    try {
      const {blob,name,detail}=await make(key,limit);
      if(!box.isConnected || id!==version) return;
      if(!restore) previous=last;
      last={key,limit};
      const {url,original}=preview(blob,file);
      const unchanged=blob===file;
      const saving=Math.floor(100*(1-blob.size/file.size));
      const pdf=key==="print";
      heading.textContent=unchanged?"Already small enough!":saving>0&&!pdf?"All done! "+saving+"% smaller.":"All done!";
      note.textContent=detail+" Your original is untouched.";
      const result=add(content,"div","");
      result.className="quickResult";
      if(!pdf && !unchanged) {
        comparePhotos(result,{original,copy:url,type:blob.type,add,square:key==="social"});
      } else if(unchanged) {
        const img=add(result,"img","");
        img.src=url;
        img.alt="Your finished photo";
      }
      const info=add(result,"div","");
      add(info,"strong","Original "+size(file.size)+" → Copy "+size(blob.size));
      if(unchanged && hasTags) add(info,"p","This copy keeps the hidden details. Remove them before sharing if they’re private.");
      if(pdf) {
        const view=add(info,"a","Preview PDF in a new tab");
        Object.assign(view,{href:url,target:"_blank",rel:"noopener"});
      }
      const save=add(info,"a",pdf?"Save my PDF":"Save my photo");
      Object.assign(save,{href:url,download:name,className:"download"});
      if(key==="form") add(info,"button","Change size limit",form);
      undo.hidden=!previous;
      requestAnimationFrame(()=>{ if(id===version) mascot.classList.add("cheer"); });
    } catch {
      if(id!==version || !box.isConnected) return;
      heading.textContent="Let’s try another way";
      note.textContent="I couldn’t make that copy. Try a larger size limit or use the manual tools below. Your original is unchanged.";
    }
  }
  menu();
}
