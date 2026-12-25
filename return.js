// Delegation also covers file handoffs that replace <main> without reloading.
document.addEventListener("click",async event=>{
  const button=event.target.closest("[data-share]");
  if(!button) return;
  const url=location.origin+location.pathname;
  if(navigator.share){
    try { await navigator.share({title:document.title,url}); return; }
    catch(error){ if(error.name==="AbortError") return; }
  }
  try {
    await navigator.clipboard.writeText(url);
    button.textContent="Link copied";
    setTimeout(()=>button.textContent="Share link",2000);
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
        for(const key of await caches.keys()) if(key.startsWith("unfaff-kit-")) await caches.delete(key);
        status.textContent="Offline tools removed. Close other Unfaff tabs to finish.";
        save.hidden=false;
        remove.hidden=true;
      } catch { status.textContent="Clear site data in your browser to remove saved tools."; }
    };
  }
  setup().catch(()=>status.textContent="Offline storage is unavailable in this browser.");
}
