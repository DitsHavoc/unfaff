const byId=id=>document.getElementById(id);
const walk=byId("walk"), home=byId("fixHome"), heading=walk.querySelector("h2");
let flow,steps,index;
function draw(state){
  const done=state==="win",end=index===steps.length;
  const step=done?flow.content.querySelector(".fixWin"):end?flow.content.querySelector(".fixEnd"):steps[index];
  byId("instruction").replaceChildren(step.cloneNode(true));
  byId("progress").textContent=done?"All done":end?"Next steps":"Step "+(index+1)+" of "+steps.length;
  heading.textContent=flow.dataset.label;
  byId("answers").hidden=done||end;
  byId("again").textContent=end?"Still not working":index===steps.length-1?"Still not working":"Next step →";
  byId("previous").onclick=()=>{if(done)draw();else if(index){index--;draw();}else reset();};
  byId("again").onclick=()=>{index++;draw();};
  byId("worked").onclick=()=>draw("win");
  walk.classList.toggle("fixed",done);
  heading.focus({preventScroll:true});
  walk.scrollIntoView({block:"nearest"});
}
function reset(){
  history.replaceState(null,"",location.pathname);
  show();
}
function show(){
  flow=[...document.querySelectorAll("[data-flow]")].find(t=>t.dataset.flow===location.hash.slice(1));
  home.hidden=!!flow;
  walk.hidden=!flow;
  if(!flow){
    if(steps) home.querySelector("a").focus();
    return;
  }
  steps=flow.content.querySelectorAll(".fixStep");
  index=0;
  draw();
}
byId("resetFix").onclick=reset;
window.addEventListener("hashchange",show);
show();
