const byId=id=>document.getElementById(id);
export function startWalk(flow,reset,allowExit=true){
  const walk=byId("walk"),heading=walk.querySelector("h2");
  const steps=flow.content.querySelectorAll(".fixStep");
  let index=0;
  walk.hidden=false;
  byId("resetFix").onclick=reset;
  function draw(state){
    const done=state==="win",end=index===steps.length;
    const step=done?flow.content.querySelector(".fixWin"):end?flow.content.querySelector(".fixEnd"):steps[index];
    byId("instruction").replaceChildren(step.cloneNode(true));
    byId("progress").textContent=done?"All done":end?"Next steps":"Step "+(index+1)+" of "+steps.length;
    heading.textContent=flow.dataset.label;
    byId("answers").hidden=done||end;
    byId("again").textContent=end?"Still not working":index===steps.length-1?"Still not working":"Next step →";
    byId("previous").hidden=!index&&!done&&!allowExit;
    byId("previous").onclick=()=>{if(done)draw();else if(index){index--;draw();}else reset();};
    byId("again").onclick=()=>{index++;draw();};
    byId("worked").onclick=()=>draw("win");
    walk.classList.toggle("fixed",done);
    heading.focus({preventScroll:true});
    walk.scrollIntoView({block:"nearest"});
  }
  draw();
}
