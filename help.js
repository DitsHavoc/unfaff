import {startWalk} from "./walk.js";
const byId=id=>document.getElementById(id);
const walk=byId("walk"), home=byId("fixHome");
let flow;
const shortcut=byId("familyShortcut"),base=shortcut.href;
function reset(){
  history.replaceState(null,"",location.pathname);
  show();
}
function show(){
  const wasOpen=!!flow;
  flow=[...document.querySelectorAll("[data-flow]")].find(t=>t.dataset.flow===location.hash.slice(1));
  shortcut.href=base+(flow?"/"+flow.dataset.flow:"");
  home.hidden=!!flow;
  walk.hidden=!flow;
  if(!flow){
    if(wasOpen) home.querySelector("a").focus();
    return;
  }
  startWalk(flow,reset);
}
window.addEventListener("hashchange",show);
show();
