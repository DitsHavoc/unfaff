// Delegation also covers file handoffs that replace <main> without reloading.
document.addEventListener("click",async event=>{
  const button=event.target.closest("[data-share]");
  if(!button) return;
  // Only share a published route ID. Never include user text or results.
  const check=document.querySelector("#checks details[open]");
  const flow=document.querySelector("#walk:not([hidden])") &&
    [...document.querySelectorAll("template[data-flow]")].find(t=>t.dataset.flow===location.hash.slice(1));
  const section=button.closest(".taskSteps")?.id||check?.id||flow?.dataset.flow||document.querySelector(".taskSteps:target")?.id;
  const url=(location.hostname.endsWith(".onrender.com") ? document.querySelector('link[rel="canonical"]').href : location.origin+location.pathname)+(section?"#"+section:"");
  if(navigator.share){
    try { await navigator.share({title:document.title,url}); return; }
    catch(error){ if(error.name==="AbortError") return; }
  }
  try {
    await navigator.clipboard.writeText(url);
    button.textContent="Link copied";
    setTimeout(()=>button.textContent=button.closest(".taskSteps")?"Share this guide":"Share link",2000);
  } catch { window.prompt("Copy this link",url); }
});

const install=document.querySelector("#installApp");
if(install){
  window.addEventListener("beforeinstallprompt",e=>{
    e.preventDefault();
    install.hidden=false;
    install.onclick=async()=>{install.hidden=true; await e.prompt();};
  });
  const save=document.querySelector("#saveOffline");
  const remove=document.querySelector("#removeOffline");
  const status=document.querySelector("#offlineStatus");
  const message="Offline tools saved. Bookmark this page to find them.";
  const isOurs=reg=>reg?.active?.scriptURL===location.origin+"/offline-worker.js";
  async function setup(){
    if(!navigator.serviceWorker || !window.caches) throw Error();
    const reg=await navigator.serviceWorker.getRegistration();
    if(isOurs(reg)){
      status.textContent=message;
      remove.hidden=false;
      save.hidden=true;
    }
    save.disabled=false;
    save.onclick=async()=>{
      save.disabled=true;
      status.textContent="Saving tools…";
      try {
        const registration=await navigator.serviceWorker.register("/offline-worker.js");
        const worker=registration.installing || registration.waiting || registration.active;
        await new Promise((resolve,reject)=>{
          function check(){
            if(worker.state==="activated") resolve();
            if(worker.state==="redundant") reject(Error());
          }
          worker.addEventListener("statechange",check);
          check();
        });
        status.textContent=message;
        save.hidden=true;
        remove.hidden=false;
      } catch { status.textContent="Couldn’t save tools. Check your connection and available storage, then try again."; }
      finally { save.disabled=false; }
    };
    remove.onclick=async()=>{
      try {
        const reg=await navigator.serviceWorker.getRegistration();
        if(isOurs(reg)) await reg.unregister();
        for(const key of await caches.keys()) if((key.startsWith("bigyellowbutton-kit-") || key.startsWith("unfaff-kit-"))) await caches.delete(key);
        status.textContent="Offline tools removed. Close other Big Yellow Button tabs to finish.";
        save.hidden=false;
        remove.hidden=true;
      } catch { status.textContent="Clear site data in your browser to remove saved tools."; }
    };
  }
  setup().catch(()=>status.textContent="Offline storage is unavailable in this browser.");
}

// Count completed results even for visitors who land directly on a tool. Persist one
// capped counter, never tool names, file details, clipboard contents or URLs.
const progressKey = "bigyellowbutton-button-tasks-v1";
const rewardSteps = [1,3,5,10,15,20,30,50];
const credited = new WeakSet();
function creditResult(source) {
  if (!source || credited.has(source)) return;
  try {
    const previous = localStorage.getItem(progressKey);
    const count = Number(previous);
    if (!Number.isInteger(count) || count<0 || count>rewardSteps.at(-1)) return;
    credited.add(source);
    if (typeof offerBiscuit==="function" && count>=1 && !rewardSteps.includes(count+1)) {
      try { offerBiscuit(source); } catch { /* Tips never interrupt a result. */ }
    }
    if (count===rewardSteps.at(-1)) return;
    localStorage.setItem(progressKey,String(count+1));
    window.dispatchEvent(new Event("buttonprogress"));
    if (!rewardSteps.includes(count+1)) return;
    const result = document.querySelector("#result") || source.parentElement;
    if (!result) return;
    document.querySelector("#wardrobe-reward")?.remove();
    const reward = document.createElement("a");
    reward.id = "wardrobe-reward";
    reward.href = "/#style";
    reward.textContent = "New button styles unlocked! See your wardrobe →";
    reward.style.cssText = "display:block;flex-basis:100%;padding:10px;text-align:center;text-decoration:underline;font-weight:bold";
    result.append(reward);
  } catch { /* Tools work without storage. */ }
}
document.addEventListener("click", e => {
  const link = e.target.closest("a[download]");
  if (e.isTrusted && !e.defaultPrevented && link && /^(blob:|data:)/.test(link.href)) creditResult(link);
});
document.addEventListener("toolresult", e => creditResult(e.target));
