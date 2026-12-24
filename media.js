const $ = selector => document.querySelector(selector);
const videoExt = ".mp4,.mov,.webm,.m4v,.mkv,.avi";
const audioExt = ".mp3,.m4a,.wav,.flac,.aac,.ogg,.opus";
export function mediaKind(file) {
  const ext = "."+file.name.split(".").pop().toLowerCase();
  if (ext===".gif") return "gif";
  if (audioExt.split(",").includes(ext)) return "audio";
  if (videoExt.split(",").includes(ext)) return "video";
}

export function mediaEditor(tool,{add,clear,save,say,openTool,size}) {
  const sound=tool>=66, trim=tool===67, gif=tool===65;
  const accept=gif?".gif":sound?audioExt+","+videoExt:videoExt;
  let file, src, worker, player, stopAt;
  const picker=$("#file"),controls=$("#controls"), list=$("#list");
  picker.accept=accept;
  picker.multiple=false;
  $("#work").classList.add("mediaWork");
  $("#pick").lastChild.textContent=gif?" Choose GIF":sound?" Choose recording":" Choose video";
  $("#hint").textContent=(gif?"Drop an animated GIF":sound?"Drop audio or video":"Drop an MP4, MOV, WebM, M4V, MKV or AVI")+" · Up to 100 MB";
  const row=add(controls,"div","");
  row.className="mediaFields";
  function select(title,id,choices) {
    const input=add(add(row,"label",title),"select","");
    input.id=id;
    for (const [key,label] of choices) add(input,"option",label).value=key;
    return input;
  }
  function timeField(label,id) {
    const input=add(add(row,"label",label),"input","");
    Object.assign(input,{id,type:"number",min:0,step:"any",placeholder:id==="start"?"0":"End of file"});
    return input;
  }
  let format,quality,mute,loops,start,end,listen,selection;
  if (sound) {
    if(trim) {
      start=timeField("Start (seconds)","start");
      end=timeField("End (seconds)","end");
    }
    const types=["mp3","wav","m4a","flac"];
    format=select("Save as","format",types.map(t=>[t,t.toUpperCase()]));
    const target=new URLSearchParams(location.search).get("format");
    if(types.includes(target)) format.value=target;
    quality=select("Bitrate","quality",[96,128,192,256].map(k=>[k,k+" kbps"]));
    quality.value="192";
  } else if (gif) {
    loops=select("Play animation","loops",[[1,"Once"],[2,"Twice"],[3,"Three times"]]);
  } else {
    quality=select("Size and detail","quality",[[0,"Smaller · 854 px"],[1,"Balanced · 1280 px"],[2,"Detailed · 1920 px"]]);
    quality.value="1";
    mute=select("Sound","sound",[[0,"Keep sound"],[1,"Remove sound"]]);
    add(row,"small","Sizes are maximums for the longest edge.");
  }
  function interval() {
    const a=Number(start?.value||0), b=Number(end?.value||0);
    if (trim && (start.validity.badInput || end.validity.badInput || a<0 || a>=player.duration ||
      (end.value && (b<=a || b>player.duration+.05)))) {
      say("Choose a start and a later end within the recording.");
      return null;
    }
    return {start:a,end:b};
  }
  function pause() {
    player?.pause?.();
    stopAt=null;
  }
  if (trim) {
    selection=add(controls,"output","");
    selection.className="selectionTime";
    const marks=add(controls,"div","");
    marks.className="mediaMarks";
    for (const [label,el] of [["Set start here",start],["Set end here",end]])
      add(marks,"button",label,()=>{
        el.value=player.currentTime.toFixed(2);
        settings();
      });
    listen=add(marks,"button","Play selection",async()=>{
      if (!player.paused) return pause();
      const range=interval();
      if (!range) return;
      player.currentTime=range.start;
      stopAt=range.end||player.duration;
      try {await player.play();} catch { say("Preview unavailable. You can still try exporting."); }
    });
  }
  add(controls,"small","The converter loads on first use (about 31 MB). Your file stays on this device.");
  const go=add(controls,"button",["Compress video","Make MP4","Convert audio","Trim audio"][tool-64],run);
  go.id="go";
  const reset=add(controls,"button","Start again",()=>receive([]));
  const progress=add(controls,"progress","");
  progress.max=100;
  progress.ariaLabel="Conversion progress";
  const cancel=add(controls,"button","Cancel",()=>{finish();say("Stopped. Your file and settings are still here.");});
  function settings() {
    pause();
    clear();
    if (trim) {
      const finish=end.value ? +end.value : player?.duration;
      const length=finish - Number(start.value || 0);
      selection.textContent = Number.isFinite(length) && length>0 ?
        "Selected · "+length.toFixed(2)+" seconds" : "Choose the section to keep";
    }
    if (sound) quality.parentNode.hidden=!["mp3","m4a"].includes(format.value);
  }
  controls.oninput=settings;
  function finish() {
    worker?.terminate();
    worker=null;
    progress.hidden=cancel.hidden=true;
    go.hidden=reset.hidden=false;
    row.inert=list.inert=$("#drop").inert=false;
    if (trim) listen.parentNode.inert=false;
  }
  function dispose() {
    finish();
    pause();
    if(src) URL.revokeObjectURL(src);
    src=null;
    player=null;
  }
  function receive(batch) {
    if (worker) return say("Cancel this conversion before choosing another file.");
    dispose();
    settings();
    list.replaceChildren();
    controls.hidden=true;
    file=null;
    if (!batch.length) return;
    const kind=mediaKind(batch[0]);
    if(batch.length!==1 || !(gif?kind==="gif":kind==="video" || (sound && kind==="audio")))
      return say("Choose one supported file. "+$("#hint").textContent);
    if (!batch[0].size || batch[0].size>100000000) return say("Choose a non-empty file up to 100 MB.");
    file=batch[0];
    src=URL.createObjectURL(file);
    const info=add(list,"b",file.name+" · "+size(file.size));
    player=add(list,gif?"img":sound?"audio":"video","");
    const current=player;
    if (trim) selection.textContent="Choose the section to keep";
    if(trim) {
      start.value=end.value="";
      listen.parentNode.hidden=true;
      listen.textContent="Play selection";
      player.ontimeupdate=()=>{ if (player===current && stopAt && player.currentTime>=stopAt) pause(); };
      player.onplay=()=>{listen.textContent="Pause";};
      player.onpause=()=>{listen.textContent="Play selection";};
    }
    if(gif) player.alt="Original GIF";
    else {
      player.controls=true;
      player.playsInline=true;
      player.preload="metadata";
      player.onloadedmetadata=()=>{
        if(player!==current || !Number.isFinite(player.duration)) return;
        info.textContent+=" · "+player.duration.toFixed(2)+"s";
        if(trim) {
          listen.parentNode.hidden=false;
          if (!start.value && !end.value) selection.textContent="Selected · "+player.duration.toFixed(2)+" seconds";
        }
      };
      player.onerror=()=>{if(player===current)add(list,"small","Preview unavailable in this browser. You can still try exporting.");};
    }
    player.src=src;
    controls.hidden=false;
  }
  function run() {
    if(!file || worker) return;
    pause();
    clear();
    const range=interval();
    if(!range) return;
    const ext=format?.value||"mp4";
    const outputType={mp4:"video/mp4",mp3:"audio/mpeg",wav:"audio/wav",flac:"audio/flac",m4a:"audio/mp4"}[ext];
    say("Starting the converter…");
    progress.value=0;
    progress.hidden=cancel.hidden=false;
    go.hidden=reset.hidden=true;
    row.inert=list.inert=$("#drop").inert=true;
    if(trim) listen.parentNode.inert=true;
    let job;
    try { job=worker=new Worker("/media-worker.js",{type:"module"}); }
    catch { finish(); say("This browser can’t launch the converter. Try a different browser."); return; }
    job.onerror=()=>{if(worker===job){finish();say("Couldn’t load the converter. Refresh and try again.");}};
    job.onmessage=({data})=>{
      if(worker!==job) return;
      if (data.message) {
        progress.value=data.progress;
        return say(data.message+" "+data.progress+"%");
      }
      finish();
      if(data.error) return say(data.error);
      const blob=new Blob([data.data],{type:outputType});
      const filename=["compressed","animation","audio","clip"][tool-64]+"."+ext;
      save(blob,filename);
      say(tool===64 && blob.size>=file.size
        ? "The original is smaller. Keep it or try a smaller setting."
        : tool===64 ? size(file.size)+" → "+size(blob.size)+" · "+Math.round(100*(1-blob.size/file.size))+"% smaller"
        : "Ready · "+ext.toUpperCase()+" · "+size(blob.size));
      const result=$("#result");
      const view=add(result,sound?"audio":"video","");
      view.controls=true;
      view.playsInline=true;
      view.src=result.querySelector("a.download").href;
      view.onerror=()=>{if(view.isConnected)add(result,"small","Download to play this format in another app.");};
      const next=sound?67:54;
      if(tool!==67 && blob.size<=100000000) add(result,"button",sound?"Trim this audio":"Make a GIF",()=>
        openTool(next,[new File([blob],filename,{type:outputType})]));
      result.scrollIntoView({block:"nearest"});
    };
    job.postMessage({tool,file,format:ext,quality:Number(quality?.value),mute:mute?.value==="1",loops:Number(loops?.value||1),...range});
  }
  receive([]);
  return {receive,dispose};
}
