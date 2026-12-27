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
    input.value=examples[i];
    reset();
    input.focus();
  };
});
