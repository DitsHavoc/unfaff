import {comparePhotos} from "./photo-compare.js";
import { mountHelp } from "./assist.js";
import { tableTool } from "./tables.js";
import { scanner } from "./scan.js";
import { workflows } from "./workflows.js";
import { smartDrop } from "./smart.js";
import { photoEditor } from "./photos.js";
import { mediaEditor, mediaKind } from "./media.js";
import { arranger } from "./arrange.js";
import { search } from "./search.js";
import { interactive, processImage } from "./studio.js";
import { simple, advanced } from "./features.js";
import { pdfAction, releaseEditor } from "./documents.js";
const $ = (s) => document.querySelector(s),
  all = (s) => [...document.querySelectorAll(s)];
const tools = JSON.parse($("#data").textContent);
let i = +document.body.dataset.i,
  files = [],
  urls = [],
  busy = false;
const imageTools = [0, 4, 8, 9, 10, 11],
  pdfTools = [1, 6, 12, 13, 23, 24, 25, 26, 41, 42, 61, 62, 63],
  multi = [1, 2, 14, 16];
const isHeic = (f) => /\.hei[cf]$/i.test(f.name);
const isPhoto = (f) =>
  /\.(png|jpe?g|webp|bmp|avif)$/i.test(f.name) ||
  /^image\/(png|jpeg|webp|bmp|avif)$/.test(f.type);
const isWord = f => /\.docx$/i.test(f.name);
const isPdf = (f) => f.type === "application/pdf" || /\.pdf$/i.test(f.name);
const isZip = (f) => /\.zip$/i.test(f.name);
const size = (b) =>
  b >= 1e6 ? (b / 1e6).toFixed(2) + " MB" : Math.ceil(b / 1000) + " KB";
function add(parent, tag, text, click) {
  const el = document.createElement(tag);
  el.textContent = text;
  if (click) el.onclick = click;
  parent.append(el);
  return el;
}
let sheet, actions, liveTimer, revision = 0, cached, appendPhotos = false;
const batchImage = () => i === 0 || i === 4;
let creator = null,
  queued = [];
const memory = {};
function historyList(key) {
  try {
    return JSON.parse(localStorage.getItem("bigyellowbutton-" + key) || "[]");
  } catch {
    return memory[key] || [];
  }
}
function storeIds(key, ids) {
  memory[key] = ids;
  try {
    localStorage.setItem("bigyellowbutton-" + key, JSON.stringify(ids));
  } catch {}
}
function shared() {
  mountHelp(i);
  if (i >= 0) {
    storeIds(
      "Recent",
      [i, ...historyList("Recent").filter((n) => n !== i)].slice(0, 10),
    );
    const heart = document.createElement("button");
    heart.id = "heart";
    function refresh() {
      const fav = historyList("Favourites").includes(i);
      heart.setAttribute("aria-pressed", fav);
      heart.ariaLabel = fav ? "Remove from favourites" : "Add to favourites";
      heart.textContent = fav ? "♥" : "♡";
      heart.title = heart.ariaLabel;
    }
    heart.onclick = () => {
      const ids = historyList("Favourites");
      storeIds(
        "Favourites",
        ids.includes(i) ? ids.filter((n) => n !== i) : [i, ...ids],
      );
      refresh();
    };
    refresh();
    $("#random").before(heart);
  }

  $("#privacy").onclick = () => $("dialog").showModal();
  $("#random").onclick = () => {
    const choices = tools.filter((_, n) => n !== i);
    location.href =
      "/" + choices[Math.floor(Math.random() * choices.length)][0] + "/";
  };
  if ($("#pick")) {
    $("#pick").onclick = () => { appendPhotos = false; $("#file").click(); };
    $("#file").onchange = (e) => {
      receive([...e.target.files], appendPhotos);
      appendPhotos = false;
      e.target.value = "";
    };
  }
}
shared();
window.ondragover = (e) => {
  e.preventDefault();
  if (e.dataTransfer.types.includes("Files") && ($("#pick") || i >= 52 && i < 60)) document.body.classList.add("drag");
};
window.ondragleave = (e) => {
  if (!e.relatedTarget) document.body.classList.remove("drag");
};
window.ondrop = (e) => {
  e.preventDefault();
  document.body.classList.remove("drag");
  if ($("#pick") || i >= 52 && i < 60) receive([...e.dataTransfer.files]);
};
window.onpopstate = () => location.reload();
let opening = 0;
const directJob=document.body.dataset.task?.startsWith("flow:");
const jobs = i===-1 || directJob ? workflows({add,size,encode,openTool,receive,check,cancel:()=>opening++}) : null;
if (i === -2) {
  $("#random").onclick = () =>
    (location.href = "/" + tools[52 + Math.floor(Math.random() * 8)][0] + "/");
} else if (i < 0) {
  const input = $("input[type=search]"),
    tabs = all("nav button");
  search(input, tabs, tools, all(".card"), historyList);
  window.addEventListener("filesselected",()=>{
    if(input.value){ input.value=""; input.oninput(); }
  });
  document.addEventListener("paste",event=>{
    if(i!==-1 || event.defaultPrevented || document.querySelector("dialog[open]")) return;
    const images=[...(event.clipboardData?.files || [])].filter(file=>file.type.startsWith("image/"));
    if(images.length){event.preventDefault();receive(images);}
  });
} else if(!directJob) setup();
async function openTool(n, batch, slug = tools[n][0], preset) {
  const request = ++opening;
  const link = "/" + slug + "/";
  try {
    const res = await fetch(link);
    if (!res.ok) throw Error();
    const doc = new DOMParser().parseFromString(await res.text(), "text/html");
    if (request !== opening) return;
    history.pushState({}, "", link);
    document.title = doc.title;
    const metadata = 'link[rel=canonical],meta[name=description],meta[property^="og:"],meta[name^="twitter:"],script[type="application/ld+json"]';
    all(metadata).forEach(el=>el.remove());
    document.head.append(...doc.head.querySelectorAll(metadata));
    stopPreview();
    sheet?.clear();
    sheet = actions = null;
    releaseSource();
    creator?.dispose();
    creator = null;
    files = [];
    queued = [];
    urls.forEach((u) => URL.revokeObjectURL(u));
    urls = [];
    document.body.dataset.limit = doc.body.dataset.limit;
    document.body.dataset.task = preset ?? doc.body.dataset.task;
    if (i===-1) { jobs.reset(false); $("#suggest").replaceChildren(); }
    const guided = $(".coach")?.open;
    $("main").replaceWith(doc.querySelector("main"));
    if (guided && $(".coach")) $(".coach").open = true;
    i = n;
    document.body.dataset.i = n;
    window.dispatchEvent(new Event("toolopen"));
    if(n===-3){
      // Use the original in-memory file only after an explicit reader choice.
      scrollTo(0,0);
      if(slug==="explain") await import("./explain.js");
      else await import("./scam.js");
      document.dispatchEvent(new CustomEvent("readshot",{detail:batch[0]}));
      return;
    }
    shared();
    setup();
    receive(batch);
    scrollTo(0, 0);
    if (preset==="redact" || preset==="whatsapp") {
      $("header h1").textContent=preset==="redact"?"Hide private details":"Prepare a WhatsApp video";
      $("header p").textContent=preset==="redact"
        ?"Cover each private area, then check the whole image before saving."
        :"Create a compact MP4 with sound, up to 854 px on its longest side. Check the final size before sending.";

    }
  } catch {
    if (request !== opening) return;
    const failure = $("#suggest .dropNote");
    if (failure) failure.textContent = "Couldn’t open that fix. Your file is still here. Try again.";
    else location.href = link;
  }
}
function receive(batch, append = false) {
  if (!batch.length || busy || $("#work")?.inert) return;
  if(directJob) return jobs.run(batch);
  if (i >= 64) {
    creator.receive(batch);
    if(i===64 && document.body.dataset.task==="whatsapp" && !$("#controls").hidden) {
      $("#quality").value="0";
      $("#go").click();
    }
    return;
  }
  if (i >= 52 && i < 60) {
    if (creator) creator.receive(batch);
    else queued = batch;
    return;
  }
  if (i === -1) {
    window.dispatchEvent(new Event("filesselected"));
    const panel = $("#suggest");
    jobs.reset();
    let choices = [];
    if (batch.every(isPhoto))
      choices =
        batch.length === 1
          ? [
              ...imageTools, 68, 69, 70, 71,
              14,
              52,
              57,
              58,
              59,
              53,
              55,
              27,
              40,
              43,
              44,
              45,
              46,
              48,
              49,
              ...(/\.png$/i.test(batch[0].name)
                ? [29]
                : /\.jpe?g$/i.test(batch[0].name)
                  ? [28]
                  : []),
            ]
          : [0, 4, 14, 53, 55];
    if (batch.length === 1) {
      const kind = mediaKind(batch[0]);
      if (kind === "video") choices = [64,54,66,67];
      if (kind === "gif") choices = [65];
      if (kind === "audio") choices = [66,67];
    }
    if (batch.every(isPdf))
      choices =
        batch.length === 1 ? [23, 63, 61, 62, 24, 25, 26, 41, 42, 6, 12, 13, 1] : [1];
    if (batch.length === 1 && isWord(batch[0])) choices = [60];
    if (batch.length === 1 && isHeic(batch[0])) choices = [39];
    if (batch.length === 1 && isZip(batch[0])) choices = [15];
    if(batch.every(f=>/\.(xlsx|csv)$/i.test(f.name)) && batch.length<=2)
      choices=batch.length===2?[81]:[...(/\.csv$/i.test(batch[0].name)?[80]:[]),73,74,75,76,77,78,79,81,82];
    smartDrop(panel, batch, choices, {add, tools, size, openTool, jobs, cancel:()=>jobs.reset()});
    return;
  }
  clear();
  const valid = i === 60 ? isWord :
    i === 39
      ? isHeic
      : i === 28
        ? (f) => /\.jpe?g$/i.test(f.name)
        : i === 29
          ? (f) => /\.png$/i.test(f.name)
          : [27, 40, 43, 44, 45, 46, 48, 49].includes(i)
            ? isPhoto
            : pdfTools.includes(i)
              ? isPdf
              : imageTools.includes(i) || i === 14
                ? isPhoto
                : i === 15
                  ? isZip
                  : () => true;
  function reject(message) {
    // Keep a valid selection available if a replacement is rejected.
    renderList();
    if (files.length) {
      $("#controls").hidden = true;
      add($("#result"), "button", "Keep previous selection", renderList);
    }
    say(message + (files.length ? " You can keep the files you chose earlier." : " Try choosing another file."));
  }
  if (!batch.every(valid))
    return reject(
      "That file type doesn’t fit this tool. " + $("#hint").textContent,
    );
  if (!multi.includes(i) && !batchImage() && batch.length > 1)
    return reject("Choose just one file for this tool.");
  const next = multi.includes(i) || (batchImage() && append) ? files.concat(batch) : batch;
  if (next.reduce((a, b) => a + b.size, 0) > 100000000 || next.length > 200)
    return reject("Try a smaller batch, up to 100 MB and 200 files.");
  if (batchImage() && next.length > 50) return reject("Choose up to 50 images at a time.");
  files = next;
  renderList();
  if(i===24 || i===26) run();
  if(i===46 && document.body.dataset.task==="redact") $("#go").click();
}
// The source lives as long as the selection, independently of generated downloads.
let sourceURL;
function releaseSource() {
  if (sourceURL) URL.revokeObjectURL(sourceURL);
  sourceURL = null;
}
function showSource() {
  releaseSource();
  const file = files[0];
  const photo = imageTools.includes(i) || [27, 28, 29, 40, 43, 44, 45, 46, 48, 49].includes(i);
  if (!photo) return;
  $("#drop").classList.toggle("loaded", !!file);
  $("#pick").lastChild.textContent = file ? (files.length > 1 ? " Replace batch" : " Change image") : batchImage() ? " Choose images" : " Choose file";
  $("#hint").hidden = !!file;
  if (!file) return;
  const row = $("#list .entry");
  row.classList.add("source");
  const img = document.createElement("img");
  img.alt = "Original image";
  row.prepend(img);
  img.onload = () => {
    if (!img.isConnected) return;
    add(row.querySelector("span"), "small", "Original · " + img.naturalWidth + " × " + img.naturalHeight + " px");
    updateDimensions();
  };
  img.onerror = () => { img.hidden = true; };
  sourceURL = URL.createObjectURL(file);
  img.src = sourceURL;
}
function updateDimensions() {
  if (i !== 4) return;
  const img = $(".source img");
  const width = +$("#val").value;
  const height = img?.naturalWidth && Math.max(1, Math.round(img.naturalHeight * width / img.naturalWidth));
  $("#dimensions").textContent = height && Number.isInteger(width) && width > 0 && width <= 16384
    ? "Output · " + width + " × " + height + " px" : "";
}
function quickSizes() {
  const field = $("#val");
  const choices = all(".limits [data-value]");
  function sync(changeRoute) {
    const selected = choices.find(el => +el.dataset.value === +field.value);
    for (const el of choices) {
      if (i === 4) el.setAttribute("aria-pressed", el === selected);
      else if (el === selected) el.setAttribute("aria-current", "true");
      else el.removeAttribute("aria-current");
    }
    updateDimensions();
    if (i !== 0) return;
    const advice=$("#sizeAdvice");
    if(advice){
      advice.textContent=selected?.dataset.advice || "";
      advice.hidden=!advice.textContent;
    }
    if (!changeRoute) return;
    const path = selected?.pathname || "/" + tools[0][0] + "/";
    if (location.pathname === path) return;
    const title = selected?.dataset.title || tools[0][1];
    const desc = selected?.dataset.desc || tools[0][3];
    history.replaceState(history.state, "", path);
    document.title = title + " | Big Yellow Button";
    $("header h1").textContent = title;
    $("header p").textContent = desc;
    const link=$("link[rel=canonical]");
    link.href = new URL(path,link.href).href;
    $("meta[name=description]").content = desc + " " + tools[0][4].split(". ")[0] + ".";
    const canonical = $("link[rel=canonical]").href;
    const share = new URL("/share/" + path.split("/")[1] + ".png",canonical).href;
    $('meta[property="og:url"]').content = canonical;
    $('meta[property="og:image:alt"]').content = title + " on Big Yellow Button";
    for (const [key,value] of Object.entries({title:document.title, image:share, description:$("meta[name=description]").content}))
      for (const el of all('meta[property="og:'+key+'"],meta[name="twitter:'+key+'"]')) el.content = value;
    const schema = $('script[type="application/ld+json"]');
    schema.textContent = JSON.stringify({...JSON.parse(schema.textContent), url:canonical, name:title, image:share, description:$("meta[name=description]").content});
  }
  for (const el of choices) el.onclick = event => {
    if (el.tagName === "A" && (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)) return;
    event.preventDefault();
    if (+field.value === +el.dataset.value) return;
    field.value = el.dataset.value;
    field.dispatchEvent(new Event("input", {bubbles:true}));
  };
  field.addEventListener("input", () => sync(true));
  sync(false);
}
function setupActions(c) {
  const bar = document.createElement("div");
  bar.className = "editBar";
  $("#list").after(bar);
  const fields = [...c.querySelectorAll("input:not([type=password]),select")];
  const values = () => fields.map(el => el.value);
  const defaults = values();
  // Never persist free text, file references or passwords. Explicit routes win.
  if ([0,4,9].includes(i)) {
    const field=fields[0], key="bigyellowbutton-image-setting-"+i;
    if(location.pathname==="/"+tools[i][0]+"/" && !document.body.dataset.task && !location.search){
      try {
        const saved=localStorage.getItem(key);
        if(saved){
          field.value=saved;
          if(!field.value || !field.validity.valid) field.value=defaults[0];
        }
      } catch {}
    }
    field.addEventListener("input",()=>{
      try {
        if(field.value && field.validity.valid) localStorage.setItem(key,field.value);
      } catch {}
    });
    if(batchImage()) quickSizes();
  }
  let last = values(), history = [], restoring = false, transaction;
  function restore(state) {
    restoring = true;
    fields.forEach((el,n) => el.value = state[n]);
    fields[0]?.dispatchEvent(new Event("input",{bubbles:true}));
    restoring = false;
    transaction = null;
  }
  const undo = add(bar,"button","Undo", () => restore(history.pop()));
  undo.title = "Undo the last settings change";
  const reset = add(bar,"button","Reset settings", () => restore(defaults));
  add(bar,"button","Start again", () => {
    files = [];
    history = [];
    restore(defaults);
    renderList();
    $("#pick").focus();
  });
  if (batchImage()) {
    add($("#drop"),"button","Add images", () => {
      appendPhotos = true;
      $("#file").click();
    }).id = "append";
  }
  if (i === 1) {
    const host = document.createElement("section");
    host.className = "organiser";
    bar.after(host);
    sheet = arranger(host,add,clear);
    const arrange = add(bar,"button","Arrange pages",async () => {
      if (!host.hidden) {
        host.scrollIntoView({block:"nearest"});
        return;
      }
      arrange.disabled = true;
      try { await sheet.open(files.slice()); }
      finally { arrange.disabled = false; }
    });
  }
  const summary = add(bar,"small","");
  const stage = document.createElement("section");
  stage.id = "compare";
  stage.hidden = true;
  $("#result").before(stage);
  function refresh() {
    bar.hidden = !files.length;
    summary.hidden = !batchImage() || files.length < 2;
    summary.textContent = files.length + " images · One ZIP download · Preview shows the first image";
    undo.hidden = reset.hidden = !fields.length;
    undo.disabled = !history.length;
    reset.disabled = values().every((v,n) => v === defaults[n]);
    if (batchImage()) {
      $("#append").hidden = !files.length;
      $("#go").textContent = files.length > 1
        ? (i === 0 ? "Compress " : "Resize ") + files.length + " images"
        : i === 0 ? "Make smaller" : "Resize image";
    }
    if (i === 1) {
      const pair = document.body.dataset.task === "pair";
      $("#go").disabled = pair && files.length < 2;
      $("#go").textContent = files.length === 1 ? (pair ? "Add a second PDF" : "Save PDF") : "Merge PDFs";
      if (pair && files.length === 1) say("Choose your second PDF to merge the two documents.");
    }
  }
  c.oninput = e => {
    if (!restoring && transaction !== e.target) {
      history.push(last);
      if (history.length > 30) history.shift();
    }
    transaction = e.isTrusted && e.target.tagName === "INPUT" ? e.target : null;
    last = values();
    clear();
    refresh();
    schedulePreview();
  };
  c.addEventListener("focusout", () => transaction = null);
  actions = { refresh };
  refresh();
}
function stopPreview() {
  revision++;
  clearTimeout(liveTimer);
  cached = null;
  const stage = $("#compare");
  if (stage) {
    stage.hidden = true;
    stage.replaceChildren();
    if (stage.outputURL) URL.revokeObjectURL(stage.outputURL);
    stage.outputURL = null;
  }
}
function stats(before, after) {
  const percent = Math.round(Math.abs(before-after) / Math.max(1,before) * 100);
  return size(before) + " → " + size(after) +
    (before === after ? " · Same size" : " · " + (percent || "<1") + "% " + (after < before ? "smaller" : "larger"));
}
function compare(out) {
  const stage = $("#compare");
  if (!stage || !sourceURL) return;
  if (stage.outputURL) URL.revokeObjectURL(stage.outputURL);
  stage.replaceChildren();
  stage.hidden = false;
  const first = files.length > 1 ? "First image · " : "";
  add(stage,"strong",first + out.width + " × " + out.height + " px · " + out.ext.toUpperCase());
  add(stage,"p",out.blob === files[0] ? "Already within the limit. The original will be kept." : stats(files[0].size,out.blob.size));
  if (out.blob === files[0]) {
    add(stage,"small","No change to picture quality. Your original is untouched.");
    return;
  }
  stage.outputURL = URL.createObjectURL(out.blob);
  comparePhotos(stage,{original:sourceURL,copy:stage.outputURL,type:out.blob.type,add});
  add(stage,"small","Your original is untouched.");
}
function schedulePreview() {
  stopPreview();
  if (!files.length || !imageTools.includes(i) || $("#controls").hidden) return;
  const id = revision;
  const file = files[0], val = $("#val")?.value, mode = $("#mode")?.selectedIndex || 0;
  const tool = i;
  liveTimer = setTimeout(async () => {
    try {
      const out = await firstOutput(file,val,mode,tool);
      if (id !== revision) return;
      if (batchImage() || i === 9) compare(out);
      else {
        const stage = $("#compare");
        stage.hidden = false;
        stage.outputURL = URL.createObjectURL(out.blob);
        const img = add(stage,"img","");
        img.alt = "Live preview";
        img.src = stage.outputURL;
      }
    } catch (err) {
      if (id === revision && !busy && err instanceof Friendly) say(err.message);
    }
  }, 320);
}
function firstOutput(file,val,mode,tool) {
  if (!cached || cached.file !== file || cached.val !== val || cached.mode !== mode)
    cached = {file,val,mode,promise: transform(file,val,mode,tool)};
  return cached.promise;
}
async function picture(val,mode) {
  const out = await firstOutput(files[0],val,mode,i);
  if (batchImage() || i === 9) compare(out);
  if (files.length === 1) {
    say(out.blob === files[0] ? "Already within your limit. Original kept." :
      "Ready · " + stats(files[0].size,out.blob.size));
    save(out.blob,out.blob === files[0] ? files[0].name : "big-yellow-button." + out.ext);
    if (batchImage() || i === 9) {
      const retry=add($("#result"),"button","Try another setting",()=>{
        clear();
        const field=$("#val") || $("#mode");
        field.focus({preventScroll:true});
        field.scrollIntoView({block:"center"});
      });
      $(".download").after(retry);
    } else if ($("#compare").hidden) preview(out.blob);
    return;
  }
  const {zipSync} = await import("/zip.js");
  const entries = Object.create(null);
  let before = 0, after = 0;
  for (const [n,file] of files.entries()) {
    say("Processing " + (n+1) + " of " + files.length + "…");
    let result;
    try {
      result = n ? await transform(file,val,mode,i) : out;
    } catch (error) {
      throw new Friendly(file.name + " · " + (error instanceof Friendly ? error.message : "Couldn’t open this image. Remove it and try again."));
    }
    before += file.size;
    after += result.blob.size;
    check(after <= 150000000,"This batch exceeds 150 MB after processing. Try fewer images.");
    const base = file.name.replace(/\.[^.]+$/, "").replace(/[^\p{L}\p{N} _-]/gu,"_").slice(0,90);
    const ext = /^[a-z0-9]{1,8}$/i.test(result.ext) ? result.ext : "img";
    const name = String(n+1).padStart(2,"0") + "-" + base + "." + ext;
    entries[name] = new Uint8Array(await result.blob.arrayBuffer());
  }
  save(new Blob([zipSync(entries,{level:0})],{type:"application/zip"}),"big-yellow-button-images.zip");
  say(files.length + " images ready · " + stats(before,after));
}

function renderList() {
  for (const input of all("#controls input[type=password]")) input.value = "";
  stopPreview();
  sheet?.clear();
  clear();
  const list = $("#list");
  list.classList.toggle("longList", files.length > 4);
  list.replaceChildren();
  files.forEach((f, n) => {
    const row = add(list, "div", "");
    row.className = "entry";
    add(row, "span", f.name + " · " + size(f.size));
    if (n)
      add(row, "button", "↑", () => {
        [files[n - 1], files[n]] = [files[n], files[n - 1]];
        renderList();
      }).ariaLabel = "Move up";
    add(row, "button", "×", () => {
      files.splice(n, 1);
      renderList();
    }).ariaLabel = "Remove file";
  });
  $("#controls").hidden = !files.length;
  showSource();
  updateDimensions();
  actions?.refresh();
  if (files.length && sheet && document.body.dataset.task === "arrange") sheet.open(files.slice());
  schedulePreview();
}
function say(s) {
  $("#status").textContent = s;
}
function clear() {
  if(i===24 || i===26) releaseEditor();
  urls.forEach((u) => URL.revokeObjectURL(u));
  urls = [];
  $("#result").replaceChildren();
  say("");
}
function url(blob) {
  const u = URL.createObjectURL(blob);
  urls.push(u);
  return u;
}
function preview(blob) {
  let img = add($("#result"), "img", "");
  img.src = url(blob);
  img.alt = "Image preview";
}
function save(blob, name, label = name) {
  const link = add(
    $("#result"),
    "a",
    "Download " + label + " · " + size(blob.size),
  );
  link.href = url(blob);
  link.download = name;
  link.className = "download";
  if (blob.type === "image/gif")
    add($("#result"),"button","Convert GIF to MP4",()=> openTool(65,[new File([blob],name,{type:blob.type})]));
  if (/^image\/(png|jpeg|webp)$/.test(blob.type)) {
    const next = add($("#result"), "div", "");
    next.className = "continueTools";
    add(next, "b", "Use this image in");
    for (const n of [0, 4, 52, 57, 58, 59, 45, 68, 69, 71].filter((n) => n !== i))
      add(next, "button", tools[n][1], () =>
        openTool(n, [new File([blob], name, { type: blob.type })]),
      );
  }
}
function setup() {
  if(i>=73){
    creator=tableTool(i,{add,say,clear,save,openTool,tools});
    return;
  }
  if (i === 72) {
    creator = scanner({add,clear,save,say,encode,openTool});
    return;
  }
  if (i >= 68) {
    creator = photoEditor(i,{add,clear,save,say,encode,size});
    return;
  }
  if (i >= 64) {
    creator = mediaEditor(i,{add,clear,save,say,openTool,size});
    return;
  }
  if (i >= 52 && i < 60) {
    const active = i;
    import("/playground.js")
      .then(({ mount }) => {
        if (active !== i) return;
        creator = mount(i, { add, say, save, clear, encode, openTool });
        if (queued.length) {
          creator.receive(queued);
          queued = [];
        }
      })
      .catch(() =>
        say("Could not start the editor. Reload the page to try again."),
      );
    return;
  }
  const c = $("#controls");
  if ([47, 50, 51].includes(i))
    return interactive(i, c, { add, say, clear, save });
  if (!$("#pick"))
    return i >= 20
      ? simple(i, c, { add, say, clear, save, preview, encode })
      : extras(c);
  if (i >= 20) {
    const ext = i === 60 ? ".docx" : pdfTools.includes(i)
      ? ".pdf"
      : { 28: ".jpg,.jpeg", 29: ".png", 39: ".heic,.heif" }[i] ||
        ".jpg,.jpeg,.png,.webp,.bmp,.avif";
    $("#file").multiple = false;
    $("#file").accept = ext;
    $("#pick").lastChild.textContent = " Choose file";
    $("#hint").textContent =
      "Or drop one file here · " +
      ext.replaceAll(".", "").replaceAll(",", ", ").toUpperCase();
    c.hidden = true;
    if (i === 61 || i === 62) {
      const protect = i === 61;
      c.classList.add("passwords");
      c.innerHTML = protect
        ? '<label>New password <input id="key" type="password" autocomplete="new-password" placeholder="At least 8 characters"></label><label>Confirm password <input id="confirmKey" type="password" autocomplete="new-password"></label>'
        : '<label>Current PDF password <input id="key" type="password" autocomplete="off"></label>';
    }
    if (i === 63)
      c.innerHTML = '<label>Columns <select id="mode"><option>Automatic</option><option>Split smaller gaps</option><option>One column per line</option></select></label>';
    if ([41, 42].includes(i))
      c.innerHTML =
        '<label>Pages <input id="val" placeholder="All or 1, 3-5"></label><label>Long edge <select id="mode"><option>1600 px</option><option>900 px</option><option>2400 px</option></select></label>';
    if (i === 25)
      c.innerHTML =
        '<label>Quality <select id="mode"><option>Balanced</option><option>Smaller file</option><option>High detail</option></select></label>';
    add(
      c,
      "button",
      {
        60: "Create PDF",
        61: "Protect PDF",
        62: "Unlock PDF",
        63: "Create Excel workbook",
        23: "Convert to Word",
        24: "Open editor",
        25: "Compress PDF",
        26: "Open to sign",
        27: "Choose background",
        28: "Convert to PNG",
        29: "Convert to JPG",
        39: "Convert to JPG",
        40: "Read text",
        41: "Export PNG",
        42: "Export JPG",
        43: "Pick a colour",
        44: "Make palette",
        45: "Start cropping",
        46: "Mark areas",
        48: "Read QR code",
        49: "Read barcode",
      }[i],
      run,
    ).id = "go";
    if (i === 25 && document.body.dataset.task === "small") $("#mode").selectedIndex = 1;
    setupActions(c);
    return;
  }
  const many = multi.includes(i),
    photo = imageTools.includes(i) || i === 14,
    pdf = pdfTools.includes(i);
  $("#file").multiple = many || batchImage();
  $("#file").accept = photo
    ? ".jpg,.jpeg,.png,.webp,.bmp,.avif"
    : pdf
      ? ".pdf"
      : i === 15
        ? ".zip"
        : "";
  $("#hint").textContent =
    "Or drop " +
    (many || batchImage() ? "files" : "one file") +
    " here · " +
    (photo
      ? "JPG, PNG, WebP, BMP or AVIF"
      : pdf
        ? "PDF only"
        : i === 15
          ? "ZIP only"
          : "Any file type");
  if (!many) $("#pick").lastChild.textContent = " Choose file";
  const field = (name, html) => "<label>" + name + " " + html + "</label>";
  const select = (name, opts) =>
    field(
      name,
      '<select id="mode">' +
        opts.map((t) => "<option>" + t + "</option>").join("") +
        "</select>",
    );
  const angle = select("Rotate", ["90°", "180°", "270°"]);
  c.innerHTML =
    {
      0: field(
        "Maximum size (MB)",
        '<input id="val" type="number" min=".01" max="100" step=".01" value="2">',
      ),
      4: field(
        "Width in pixels",
        '<input type="number" id="val" min="1" max="16384" value="1000">',
      ),
      8: angle,
      9: select("Save as", ["JPG", "PNG", "WebP"]),
      10: select("Direction", ["Left to right", "Top to bottom"]),
      13: angle,
      16: field("Name", '<input id="val" value="Photo" maxlength="60">'),
    }[i] || "";
  if ([6, 12, 13].includes(i))
    c.innerHTML += field(
      i === 12
        ? "Remove pages"
        : i === 13
          ? "Pages (blank for all)"
          : "Keep pages",
      '<input id="val" placeholder="1, 3-5">',
    );
  if (i === 0) c.querySelector("#val").value = document.body.dataset.limit || 2;
  if (i === 4) {
    const dimensions = add(c, "span", "");
    dimensions.id = "dimensions";
    dimensions.setAttribute("aria-live", "polite");
  }

  if (i === 9) {
    const format = document.body.dataset.task || new URLSearchParams(location.search).get("format");
    $("#mode").selectedIndex = Math.max(0, ["jpg", "png", "webp"].indexOf(format));
  }
  c.hidden = true;
  add(
    c,
    "button",
    {
      0: "Make smaller",
      4: "Resize image",
      9: "Convert image",
      1: "Merge PDFs",
      2: "Make ZIP",
      12: "Remove pages",
      15: "Open ZIP",
      16: "Rename & zip",
    }[i] || "Create copy",
    run,
  ).id = "go";
  setupActions(c);
}
async function run() {
  if (busy) return;
  busy = true;
  clearTimeout(liveTimer);
  clear();
  say("Working…");
  $("#work").inert = true;
  document.body.classList.add("busy");
  const val = $("#val")?.value.trim(),
    mode = $("#mode")?.selectedIndex || 0;
  try {
    if (i >= 60) await (await import("/office.js")).office(i, files[0], mode, {check,save,say,add});
    else if (i >= 20)
      await (
        pdfTools.includes(i) ? pdfAction : i >= 41 ? processImage : advanced
      )(i, files[0], mode, {
        add,
        say,
        save,
        preview,
        check,
        raster,
        range,
        val,
        encode,
        clear,
      });
    else if (imageTools.includes(i)) await picture(val, mode);
    else if (pdfTools.includes(i) || i === 14) await documents(val, mode);
    else await archive(val);
    if ($("#status").textContent === "Working…")
      say("Ready! Your originals are unchanged.");
  } catch (err) {
    clear();
    say(
      err instanceof Friendly
        ? err.message
        : "Unable to read this file. Check it opens on your device and isn’t password protected.",
    );
  } finally {
    busy = false;
    $("#work").inert = false;
    document.body.classList.remove("busy");
  }
}
class Friendly extends Error {}
function check(ok, message) {
  if (!ok) throw new Friendly(message);
}
async function raster(file, w, mode, format, tool = i) {
  const img = await createImageBitmap(file);
  try {
    const canvas = document.createElement("canvas");
    const width = w || img.width,
      height = Math.max(1, Math.round((img.height * width) / img.width));
    const turn = tool === 8 ? mode + 1 : 0;
    check(
      width * height <= 32000000 && Math.max(width, height) <= 16384,
      "Try a smaller image or width.",
    );
    canvas.width = turn % 2 ? height : width;
    canvas.height = turn % 2 ? width : height;
    const ctx = canvas.getContext("2d");
    if (format === "jpeg") {
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate((turn * Math.PI) / 2);
    if (tool === 10) ctx.scale(mode ? 1 : -1, mode ? -1 : 1);
    if (tool === 11) ctx.filter = "grayscale(1)";
    ctx.drawImage(img, -width / 2, -height / 2, width, height);
    return canvas;
  } finally {
    img.close();
  }
}
function encode(canvas, type, q = 0.92) {
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (b) =>
        b && b.type === "image/" + type
          ? resolve(b)
          : reject(
              new Friendly(
                "This browser can’t save that format. Try a different one.",
              ),
            ),
      "image/" + type,
      q,
    ),
  );
}
async function transform(file, val, mode, tool) {
  if (tool === 4)
    check(
      Number.isInteger(+val) && +val > 0 && +val <= 16384,
      "Choose a whole width from 1 to 16,384 pixels.",
    );
  const format =
    tool === 0 ? "jpeg" : tool === 9 ? ["jpeg", "png", "webp"][mode] : "png";
  let canvas = await raster(file, tool === 4 ? +val : 0, mode, format, tool);
  let blob;
  if (tool === 0) {
    check(
      +val >= 0.01 && +val <= 100,
      "Choose a target between 0.01 and 100 MB.",
    );
    const limit = Math.round(+val * 1e6);
    if (file.size <= limit) {
      return {blob:file, width:canvas.width, height:canvas.height, ext:file.name.split(".").pop()};
    }
    blob = await encode(canvas, format);
    for (let k = 0; blob.size > limit && k < 14; k++) {
      if (k > 3)
        canvas = await raster(
          file,
          Math.max(1, Math.floor(canvas.width * 0.75)),
          mode,
          format, tool,
        );
      blob = await encode(canvas, format, [0.84, 0.72, 0.6, 0.48][k] || 0.58);
    }
    check(
      blob.size <= limit,
      "Couldn’t reach that size. Try a larger limit or use Resize Image.",
    );
  } else blob = await encode(canvas, format);
  return {blob, width:canvas.width, height:canvas.height, ext:format === "jpeg" ? "jpg" : format};
}
function range(input, total) {
  const result = new Set();
  for (const part of input.split(",")) {
    const match = part.trim().match(/^(\d+)(?:\s*-\s*(\d+))?$/);
    const a = +match?.[1],
      b = +(match?.[2] || a);
    check(
      a >= 1 && b >= a && b <= total,
      "Enter pages from 1 to " + total + ", separated by commas.",
    );
    for (let n = a; n <= b; n++) result.add(n - 1);
  }
  return [...result];
}
async function documents(val, mode) {
  const order = sheet?.order() || [];
  if (!window.PDFLib)
    await new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = "/pdf.js";
      s.onload = resolve;
      s.onerror = reject;
      document.head.append(s);
    });
  const { PDFDocument, degrees } = window.PDFLib;
  let dest = await PDFDocument.create();
  const groups = [];
  for (const file of files) {
    if (i === 14) {
      const canvas = await raster(file, 0, 0, "jpeg");
      const image = await dest.embedJpg(
        await (await encode(canvas, "jpeg")).arrayBuffer(),
      );
      const [w, h] = image.width > image.height ? [842, 595] : [595, 842];
      const page = dest.addPage([w, h]);
      const { width, height } = image.scaleToFit(w - 36, h - 36);
      page.drawImage(image, {
        x: (w - width) / 2,
        y: (h - height) / 2,
        width,
        height,
      });
      continue;
    }
    const src = await PDFDocument.load(await file.arrayBuffer());
    const all = src.getPageIndices();
    let pages = i === 1 || (i === 13 && !val) ? all : range(val, all.length);
    if (i === 1 && order.length) {
      groups.push(await dest.copyPages(src, all));
    } else if (i === 13) {
      dest = src;
      for (const index of pages) {
        const page = src.getPage(index);
        page.setRotation(
          degrees((page.getRotation().angle + 90 * (mode + 1)) % 360),
        );
      }
    } else {
      if (i === 12) pages = all.filter((n) => !pages.includes(n));
      check(pages.length, "Leave at least one page in the PDF.");
      for (const page of await dest.copyPages(src, pages)) dest.addPage(page);
    }
  }
  for (const {file,index} of order) dest.addPage(groups[file][index]);
  save(
    new Blob([await dest.save()], { type: "application/pdf" }),
    "big-yellow-button.pdf",
  );
  say("Ready · " + dest.getPageCount() + " page(s)");
}
async function archive(val) {
  const { zipSync, unzipSync } = await import("/zip.js");
  if (i === 15) {
    let sum = 0,
      count = 0;
    const data = unzipSync(new Uint8Array(await files[0].arrayBuffer()), {
      filter: (f) => {
        sum += f.originalSize;
        check(
          sum <= 100000000 && ++count <= 300,
          "Use a ZIP with fewer than 300 entries and under 100 MB extracted.",
        );
        return (
          !f.name.endsWith("/") &&
          !["__proto__", "constructor", "prototype"].includes(f.name)
        );
      },
    });
    check(Object.keys(data).length, "No files in this archive.");
    for (const [name, bytes] of Object.entries(data))
      save(new Blob([bytes]), name.split(/[\\/]/).pop(), name);
  } else {
    const entries = Object.create(null);
    if (i === 16)
      check(
        val && !/[\\/:*?"<>|]/.test(val),
        "Choose a simple name without special characters.",
      );
    for (const [n, file] of files.entries()) {
      const suffix = file.name.match(/\.[^.]+$/)?.[0] || "";
      let name =
        i === 16
          ? val + "-" + String(n + 1).padStart(3, "0") + suffix
          : file.name;
      while (name in entries || name in Object.prototype) name = "copy-" + name;
      entries[name] = new Uint8Array(await file.arrayBuffer());
    }
    save(
      new Blob([zipSync(entries, { level: 4 })], { type: "application/zip" }),
      "big-yellow-button.zip",
    );
  }
}
function extras(c) {
  const res = $("#result");
  if (i === 3) {
    const keys = new Set(),
      pad = add(c, "button", "Click here, then press a key");
    pad.id = "pad";
    pad.onkeydown = (e) => {
      if (e.key === "Tab") return;
      e.preventDefault();
      const key = e.code || e.key;
      if (!keys.has(key)) add(res, "kbd", key);
      keys.add(key);
      if (keys.size === 1) pad.dispatchEvent(new Event("toolresult",{bubbles:true}));
      pad.textContent = key + " pressed";
      say(keys.size + " unique keys detected");
    };
    pad.onkeyup = () => (pad.textContent = "Try another key");
    add(c, "button", "Reset", () => {
      keys.clear();
      clear();
      pad.focus();
    });
  } else if (i === 7) {
    add(c, "button", "Start screen test", () => {
      const panel = add(document.body, "div", "");
      panel.id = "screen";
      const colours = ["#000", "#fff", "#f00", "#0f0", "#00f"];
      let n = 0;
      panel.style.background = colours[n];
      panel.onclick = () =>
        (panel.style.background = colours[++n % colours.length]);
      const stop = () => {
        if (document.fullscreenElement) document.exitFullscreen();
        if (n >= 4) panel.dispatchEvent(new Event("toolresult",{bubbles:true}));
        panel.remove();
        document.removeEventListener("keydown", esc);
      };
      const esc = (e) => {
        if (e.key === "Escape") stop();
      };
      document.addEventListener("keydown", esc);
      add(panel, "button", "Finish", stop).focus();
      panel.requestFullscreen?.().catch(() => {});
    });
  } else if (i === 19) {
    const shortcuts = {
      Windows: [
        ["Windows", "Shift", "S"],
        ["Windows", "PrtScn"],
        "Drag over the area, then paste with Ctrl + V.",
        "Look in Pictures → Screenshots.",
      ],
      Mac: [
        ["Shift", "Command", "4"],
        ["Shift", "Command", "3"],
        "Drag over the area to save a screenshot.",
        "Look on your desktop unless you changed the save location.",
      ],
      Chromebook: [
        ["Ctrl", "Shift", "Show windows"],
        ["Ctrl", "Show windows"],
        "Select a region with your pointer.",
        "Open Downloads to find the capture.",
      ],
      Android: [
        null,
        ["Power", "Volume down"],
        "",
        "Press briefly together. On most phones you can crop the preview.",
      ],
      iPhone: [
        null,
        ["Side", "Volume up"],
        "",
        "For Face ID models. On models with a Home button, press Home and Side or Top.",
      ],
    };
    for (const [name, [partial, full, tip, other]] of Object.entries(
      shortcuts,
    )) {
      const choose = () => {
        clear();
        for (const [keys, label, help] of [
          [partial, "Selected area", tip],
          [full, "Full screen", other],
        ])
          if (keys) {
            add(res, "div", label);
            keys.forEach((k) => add(res, "kbd", k));
            add(res, "div", help).style.width = "100%";
          }
      };
      add(c, "button", name, choose);
      if (
        name ===
        (/Android/.test(navigator.userAgent)
          ? "Android"
          : /iPhone/.test(navigator.userAgent)
            ? "iPhone"
            : /CrOS/.test(navigator.userAgent)
              ? "Chromebook"
              : /Mac/.test(navigator.platform)
                ? "Mac"
                : "Windows")
      )
        choose();
    }
  } else {
    const input = add(c, "textarea", "");
    input.placeholder = "Paste or type here…";
    input.ariaLabel = "Original text";
    if (i === 18) {
      input.oninput = () => {
        const words = input.value.match(/\S+/g)?.length || 0;
        say(
          words +
            " words · " +
            [...input.value].length +
            " characters · " +
            Math.ceil(words / 200) +
            " min read",
        );
      };
      input.addEventListener("change", () => {
        if (input.value.trim()) input.dispatchEvent(new Event("toolresult",{bubbles:true}));
      });
      input.oninput();
    } else {
      const output = add(res, "textarea", "");
      output.readOnly = true;
      output.ariaLabel = "Result";
      const actions =
        i === 5
          ? {
              "Sentence case": (s) =>
                s
                  .toLowerCase()
                  .replace(/(^\s*|[.!?]\s+)(\p{L})/gu, (m) => m.toUpperCase()),
              lowercase: (s) => s.toLowerCase(),
              UPPERCASE: (s) => s.toUpperCase(),
            }
          : {
              "Clean spaces": (s) =>
                s
                  .trim()
                  .replace(/[^\S\n]+/g, " ")
                  .replace(/ *\n+ */g, "\n"),
              "Remove duplicates": (s) =>
                [...new Set(s.split("\n"))].join("\n"),
              "Sort A–Z": (s) =>
                s
                  .split("\n")
                  .sort((a, b) => a.localeCompare(b, "en", { numeric: true }))
                  .join("\n"),
            };
      for (const [name, fn] of Object.entries(actions))
        add(c, "button", name, () => {
          output.value = fn(input.value);
          say("");
        });
      input.oninput = () => {
        output.value = "";
        say("");
      };
      add(res, "button", "Copy result", async () => {
        if (!output.value)
          return say("Enter some text and choose a change first.");
        try {
          await navigator.clipboard.writeText(output.value);
          output.dispatchEvent(new Event("toolresult",{bubbles:true}));
          say("Copied!");
        } catch {
          output.select();
          say("Use your device’s Copy command.");
        }
      });
    }
  }
}
