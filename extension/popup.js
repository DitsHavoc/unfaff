import {base,tools} from "./catalogue.js";
import {toolMatcher} from "./search.js";
const match=toolMatcher(tools);
const input=document.querySelector("#term"),list=document.querySelector("#tools");
const all=document.querySelector("#all"),status=document.querySelector("#status");
const pins=new Set(JSON.parse(localStorage.getItem("pins")||"[]"));
let expanded=false;
function draw(){
  const text=input.value.trim();
  const {rows,suggestion,help}=match(text);
  const results=text?rows.filter(row=>row.match).sort((a,b)=>b.score-a.score):
    expanded?rows:[...new Set([...pins,0,1,4,14,25,9])].slice(0,Math.max(4,pins.size)).map(i=>rows[i]).filter(Boolean);
  list.replaceChildren();
  all.hidden=!!text;
  all.textContent=expanded?"Shortcuts":"Show all";
  status.textContent=text?(help||results.length?"Search results":"Try “photo”, “PDF” or “ZIP”"):expanded?"All tools":pins.size?"Your shortcuts":"Popular shortcuts";
  function link(label,href){
    const a=document.createElement("a");
    a.textContent=label;
    a.href=href.startsWith("https://")?href:base+href;
    a.target="_blank";
    a.rel="noopener";
    return a;
  }
  if(text&&!help&&!suggestion?.[1]&&!results.length){status.textContent="Try a different phrase or choose help";list.append(link("Choose a problem","/help/"));}
  if(help?.choices){status.textContent=help.question;for(const [label,url] of help.choices) list.append(link(label,url));}
  else if(help) list.append(link("Help · "+help.label,help.href));
  else if(suggestion?.[1]) list.append(link("Guide · "+suggestion[2],"/"+suggestion[1]+"/"));
  for(const {n,label,href} of results){
    const row=document.createElement("div");
    const star=document.createElement("button");
    function mark(){
      star.textContent=pins.has(n)?"★":"☆";
      star.setAttribute("aria-pressed",pins.has(n));
      star.ariaLabel="Favourite "+tools[n][1];
    }
    mark();
    star.onclick=()=>{
      if(pins.has(n)) pins.delete(n); else pins.add(n);
      localStorage.setItem("pins",JSON.stringify([...pins]));
      mark();
    };
    row.append(link(label,href),star);
    list.append(row);
  }
  list.scrollTop=0;
}
all.onclick=()=>{ expanded=!expanded;draw(); };
input.oninput=draw;
input.form.onsubmit=e=>{e.preventDefault();if(input.value.trim()){const first=list.querySelector("a");if(match(input.value).help?.choices)first?.focus();else first?.click();}};
draw();
