const cards=[...document.querySelectorAll("#checks details")];
const summary=document.querySelector("#checkSummary strong");
let active;
function report(card,message,state=""){
  card.dataset.result=state;
  card.querySelector("small").textContent=({ok:"✓ OK",help:"Review",info:"Details",busy:"Testing"})[state]||"Try";
  card.querySelector('[role="status"]').textContent=message;
  const count=value=>cards.filter(c=>c.dataset.result===value).length;
  summary.textContent=count("ok")+count("help")+count("info")?
    (count("ok")+count("help")+count("info"))+" of "+cards.length+" checked · "+count("help")+" to review":
    cards.length+" checks to choose from";
}
function stop(){
  if(!active) return;
  const test=active;
  active=null;
  test.abort.abort();
  clearTimeout(test.timer);
  cancelAnimationFrame(test.frame);
  test.stream?.getTracks().forEach(t=>t.stop());
  test.context?.close().catch(()=>{});
  test.audio?.pause();
  const {card,button}=test;
  button.textContent=test.label;
  card.querySelector(".verdict").hidden=true;
  for(const el of card.querySelectorAll("video,meter")){
    el.hidden=true;
    if(el.tagName==="VIDEO") el.srcObject=null;
    else el.value=0;
  }
  report(card,"Test stopped.");
}
async function run(card,event){
  const cancel=active?.card===card;
  stop();
  if(cancel) return;
  const id=card.id,button=card.querySelector(".runCheck");
  const test=active={card,button,label:button.textContent,abort:new AbortController()};
  const signal=test.abort.signal;
  function finish(msg,state="ok"){
    if(active!==test) return;
    stop();
    report(card,msg,state);
    if(card.open && document.activeElement===document.body) button.focus({preventScroll:true});
  }
  const review=msg=>finish(msg,"help");
  button.textContent="Stop test";
  report(card,"Checking…","busy");
  function ask(question,yes,no){
    const choices=card.querySelector(".verdict");
    report(card,question,"busy");
    choices.hidden=false;
    choices.firstElementChild.onclick=()=>finish(yes);
    choices.lastElementChild.onclick=()=>review(no);
  }
  try{
    if(id==="internet"){
      test.timer=setTimeout(()=>review("No reply in 10 seconds. Check your connection and try again."),10000);
      const response=await fetch("/robots.txt",{cache:"no-store",signal});
      if(response.ok && (await response.text()).includes("Sitemap:")) finish("This browser reached Big Yellow Button. Other sites may still have problems.");
      else review("We couldn’t confirm a connection to this site. Try opening another website.");
    }else if(id==="storage"){
      const {usage,quota}=await navigator.storage.estimate();
      if(!Number.isFinite(quota-usage)) throw Error();
      const mb=n=>new Intl.NumberFormat("en-GB",{maximumFractionDigits:1}).format(n/1048576)+" MB";
      finish("About "+mb(usage)+" used by this site. The browser currently allows about "+mb(Math.max(0,quota-usage))+" more.","info");
    }else if(id==="browser"){
      const features=[["camera and microphone access",navigator.mediaDevices?.getUserMedia],["audio levels",window.AudioContext],["offline kit","serviceWorker" in navigator],["storage estimate",navigator.storage?.estimate]];
      const missing=features.filter(([,ok])=>!ok).map(([name])=>name);
      if(missing.length) review("Unavailable here — "+missing.join(", ")+". Try an up-to-date browser.");
      else finish("This browser supports the four features used for camera and microphone access, sound levels, offline use and storage estimates. Permissions may still be needed.");
    }else if(id==="mouse"){
      if(event.detail) finish("Your click or tap reached the page.");
      else review("That was a keyboard or assistive action. Click or tap the target to check a pointer.");
    }else if(id==="keyboard"){
      button.focus();
      report(card,"Press any letter now. The key is never displayed or saved.","busy");
      button.addEventListener("keydown",e=>{
        if(!e.ctrlKey&&!e.metaKey&&!e.altKey&&/^\p{L}$/u.test(e.key)) finish("A letter key worked. This checks only the key you pressed.");
      },{signal});
      test.timer=setTimeout(()=>review("No letter detected. Try again with the button selected."),15000);
    }else if(id==="speakers"){
      test.audio=new Audio("/knock.mp3");
      test.audio.volume=0.45;
      await test.audio.play();
      if(signal.aborted) return;
      ask("Did you hear the knock?","You heard the sound from this browser.","Check the volume and selected speakers, then try sound help.");
    }else{
      const camera=id==="camera";
      report(card,"Choose Allow if your browser asks for access. You can stop at any time.","busy");
      if(!camera) test.context=new AudioContext();
      const stream=await navigator.mediaDevices.getUserMedia({video:camera,audio:!camera});
      if(signal.aborted){ stream.getTracks().forEach(t=>t.stop()); return; }
      test.stream=stream;
      stream.getTracks()[0].onended=()=>review("The device disconnected. Reconnect it and try again.");
      test.timer=setTimeout(()=>review("Test finished after 20 seconds. You can try again."),20000);
      if(camera){
        const video=card.querySelector("video");
        video.muted=true;
        video.srcObject=stream;
        video.hidden=false;
        await video.play();
        if(signal.aborted) return;
        ask("Can you see yourself?","You confirmed the camera picture works here.","Check the lens cover and close other video apps, then try again.");
      }else{
        const ctx=test.context;
        await ctx.resume();
        if(signal.aborted) return;
        const analyser=ctx.createAnalyser();
        ctx.createMediaStreamSource(stream).connect(analyser);
        const samples=new Float32Array(analyser.fftSize), meter=card.querySelector("meter");
        meter.hidden=false;
        ask("Does the bar move when you speak?","You confirmed the microphone responds here.","Check the mute switch and microphone selection.");
        function tick(){
          analyser.getFloatTimeDomainData(samples);
          meter.value=Math.min(1,6*Math.max(...samples.map(Math.abs)));
          test.frame=requestAnimationFrame(tick);
        }
        tick();
      }
    }
  }catch(e){
    if(signal.aborted) return;
    if(id==="internet") review("We couldn’t reach this site. Check your Wi-Fi or cable and try again.");
    else if(e.name==="NotAllowedError") review("Access was blocked. If you want to try again, check this site’s permissions in your browser.");
    else if(id==="camera"||id==="mic") review("Couldn’t start the device. Check it’s connected and close other apps using it.");
    else review("This check is unavailable. Try another browser or try again later.");
  }
}
for(const card of cards){
  card.querySelector(".runCheck").onclick=e=>run(card,e);
  card.ontoggle=()=>{
    if(!card.open && active?.card===card) stop();
    if(card.open) for(const other of cards) if(other!==card) other.open=false;
  };
}
function openCard(){
  const target=cards.find(c=>"#"+c.id===location.hash);
  if(target){target.open=true;target.scrollIntoView();}
}
openCard();
window.addEventListener("hashchange",openCard);
window.addEventListener("pagehide",stop);
document.addEventListener("visibilitychange",()=>{if(document.hidden) stop();});
document.querySelector("#checkSummary button").onclick=()=>{
  stop();
  for(const card of cards){card.open=false;report(card,"");}
  history.replaceState(null,"",location.pathname);
};
