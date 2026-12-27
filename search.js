import {helpMatch,showQuestion} from "./help-search.js";
import { targets, intent } from "./targets.js";
// Common ways people describe a task, indexed by the permanent catalogue IDs.
const aliases = [
  "reduce file size smaller shrink batch bulk images photos multiple at once jpg photo picture compress image upload limit email kb mb",
  "combine join pdf files together reorder rearrange sort pages visually thumbnails drag drop",
  "compress folder archive zip files",
  "test keyboard keys working",
  "jpg png webp avif bmp image resizer resize batch bulk images multiple photos at once photo picture change width dimensions pixels",
  "case converter change uppercase lowercase capitals",
  "extract pages from pdf split",
  "dead pixel test monitor display",
  "rotate photo sideways",
  "avif bmp webp png jpg convert image",
  "mirror photo horizontal vertical",
  "convert image greyscale black white",
  "delete remove pdf pages",
  "rotate pdf",
  "jpg jpeg png webp avif bmp image photo combine pictures pdf converter",
  "extract archive open zip",
  "batch rename files",
  "sort list alphabetically remove duplicate lines clean spaces",
  "character count word counter",
  "windows mac macbook chromebook screenshot android iphone laptop",
  "chrome safari firefox edge cookies clear cached files without deleting",
  "blank page microsoft word",
  "record screen browser tab without audio mac windows",
  "convert pdf to word docx text",
  "edit pdf editor annotate fill highlight draw notes redact redaction black out hide text sensitive details",
  "reduce size shrink scanned pdf",
  "signature pdf",
  "transparent solid background",
  "jpeg png converter",
  "png jpeg converter",
  "qr code generator make link",
  "test mic microphone",
  "test camera webcam",
  "mouse buttons test scroll wheel",
  "check download speed internet wifi connection test",
  "what is my ip address public",
  "restore last closed tab reopen",
  "split screen windows multitask side by side",
  "find downloads where are mac windows android iphone",
  "heic heif jpg converter",
  "ocr image to text copy words screenshot",
  "convert pdf png image export pages",
  "convert pdf jpg photo export pages",
  "color picker from image eyedropper sample pixel hex rgb",
  "color palette from image generator swatches",
  "crop image cut photo trim picture",
  "blur faces in photo pixelate part of screenshot cover censor hide details",
  "diff checker compare text documents differences",
  "qr code scan read scanner reader decode from screenshot image",
  "barcode scanner reader upc ean scan from photo",
  "sound audio test speakers stereo left right headphones",
  "fps test frame rate refresh monitor hz",
  "memes maker generator captions stickers funny pictures",
  "animated gif maker photos frames animation create",
  "gif converter mp4 mov webm trim clip video",
  "combine images side by side photo grid collage maker",
  "animated lettering moving text gif",
  "screenshot beautify annotate frame background mockup",
  "resize image instagram youtube tiktok post story thumbnail social media",
  "add watermark to image logo copyright text stamp",
  "convert microsoft word docx pdf document",
  "password protect lock secure encrypt add set pdf",
  "unlock decrypt remove password protection pdf known current",
  "convert export pdf table excel xlsx spreadsheet",
  "compress video compressor reduce size shrink make smaller mp4 mov webm video files",
  "gif mp4 movie video converter convert animated",
  "audio converter convert extract sound mp4 video mov webm mp3 wav m4a aac flac ogg opus",
  "trim audio mp3 cutter cut shorten recording split clip wav m4a flac ogg",
  "ai automatic remove background remover transparent cut out person object subject photo image",
  "ai image upscaler upscale enhance detail sharpen super resolution enlarge picture increase resolution bigger pixel art 2x 3x 4x",
  "passport photo maker uk digital id print size check",
  "remove location data from photo metadata image gps exif privacy strip hidden camera tags",
  "scan scanner document documents phone mobile camera paper paperwork receipt scan to pdf photos straighten perspective shadows",
  "delete remove duplicates dedupe repeated entries rows excel spreadsheet csv xlsx",
  "find duplicate cells highlight repeated values excel spreadsheet csv xlsx",
  "join concatenate merge combine columns excel spreadsheet csv xlsx",
  "split column names text columns separate excel spreadsheet csv xlsx",
  "remove delete empty blank rows excel spreadsheet csv xlsx",
  "fix standardize standardise format inconsistent dates excel spreadsheet csv xlsx",
  "trim extra spaces clean whitespace excel spreadsheet csv xlsx",
  "convert csv to xlsx excel open spreadsheet leading zeros zeroes",
  "compare spreadsheets workbooks sheets excel files changes differences csv xlsx",
  "calculate percentage change difference increase decrease excel spreadsheet csv xlsx",
];
function words(s) {
  return s
    .toLowerCase()
    .replace(/colour/g, "color")
    .replace(/gray/g, "grey")
    .replace(/jpeg/g, "jpg")
    .replace(/([0-9])\s*(kb|mb)/g, "$1$2")
    .split(/[^a-z0-9]+/)
    .filter(
      (w) =>
        w &&
        ![
          "how",
          "do",
          "can",
          "i",
          "on",
          "my",
          "a",
          "the",
          "to",
          "in",
          "is",
          "are",
          "it",
          "an",
          "for",
          "of",
          "please",
          "use",
          "than",
          "where",
          "what",
          "make",
          "from",
          "into",
          "get",
          "me",
          "online",
          "free",
        ].includes(w),
    );
}
function close(a, b) {
  if (a.length < 5 || Math.abs(a.length - b.length) > 1) return false;
  let n = 0;
  while (n < a.length && a[n] === b[n]) n++;
  return (
    a.slice(n + 1) === b.slice(n + 1) ||
    a.slice(n) === b.slice(n + 1) ||
    a.slice(n + 1) === b.slice(n) ||
    (a[n] === b[n + 1] &&
      a[n + 1] === b[n] &&
      a.slice(n + 2) === b.slice(n + 2))
  );
}
// Match a requested outcome before scoring individual words.
function problem(text){
  const q=text.toLowerCase().replace(/[^a-z0-9%]+/g," ").trim();
  const has=re=>re.test(q);
  const email=has(/e ?mail|attachment/);
  const photo=has(/\b(photo|image|picture|pic|jpg|jpeg|png)s?\b/);
  const pdf=has(/\bpdfs?\b/);
  if(photo && !pdf && !email && !has(/\d+\s*(kb|mb)|pixels?|width|height|instagram|passport|job|application/) &&
    has(/too (big|large|heavy)|won t upload|can t upload|too many mb|smaller file|make .*smaller/)) return [0];
  if(pdf && !photo && !has(/\b(two|2)\b|cv|cover letter|application|split|reorder/) && has(/merge|combine|join|put .*together/)) return [1];
  if(!pdf && photo && has(/change .*format|different .*format/) && !has(/jpg|jpeg|webp|png|heic/)) return [9];
  if(has(/background/) && has(/remove|get rid of|cut out|delete/) && !has(/solid|colour|color/)) return [68];
  if(photo && has(/job|application|cv photo/) && !pdf) return [4,"job-application-photo","Resize a job application photo"];
  if(email && has(/video|movie|mp4/) && !has(/whatsapp|whats app/)) return [64,"email-large-files","Send large files by email"];
  if(email && has(/large|big|huge|limit|smaller|shrink|reduce|compress/) && !photo && !pdf)
    return [2,"email-large-files","Send large files by email"];
  if(pdf && !photo && !has(/merge|combine|split/) && has(/\d+\s*(kb|mb)\b|too (big|large)|size limit/))
    return has(/\b1\s*mb\b/)?[25,"pdf-under-1mb","Get a PDF under 1 MB"]:[25];
  if(photo && pdf && !has(/a4/)) {
    if(has(/pdf (into|to|as) (a |an )?(pic|photo|image)|(?:photo|image|picture) from (a )?pdf/))return [42];
    if(has(/(into|to|as|one|a) pdf|pdf from|create pdf|photos pdf|picture pdf/))return [14];
  }
  if(photo && has(/iphone/) && has(/jpe?g/)) return [39,"iphone-photo-to-jpg","Turn an iPhone photo into JPG"];
  if(has(/working|detect|broken|check|test|hear|see|recognis|recogniz|silent|sound/)){
    if(has(/\bmic\b|microphone/)) return [31];
    if(has(/webcam|camera/)) return [32];
    if(has(/keyboard|keys/)) return [3];
    if(has(/mouse/)) return [33];
  }
  if(!pdf && has(/excel|xlsx|csv|sheet|column|\brows?\b|duplicates?|dedupe|names|dates|percent|%|workbooks?/)){
    if(has(/duplicat|dedup|repeated/)&&!has(/files|photos|lines/)) return [has(/remove|delete|dedup|clean|drop/)?73:74];
    if(has(/join|combine|concatenat|merge/)&&has(/column|name/)) return [75];
    if(has(/split|separate|text to columns/)&&has(/column|names?|text/)) return [76];
    if(has(/blank|empty/)&&has(/row|line/)) return [77];
    if(has(/dates?\b/)&&has(/fix|inconsistent|change|convert|format|standard|mixed/)) return [78];
    if(has(/space|trim/)) return [79];
    if(has(/compare|diff|changes/) && !has(/percent/) && has(/excel|xlsx|csv|sheet|workbook/)) return [81];
    if(has(/percent|%/)) return [82];
    if(has(/leading zero|csv/) && !has(/excel to csv|xlsx to csv|csv to (json|xml|tsv)|merge|split|join|json|xml/)) return [80];
  }
}
// Reuse the same local search ranking in the toolbar and on the website.
// Only correct distinctive help words. Leave short words, formats and units alone.
const helpWords=["printer","keyboard","laptop","computer","microphone","webcam","internet","headphones","bluetooth","screenshot","browser","password","monitor","scanner","speaker","download","volume"];
function clarify(text){
  return text.replace(/[a-z]{5,12}/gi,word=>{
    const token=word.toLowerCase();
    if(helpWords.includes(token)||token.endsWith("s")) return word;
    return helpWords.find(term=>close(token,term))||word;
  });
}
export function toolMatcher(tools) {
  const index = tools.map(([url, name, cat, desc, help], n) => [
    words(name + " " + url),
    words(aliases[n]),
    words(cat + " " + desc + " " + help),
  ]);
  return (text,cat="",history=()=>[])=>{
    const query = words(text)
      .map(term => ({pdfs:"pdf", pics:"photos", pic:"photo", photograph:"photo", photographs:"photos", downsize:"shrink"})[term] || term);
    const images = ["jpg", "png", "webp", "bmp", "avif"];
    const videos = ["mp4", "mov", "webm", "video"];
    const audio = ["mp3","wav","m4a","flac","ogg","opus","aac"];
    const formats = query.filter(q =>
      [...images, ...videos, ...audio, "pdf", "heic", "heif", "word", "docx", "gif", "excel", "xlsx", "powerpoint", "pptx"].includes(q)
    );
    if (/\bfrom\b/i.test(text) && !/\b(to|into)\b/i.test(text))
      formats.reverse();
    const [source, target] = formats;
    const conversion = formats.length === 2 ? formats.join("-") : "";
    const routes = {
      "gif-mp4": 65, "gif-video": 65,
      "png-jpg": 29, "jpg-png": 28, "pdf-png": 41, "pdf-jpg": 42,
      "word-pdf": 60, "docx-pdf": 60, "pdf-excel": 63, "pdf-xlsx": 63,
      "pdf-word": 23, "pdf-docx": 23, "heic-jpg": 39, "heif-jpg": 39,
    };
    let preferred = routes[conversion];
    if (conversion && images.includes(source)) {
      if (target === "pdf") preferred = 14;
      else if (source !== target && ["jpg", "png", "webp"].includes(target))
        preferred ??= 9;
    }
    if (conversion && videos.includes(source) && target === "gif") preferred = 54;
    if (conversion && [...audio,...videos].includes(source) &&
        ["mp3","wav","m4a","flac"].includes(target)) preferred = 66;
    const suggestion=(!conversion || ["heic-jpg","heif-jpg","excel-excel","xlsx-xlsx"].includes(conversion)) && problem(text);
    if(suggestion) preferred=suggestion[0];
    const unsupported = conversion && preferred === undefined && source !== target;
    const direct = unsupported || suggestion ? null :
      conversion ? targets.find(([, slug]) => slug === source+"-to-"+target)
        : intent(text);
    const limit = query.find(w => /^(50kb|100kb|200kb|500kb|[125]mb)$/.test(w));
    const sized = limit && !query.some(q=>["pdf",...audio,...videos].includes(q)) && /image|photo|picture|jpg|jpeg|png|compress|reduce|shrink/i.test(text);
    if (direct) preferred = direct[0];
    else if (sized && !conversion && !suggestion) preferred = 0;
    const passwordTask = !conversion && query.includes("pdf") &&
      query.some(t=>["lock","unlock","protect","encrypt","decrypt","password"].includes(t)) &&
      !query.some(t=>["forgot","forgotten","recover","lost","without","crack"].includes(t));
    if (passwordTask) preferred = query.some(t=>["unlock","remove","decrypt"].includes(t)) ? 62 : 61;
    const terms = suggestion || passwordTask || direct || (sized && preferred === 0) ? [] : preferred === undefined ? query : query.filter(q =>
      !["change", "turn", "convert", "save", "as", "file", "files", "export", "converter"].includes(q)
    );
    const rows=tools.map((tool, n) => {
      const [title, tags, more] = index[n];
      let score =
        cat === "Recent"
          ? 100 - history(cat).indexOf(n)
          : n === preferred
            ? 100
            : 0;
      const match =
        !unsupported &&
        (preferred === undefined || preferred === n) &&
        (!cat ||
          (cat === "Popular fixes"
            ? [19, 20, 21, 22, 23, 24].includes(n)
            : cat === "Favourites" || cat === "Recent"
              ? history(cat).includes(n)
              : cat === tool[2] || (cat === "Media" && n === 54))) &&
        terms.every((q) => {
          const v =
            limit && limit === q && n === 0
              ? 15
              : title.includes(q)
                ? 9
                : tags.includes(q)
                  ? 6
                  : more.includes(q)
                    ? 3
                    : [...title, ...tags, ...more].some((t) => t.startsWith(q))
                      ? 2
                      : [...title, ...tags].some((t) => close(q, t))
                        ? 1
                        : 0;
          score += v;
          return v > 0;
        });
      if (n===68 && query.includes("background") && query.includes("remove") && !query.includes("solid")) score+=5;
      const label = direct?.[0] === n ? direct[2] : tool[1];
      const description = suggestion?.[1]==="email-large-files" && n===2 ? "Bundle several files into a ZIP. For large attachments, start with the guide above." : direct?.[0] === n ? direct[3] : tools[n][3];
      let href = "/" + tools[n][0] + "/";
      if (n === 9)
        href = "/" + tools[n][0] + "/" + (preferred === 9 ? "?format=" + target : "");
      if (n === 0)
        href = limit
          ? "/compress-image-to-" + limit + "/"
          : "/compress-image/";
      if (n===66 && preferred===66) href += "?format="+target;
      if (direct?.[0] === n) href = "/" + direct[1] + "/";
      return {n,match,score,label,description,href};
    });
    const help=helpMatch(text) || (text.length<300 && helpMatch(clarify(text)));
    if(help) rows.forEach(row=>{ if(![31,32,33,34,3].includes(row.n)) row.match=false; });
    return {rows,suggestion,unsupported,source,target,help};
  };
}
export function search(input, tabs, tools, cards, history) {
  const matchTools=toolMatcher(tools);
  const categories=tabs[0].parentElement;
  const jobs=document.querySelector("#jobs");
  function filter(cat) {
    const {rows,suggestion,unsupported,source,target,help}=matchTools(input.value,cat,history);
    const guide=document.querySelector("#guideMatch");
    guide.replaceChildren();
    guide.hidden=!help && !suggestion?.[1];
    if(help?.choices) showQuestion(guide,help);
    else if(!guide.hidden){
      const a=document.createElement("a");
      a.href=help?.href||"/"+suggestion[1]+"/";
      a.textContent=help?"Step-by-step help · "+help.label+" →":"Guide · "+suggestion[2]+" →";
      guide.append(a);
    }
    let count=0;
    rows.forEach(({n,match,score,label,description,href})=>{
      const el=cards[n];
      el.hidden=!match;
      el.style.order=-score;
      const heading=el.querySelector("strong");
      if(heading.textContent!==label) heading.textContent=label;
      const detail=el.querySelector("small");
      if(detail.textContent!==description) detail.textContent=description;
      el.href=href;
      if(match) count++;
    });
    const searching = Boolean(input.value.trim());
    const finder = document.querySelector("#finder");
    if (searching !== finder.classList.contains("searching")) {
      finder.classList.toggle("searching",searching);
      // Keep results beside the question and retain access to category filters.
      if (searching) document.querySelector("#empty").after(categories);
      else jobs.after(categories);
    }
    document.querySelector("#matches").textContent = searching && count
      ? count + (count === 1 ? " matching tool" : " matching tools") : "";
    const empty = document.querySelector("#empty");
    const next=document.querySelector("#nextChoices");
    next.hidden=!searching || !!count || !guide.hidden;
    next.replaceChildren();
    if(!next.hidden){
      showQuestion(next,{
        question:unsupported?"That conversion isn’t available here. Try another format or choose a task.":"I couldn’t find an exact match. What would you like to do?",
        choices:[["Choose a computer problem","/help/"],["Explain an error or screenshot","/explain/"],["Check a possible scam","/scam-check/"],["Browse step-by-step guides","/guides/"]]
      });
    }
    empty.hidden = !!count || !!help || (searching && !unsupported);
    empty.textContent =
      unsupported
        ? "Big Yellow Button can’t convert " + source.toUpperCase() + " to " + target.toUpperCase() + " yet."
        : cat === "Favourites"
        ? "Tap the heart on a tool page to save it here."
        : cat === "Recent"
          ? "Open a tool to see it here."
          : "No matching tools. Try “photo”, “PDF” or “ZIP”.";
    document.querySelector(".quickTasks").hidden = !!cat || !!input.value.trim();
    document.querySelector(".playLink").hidden =
      !!(cat && cat !== "Creative") || !!input.value.trim();
  }
  tabs.forEach(
    (b, n) =>
      (b.onclick = () => {
        const wasSearching = !!input.value.trim();
        input.value = "";
        tabs.forEach((t) => t.setAttribute("aria-pressed", t === b));
        filter(n ? b.textContent.trim() : "");
        if (wasSearching) categories.scrollIntoView({block:"start"});
      }),
  );
  input.oninput = () => {
    tabs.forEach((t, n) => t.setAttribute("aria-pressed", !n));
    filter();
  };
  document.querySelector("#clearQuery").onclick = () => {
    input.value="";
    input.oninput();
    input.focus();
  };
  input.form.onsubmit = e => {
    e.preventDefault();
    if (!input.value.trim()) { input.focus(); return; }
    if(document.querySelector("#guideMatch a")){
      if(document.querySelector("#guideMatch .fixIntro")){ document.querySelector("#guideMatch a").focus(); return; }
      document.querySelector("#guideMatch a").click();
      return;
    }
    if(!document.querySelector("#nextChoices").hidden){
      document.querySelector("#nextChoices a").focus();
      return;
    }
    cards
        .filter((el) => !el.hidden)
        .sort((a, b) => a.style.order - b.style.order)[0]
        ?.click();
  };
}
