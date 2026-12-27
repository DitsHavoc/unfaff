// Keep all analysis local. Only pre-written advice reaches the output.
const rules=[
  [/\b(?:safe account|secure account|gift cards?|itunes vouchers?|crypto(?:currency)?|bitcoin|wire transfer|bank transfer|transfer (?:the |your )?(?:funds|money)|send (?:me )?(?:money|cash)|pay (?:this |my |the )?bill)\b/,"Unusual payment request","Pause before moving money or buying vouchers. Call the person or bank directly to check."],
  [/\b(?:passwords?|one[ -]?time (?:pass\w*|code)|verification code|security code|login code|otp|pin number|card details|bank details|cvv|passcode|share (?:your |the )?pin)\b/,"Private details or codes","Never give a caller or message sender a sign-in code. Genuine reminders can mention codes too."],
  [/\b(?:remote (?:control|access|support)|anydesk|teamviewer|quick assist|install (?:this|the) app|call (?:tech |technical )?support|computer (?:is |has been )?(?:infected|locked))\b/,"Someone may want access to your device","Don’t install software or allow remote control at the request of an unexpected caller or message."],
  [/\b(?:hi|hello|hey) (?:mu[m]+y?|mom|dad|gran|grandad|nan)\b|\b(?:new|temporary) (?:phone )?number\b|\b(?:lost|smashed|broken|broke) my phone\b/,"A familiar face on a new number","Call their usual number or ask another family member before sending money or information."],
  [/\b(?:urgent(?:ly)?|immediately|act now|final (?:notice|warning|reminder)|last chance|within \d+ (?:hours?|minutes?)|expires? today|suspended|account (?:is |will be )?(?:locked|blocked|closed)|avoid (?:a |the )?(?:fine|penalty))\b/,"Pressure to act quickly","Deadlines and threats can rush you into a mistake. Take time to check."],
  [/\b(?:redelivery|re-delivery|delivery fee|unpaid postage|missed (?:a |your )?delivery|parcel.{0,70}(?:held|fee|address|deliver|payment)|customs (?:charge|fee))\b/,"A parcel or delivery fee","Check the original order or the delivery company’s own tracking page before paying."],
  [/\b(?:you(?: have|'ve)? won|lottery|prize|tax (?:rebate|refund)|claim (?:your|a) (?:reward|refund|gift)|guaranteed returns?|too good to be true)\b/,"Unexpected reward or refund","Be wary of paying a fee or giving card details to receive money."],
  [/\b(?:do not tell|don’t tell|don't tell|keep (?:it|this) (?:a secret|between us|private)|confidential transfer)\b/,"Pressure to keep a secret","Speak to someone you trust before doing anything."],
  [/\b(?:click (?:here|below|the link)|tap (?:here|the link)|verify (?:your |my )?(?:account|identity|details)|confirm (?:your )?(?:account|payment|details)|open (?:the |this )?attachment)\b/,"A request to follow instructions","The words on a button can hide a different destination. Check through the official service instead."]
];
const examples=[
  "Your parcel is being held. Pay a £1.99 redelivery fee within 12 hours at https://parcel.example/fee",
  "Hi Mum, I broke my phone. This is my new number. Can you pay this bill for me?",
  "Final warning! Your account is suspended. Click here to verify your account and enter your one-time code."
];
function check(raw){
  const signs=new Map();
  if(/[\u200b-\u200f\u202a-\u202e\u2066-\u2069]/u.test(raw))
    signs.set("Hidden formatting","Invisible characters can disguise words or alter the order of an address. Some languages use them naturally.");
  const text=raw.normalize("NFKC").toLowerCase().replace(/[\u200b-\u200f\u202a-\u202e\u2066-\u2069]/gu,"").replace(/\s+/g," ");
  for(const [pattern,title,reason] of rules) if(pattern.test(text)) signs.set(title,reason);
  let links=false;
  for(const word of text.split(/[\s<>"“”()]+/)){
    const token=word.replace(/[.,!?;:]+$/,"");
    if(!/^(?:https?:\/\/|www\.|(?:[\p{L}\d-]+\.)+[\p{L}]{2,}(?:[/:?#]|$)|(?:\d{1,3}\.){3}\d{1,3})/u.test(token)) continue;
    links=true;
    let url;
    try{url=new URL(/^https?:/.test(token)?token:"https://"+token);}
    catch{signs.set("Unclear address","The address looks incomplete or unusual. Leave it unopened.");continue;}
    const host=url.hostname.replace(/\.$/,"");
    if(url.username||url.password) signs.set("Misleading address","Text before the @ sign can look like a familiar website while the link leads elsewhere.");
    if(/(^|\.)xn--/.test(host)) signs.set("International lettering","Some letters can look like other characters. International names can also be genuine.");
    if(/^(?:\d+\.|\[)/.test(host)&&(/^[\d.]+$/.test(host)||host.startsWith("["))) signs.set("Numerical address","This link uses a network address, which makes the owner harder to recognise.");
    if(/(^|\.)(?:bit\.ly|tinyurl\.com|t\.co|is\.gd|rb\.gy|shorturl\.at|cutt\.ly|rebrand\.ly)$/.test(host)) signs.set("Shortened link","You can’t see its final destination here. We haven’t followed it.");
    if(url.protocol==="http:") signs.set("Unencrypted link","Don’t enter private details on an HTTP page. HTTPS alone can’t prove a site is genuine either.");
    if(/\.(?:com|org|co\.uk|gov\.uk|net)\./.test(host)) signs.set("A familiar name inside a longer address","An address can include a familiar site name and still belong to someone else.");
  }
  return {signs,links};
}
const $=id=>document.getElementById(id);
const input=$("message"),panel=$("findings");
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
  const {signs,links}=check(raw);
  $("outcome").textContent=signs.size?"Pause and check first":"I can’t confirm this is genuine";
  $("caution").textContent=signs.size?
    "I spotted "+signs.size+(signs.size===1?" warning sign.":" warning signs.")+" A genuine message can have these signs too.":
    "No obvious pattern matched. A scam can still look ordinary."+(links?" A link alone can’t tell us who owns the site.":"");
  for(const [title,reason] of signs){
    const item=document.createElement("li"),label=document.createElement("b");
    label.textContent=title;
    item.append(label,reason);
    $("signs").append(item);
  }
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
  if(reading||!file) return;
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
    statusLine.textContent=(data.confidence<65?"Some words were hard to read. ":"")+"Check for mistakes or missing lines, especially in links. Then choose “Check for warning signs”.";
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
document.addEventListener("paste",event=>{
  const image=[...event.clipboardData.files].find(file=>file.type.startsWith("image/"));
  if(image){event.preventDefault();readShot(image);}
});
const box=document.querySelector(".messageBox");
document.addEventListener("dragover",event=>{
  if(!event.dataTransfer.types.includes("Files")) return;
  event.preventDefault();
  box.classList.add("dragShot");
});
document.addEventListener("dragleave",event=>{
  if(!event.relatedTarget) box.classList.remove("dragShot");
});
document.addEventListener("drop",event=>{
  box.classList.remove("dragShot");
  if(!event.dataTransfer.files.length) return;
  event.preventDefault();
  readShot(event.dataTransfer.files[0]);
});
