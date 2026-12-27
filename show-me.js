import "./explain.js";
// Only enhance a selected task. Plain HTML remains readable offline or without JS.
const initialised=new WeakSet();
const reader=document.querySelector("#rescueReader");
reader.querySelector(".rescueBar button").onclick=()=>reader.close();

function openTask(){
  if(reader.open) reader.close();
  const requested=document.getElementById(location.hash.slice(1));
  const target=requested?.matches(".taskSteps") ? requested : null;
  for(const section of document.querySelectorAll(".taskSteps")){
    const active=section===target;
    section.hidden=!active;
    if(!active || initialised.has(section)) continue;
    const steps=[...section.querySelectorAll("li")];
    const list=section.querySelector("ol");
    const controls=section.querySelector(".stepControls");
    const status=section.querySelector(".stepStatus");
    const finish=section.querySelector(".stepFinish");
    const toggle=section.querySelector(".stepMode");
    const back=section.querySelector(".stepBack");
    const next=section.querySelector(".stepNext");
    for(const step of steps){
      const rescue=step.querySelector(".rescue");
      rescue.ontoggle=()=>{
        if(rescue.open && !step.hidden) rescue.scrollIntoView({block:"nearest"});
      };
      const button=rescue.querySelector(".readProblem");
      if(reader.showModal){
        button.hidden=false;
        rescue.querySelector(".readerLink").hidden=true;
        button.onclick=()=>{
          reader.showModal();
          reader.scrollTop=0;
        };
      }
    }
    let index=0, all=false;
    function render(move=true){
      const end=index===steps.length;
      section.classList.toggle("walking",!all);
      toggle.textContent=all?"One step at a time":"Show all steps";
      status.textContent=all?"All "+steps.length+" steps":end?"End of guide":"Step "+(index+1)+" of "+steps.length;
      const meter=section.querySelector("progress");
      meter.hidden=all;
      meter.max=steps.length;
      meter.value=Math.min(index+1,steps.length);
      list.hidden=end&&!all;
      steps.forEach((step,i)=>step.hidden=!all&&i!==index);
      finish.hidden=!end||all;
      controls.hidden=all;
      back.hidden=index===0;
      next.textContent=end?"Start again":"I’ve done that ✓";
      if(move){
        status.focus({preventScroll:true});
        section.scrollIntoView({block:"start"});
      }
    }
    toggle.onclick=()=>{all=!all;render();};
    next.onclick=()=>{index=index===steps.length?0:index+1;render();};
    back.onclick=()=>{index=Math.max(0,index-1);render();};
    section.querySelector(".stepHead").hidden=false;
    initialised.add(section);
    render(false);
  }
  if(target) target.scrollIntoView({block:"start"});
}
window.addEventListener("hashchange",openTask);
openTask();
