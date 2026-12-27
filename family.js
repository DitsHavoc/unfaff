import {startWalk} from "./walk.js";

const $=id=>document.getElementById(id);
const pageTitle=document.querySelector("h1"),form=$("guideForm");
const topic=$("topic"),problem=$("problem"),recipient=$("greeting");
const templates=[...document.querySelectorAll("template[data-flow]")];
const reminders=new Map([
  ["pace","Take your time. You can go back a step whenever you need to."],
  ["phone","Keep this guide open on your phone while you try the steps on your computer."],
  ["together","Let’s do this together. Call me on my usual number when you’re ready."],
  ["pause","If you get stuck, pause and tell me the step number. We can pick up from there."]
]);
const validName=name=>name.length<=24 && (!name||/^\p{L}[\p{L}\p{M}]*(?:[ ’'-]\p{L}[\p{L}\p{M}]*)*$/u.test(name));
const find=(key,id)=>templates.find(t=>t.dataset.topic===key && t.dataset.flow===id);
const visible=(id,state)=>{$(id).hidden=!state;};
let guideURL="",current;

function showChoice(){
  const choice=$("fullChoice");
  choice.textContent=problem.value?problem.selectedOptions[0].textContent:"";
  choice.hidden=!problem.value||choice.textContent.length<=24;
}
problem.onchange=showChoice;
function options(){
  problem.disabled=!topic.value;
  problem.replaceChildren(new Option(topic.value?"Choose the closest match":"Choose a topic first",""));
  for(const {dataset:d} of templates)
    if(d.topic===topic.value) problem.add(new Option(d.label,d.flow));
  showChoice();
}
topic.onchange=options;
recipient.oninput=()=>recipient.setCustomValidity("");

function view(mode){
  visible("makeGuide",mode==="make");
  visible("badGuide",mode==="invalid");
  visible("sendGuide",mode==="preview");
  visible("receiveGuide",mode==="preview"||mode==="read");
  visible("manualCopy",false);
  $("shareResult").textContent="";
  pageTitle.textContent=({make:"Help my family",preview:"Their guide",read:"Your guide",invalid:"Check the link"})[mode];
  if(mode!=="preview"){
    guideURL="";
    $("guideURL").value="";
  }
}
function size(big){
  $("receiveGuide").classList.toggle("largeGuide",big);
  $("resizeGuide").setAttribute("aria-pressed",String(big));
  $("resizeGuide").textContent=big?"Use standard text":"Use larger text";
}
$("resizeGuide").onclick=()=>{
  const big=!$("receiveGuide").classList.contains("largeGuide");
  size(big);
  if(!$("sendGuide").hidden){
    $("bigger").checked=big;
    guideURL=guideURL.replace(/\/(big|std)\/([^/]*)$/,big?"/big/$2":"/std/$2");
    $("guideURL").value=guideURL;
    visible("manualCopy",false);
    $("shareResult").textContent="Text size changed. Share the updated link.";
  }
};

function welcome(){
  visible("welcome",true);
  visible("walk",false);
  $("salutation").focus({preventScroll:true});
  window.scrollTo(0,0);
}
$("begin").onclick=()=>{
  visible("welcome",false);
  startWalk(current,welcome,false);
};
function show(flow,name,tip,large,preview){
  current=flow;
  view(preview?"preview":"read");
  size(large);
  $("salutation").textContent=name?"Hello "+name+"!":"Hello!";
  $("personalTip").textContent=reminders.get(tip);
  $("platform").textContent=flow.dataset.topic==="browser"?"Chrome or Edge on Windows 11":"Windows 11";
  $("taskName").textContent=flow.dataset.label;
  const count=flow.content.querySelectorAll(".fixStep").length;
  $("howMany").textContent=count+" checks. Stop as soon as it works.";
  welcome();
  if(preview) $("sendGuide").querySelector("button:not([hidden])").focus({preventScroll:true});
}
function route(){
  form.reset();
  options();
  const hash=location.hash.slice(1);
  if(!hash) return view("make");
  if(hash.length>350) return view("invalid");
  const parts=hash.split("/");
  const [mode,key,id,tip,font,encoded]=parts;
  const flow=find(key,id);
  if(mode==="make" && (parts.length===2||parts.length===3)){
    topic.value=key;
    if(!topic.value|| (id&&!flow)) return view("invalid");
    options();
    if(flow) problem.value=id;
    showChoice();
    return view("make");
  }
  if(mode!=="v1"||parts.length!==6||!flow||!reminders.has(tip)||!["big","std"].includes(font))
    return view("invalid");
  let name;
  try{name=encoded==="-"?"":decodeURIComponent(encoded);}
  catch{return view("invalid");}
  if(!validName(name)) return view("invalid");
  show(flow,name,tip,font==="big",false);
}
form.onsubmit=e=>{
  e.preventDefault();
  const name=recipient.value.trim().normalize("NFC");
  if(!validName(name)){
    recipient.setCustomValidity("Use just a first name or nickname, without numbers or contact details.");
    recipient.reportValidity();
    return;
  }
  const flow=find(topic.value,problem.value);
  if(!flow) return;
  const tip=$("reminder").value,large=$("bigger").checked;
  const fragment=["v1",topic.value,problem.value,tip,large?"big":"std",name?encodeURIComponent(name):"-"].join("/");
  guideURL=(location.hostname.endsWith(".onrender.com") ? document.querySelector('link[rel="canonical"]').href : location.origin+location.pathname)+"#"+fragment;
  $("guideURL").value=guideURL;
  show(flow,name,tip,large,true);
};
$("editGuide").onclick=()=>{
  view("make");
  topic.focus({preventScroll:true});
  window.scrollTo(0,0);
};
function manual(url){
  if(url!==guideURL) return;
  visible("manualCopy",true);
  $("guideURL").select();
  $("shareResult").textContent="Select Copy, then paste the link into a message.";
}
$("copyGuide").onclick=async()=>{
  const url=guideURL;
  try{
    await navigator.clipboard.writeText(url);
    if(guideURL===url) $("shareResult").textContent="Link copied. Paste it into a message.";
  }catch{manual(url);}
};
$("sendLink").hidden=!navigator.share;
$("sendLink").onclick=async()=>{
  const url=guideURL;
  try{await navigator.share({title:"Your step-by-step guide",url});}
  catch(e){if(e.name!=="AbortError") manual(url);}
};
window.addEventListener("hashchange",route);
route();
