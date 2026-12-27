// Runs before the mascot, sharing controls and file tools read their settings.
(()=>{
  const oldOrigin="https://unfaff.onrender.com";
  const home="https://bigyellowbutton.com";
  const prefix="bigyellowbutton-";
  const previous="unfaff-";
  const marker="#byb-move=";
  const keys=["Favourites","Recent","button-tasks-v1","button-v1","image-setting-0","image-setting-4","image-setting-9"];
  const json=value=>{try{return JSON.parse(value);}catch{return null;}};
  function clean(key,value){
    if(typeof value!=="string" || !value || value.length>1024) return null;
    if(key==="Favourites"||key==="Recent"){
      const ids=json(value);
      if(!Array.isArray(ids)) return null;
      return JSON.stringify([...new Set(ids.filter(n=>Number.isInteger(n)&&n>=0&&n<83))].slice(0,key==="Recent"?10:83));
    }
    if(key==="button-v1"){
      const face=json(value), parts={};
      for(const part of ["eyes","hair","mouth","nose","extra","cheeks","hat","pin","audio","glasses","tint","ears","beard","brows","pupils"]){
        if(typeof face?.[part]==="string" && /^[A-Za-z]{1,16}$/.test(face[part])) parts[part]=face[part];
      }
      return Object.keys(parts).length?JSON.stringify(parts):null;
    }
    if(key==="button-tasks-v1") return /^(?:[0-9]|[1-4][0-9]|50)$/.test(value)?value:null;
    if(key==="image-setting-9") return ["JPG","PNG","WebP"].includes(value)?value:null;
    if(key==="image-setting-4") return /^\d+$/.test(value)&&+value>=1&&+value<=16384?value:null;
    return /^\d*\.?\d+$/.test(value)&&+value>=0.01&&+value<=100?value:null;
  }
  function merge(key,value){
    const current=clean(key,localStorage.getItem(prefix+key));
    if(current!==null){
      if(key==="button-tasks-v1") value=String(Math.max(+current,+value));
      else if(key==="Favourites"||key==="Recent")
        value=clean(key,JSON.stringify([...json(current),...json(value)]));
      else return; // A newer choice on this domain wins.
    }
    localStorage.setItem(prefix+key,value);
  }
  const settings={};
  try{
    for(const key of keys){
      const value=clean(key,localStorage.getItem(previous+key));
      if(value!==null){
        merge(key,value);
        localStorage.removeItem(previous+key);
      }
      const saved=clean(key,localStorage.getItem(prefix+key));
      if(saved!==null) settings[key]=saved;
    }
  }catch{ /* Storage can be unavailable in private windows. */ }

  // Only the two first-party origins participate. The fixed target prevents
  // a path beginning with // from choosing a different destination.
  if(location.origin===oldOrigin && navigator.onLine){
    const url=new URL(home);
    url.pathname=location.pathname;
    url.search=location.search;
    url.hash=location.hash;
    // Fragments are local to the browser. Never include filenames, files,
    // pasted text or unknown storage entries in the transfer.
    if(Object.keys(settings).length) url.hash=marker+btoa(JSON.stringify(settings))+location.hash;
    location.replace(url.href);
  }else if(location.origin===home && location.hash.startsWith(marker)){
    const [payload,...rest]=location.hash.slice(marker.length).split("#");
    const url=new URL(location.href);
    url.hash=rest.length?"#"+rest.join("#"):"";
    history.replaceState(history.state,"",url.href);
    try{
      if(payload.length>4096 || new URL(document.referrer).origin!==oldOrigin ||
         localStorage.getItem(prefix+"imported")) return;
      const incoming=json(atob(payload));
      for(const key of keys){
        const value=clean(key,incoming?.[key]);
        if(value!==null) merge(key,value);
      }
      localStorage.setItem(prefix+"imported","1");
    }catch{ /* A blocked referrer or unavailable storage must not block the page. */ }
  }
})();
