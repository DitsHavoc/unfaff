import createCore from "./ffmpeg-core.js";

const update = (message,progress) => postMessage({message,progress});
async function convert({file,tool,format,quality,mute,loops,start,end}) {
  update("Loading the local converter…",0);
  const blocks = [];
  for(let n=0;n<4;n++) {
    const part = await fetch("/encoder-"+n+".bin");
    if (!part.ok) throw Error("The converter couldn’t load. Check your connection and try again.");
    blocks.push(await part.arrayBuffer());
    update("Loading the local converter…",(n+1)*5);
  }
  const core = await createCore({wasmBinary:await new Blob(blocks).arrayBuffer()});
  blocks.length = 0;
  const input = "source."+file.name.split(".").pop().toLowerCase().replace(/[^a-z0-9]/g,"").slice(0,8);
  core.FS.writeFile(input,new Uint8Array(await file.arrayBuffer()));
  update("Reading your file…",21);
  const source = ["-protocol_whitelist","file","-i",input];
  const probe = core.ffprobe("-v","error","-show_entries","stream=codec_type,codec_name,width,height:format=duration","-of","json","-o","info.json",...source);
  if (probe > 0 || !core.FS.analyzePath("info.json").exists) throw Error("Couldn’t read this file. Try another recording.");
  const info = JSON.parse(core.FS.readFile("info.json",{encoding:"utf8"}));
  core.reset();
  const video = info.streams.find(s=>s.codec_type==="video");
  const audio = info.streams.find(s=>s.codec_type==="audio");
  const duration = Number(info.format?.duration);
  const sound = tool===66 || tool===67;
  if (sound && !audio) throw Error("There’s no audio track to export. Choose a file with sound.");
  if (!sound && !video) throw Error("Choose a video with a picture track.");
  if (!sound && video.width*video.height > 9000000) throw Error("Use a video up to 4K.");
  if (tool===65 && video.codec_name!=="gif") throw Error("Choose an animated GIF.");
  if (start>=duration || (end && end>duration+0.05)) throw Error("Choose times within the recording.");
  const seconds = (end || duration)-start;
  if (sound && format==="wav" && seconds>900)
    throw Error("For WAV, choose a clip under 15 minutes or use FLAC.");
  const output = "output."+format;
  const args = [];
  if (tool===65) args.push("-ignore_loop","1");
  if (tool===65 && loops>1) args.push("-stream_loop",String(loops-1));
  args.push(...source,"-map_metadata","-1","-map_chapters","-1");
  if (sound) {
    if (start) args.push("-ss",String(start));
    if (end) args.push("-t",String(end-start));
    args.push("-map","0:a:0","-vn","-ac","2","-ar","44100","-c:a",
      {mp3:"libmp3lame",m4a:"aac",wav:"pcm_s16le",flac:"flac"}[format]);
    if (["mp3","m4a"].includes(format)) args.push("-b:a",quality+"k");
  } else {
    const [edge,crf] = tool===65 ? [1920,20] : [[854,33],[1280,28],[1920,23]][quality];
    const scale = "scale=w='min("+edge+",iw)':h='min("+edge+",ih)':force_original_aspect_ratio=decrease:force_divisible_by=2";
    args.push("-map","0:v:0","-vf",scale,"-c:v","libx264","-preset","veryfast","-crf",String(crf),"-pix_fmt","yuv420p","-threads","1","-movflags","+faststart");
    if (tool===64 && !mute && audio) args.push("-map","0:a:0","-c:a","aac","-b:a","128k","-ac","2");
    else args.push("-an");
  }
  let last = 21;
  core.setProgress(({time})=>{
    const pct = Math.min(98,22+Math.floor(76*time/1e6/(seconds*loops)));
    if (pct>last) {
      last=pct;
      update("Converting on your device…",pct);
    }
  });
  update("Converting on your device…",22);
  const result = core.exec("-v","error",...args,output);
  if(result > 0 || !core.FS.analyzePath(output).exists) throw Error("Couldn’t convert this file. Try a shorter clip or smaller output.");
  const data = core.FS.readFile(output);
  if (!data.length) throw Error("No output was created. Check the time range.");
  postMessage({data},[data.buffer]);
}

onmessage = ({data})=>convert(data).catch(err=>{
  const message = err.message || "";
  postMessage({error:/^(Choose |Use |The converter|Couldn’t |There’s |For WAV|No output)/.test(message)
    ? message : "Couldn’t process this file. Try a shorter clip and check your browser has enough memory."});
});
