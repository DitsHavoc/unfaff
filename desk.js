import {toolMatcher} from "./search.js";
import {showQuestion} from "./help-search.js";
const match=toolMatcher(JSON.parse(document.querySelector("#deskTools").textContent));
const input=document.querySelector("#issue"), panel=document.querySelector("#guideMatch");
function update(){
  const text=input.value.trim();
  panel.hidden=!text;
  if(!text) return;
  const {rows,help,suggestion}=match(text);
  if(help?.choices) return showQuestion(panel,help);
  const choices=rows.filter(r=>r.match).sort((a,b)=>b.score-a.score).slice(0,3).map(r=>[r.label,r.href]);
  if(help) choices.unshift([help.label,help.href]);
  else if(suggestion?.[1]) choices.unshift([suggestion[2],"/"+suggestion[1]+"/"]);
  showQuestion(panel,choices.length?{question:"Does this sound right?",choices}:
    {question:"I’m not sure yet. Try one of these.",choices:[["Choose a problem","#topics"],["Check this device","/check/"]]});
}
input.oninput=update;
document.querySelector("#deskForm").onsubmit=e=>{
  e.preventDefault();
  if(!input.value.trim()) return input.focus();
  update();
  panel.querySelector("a").focus();
};
