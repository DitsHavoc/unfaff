import {wardrobeArt} from "./wardrobe-art.js";
import {toolReading,topics} from "./guide-topics.js";
import {collections} from "./everyday.js";
import {helpPages} from "./help-pages.js";
import {packageExtension} from "./extension/build.js";
import {extraPages,guidesV1,offlineIds} from "./launch.js";
import { convertRdn } from "./upscale-model.js";
import { targets } from "./targets.js";
import { publish } from "./discovery.js";
import { build } from "esbuild";
import { additions, guides, release3, playground } from "./catalogue.js";
import { execFileSync } from "node:child_process";
import { createHash, randomBytes } from "node:crypto";
import fs from "node:fs";
import { art, logo } from "./art.js";
const tools = [
  [
    "compress-image",
    "Make a photo smaller",
    "Images",
    "Make photos small enough to email or upload to a form.",
    "Choose up to 50 images. Each image gets the same limit. Batches download as a ZIP. Files that already fit stay unchanged. Otherwise we reduce JPEG quality first, then dimensions if needed. Transparent areas turn white.",
  ],
  [
    "merge-pdf",
    "Combine PDF files",
    "PDFs",
    "Combine PDF files or rearrange pages in one file.",
    "Choose one or more PDFs. Use Arrange pages to drag thumbnails or move them with the arrows. Changing the file list resets the page order.",
  ],
  [
    "zip-files",
    "Zip Files",
    "Files",
    "Pack your files into one ZIP archive.",
    "Choose files together or add more in batches. Photos and video may already be compressed.",
  ],
  [
    "keyboard-test",
    "Keyboard Tester",
    "Computer",
    "See which keys your browser can detect.",
    "Click the test area, then press a few keys. Some system shortcuts never reach this page. Avoid typing passwords.",
  ],
  [
    "resize-image",
    "Resize Image",
    "Images",
    "Choose how wide your photo should be. We’ll keep its shape.",
    "Choose up to 50 images and enter a width in pixels. Batches download as a ZIP. The height adjusts automatically to avoid stretching.",
  ],
  [
    "change-case",
    "Change capital letters",
    "Text",
    "Change capital letters without retyping.",
    "Paste your text and choose a case. Check names and abbreviations before copying.",
  ],
  [
    "extract-pdf",
    "Keep selected PDF pages",
    "PDFs",
    "Save selected pages as a new PDF.",
    "Enter page numbers or ranges in the order you want them, such as 3, 1-2.",
  ],
  [
    "screen-test",
    "Screen Tester",
    "Computer",
    "Check your screen for stuck pixels.",
    "Start the test and tap to change colour. Check the same spot against each background. Press Escape or Finish to return.",
  ],
  [
    "rotate-image",
    "Rotate Image",
    "Images",
    "Turn a sideways photo the right way up.",
    "Choose a clockwise angle. Check the new orientation in the preview before saving.",
  ],
  [
    "convert-image",
    "Change image format",
    "Images",
    "Switch between JPG, PNG and WebP.",
    "Use PNG for transparency or JPG for photos. JPG uses a white background.",
  ],
  [
    "flip-image",
    "Mirror Image",
    "Images",
    "Flip a picture horizontally or vertically.",
    "Flip left to right to correct mirrored text in a selfie.",
  ],
  [
    "greyscale-image",
    "Black & White",
    "Images",
    "Turn a colour picture into a greyscale PNG.",
    "Check the contrast in the preview. Your original stays in colour.",
  ],
  [
    "remove-pdf-pages",
    "Remove pages from a PDF",
    "PDFs",
    "Delete unwanted pages from a PDF.",
    "Type the pages to discard, such as 2, 4-6. Keep at least one page.",
  ],
  [
    "rotate-pdf",
    "Rotate PDF",
    "PDFs",
    "Turn sideways pages in a document.",
    "Enter a page range or leave it blank to rotate the entire document clockwise.",
  ],
  [
    "images-to-pdf",
    "Photos to PDF",
    "PDFs",
    "Fit photos onto individual A4 pages.",
    "Arrange the files in order. Each page adapts to portrait or landscape.",
  ],
  [
    "unzip-files",
    "Unzip Files",
    "Files",
    "Open a ZIP and save individual files.",
    "Choose an unencrypted ZIP under 100 MB. Only open files you trust.",
  ],
  [
    "rename-files",
    "Rename several files",
    "Files",
    "Number your files with a shared name.",
    "Set a short name and arrange your files. Download a ZIP with the new names and original extensions.",
  ],
  [
    "clean-text",
    "Tidy Text",
    "Text",
    "Remove extra spaces or duplicate lines.",
    "Paste a messy list. Choose whether to clean spacing, sort lines or remove repeated entries.",
  ],
  [
    "word-count",
    "Word Counter",
    "Text",
    "Count words, characters and reading time.",
    "Paste or type to see live totals. Reading time assumes 200 words per minute.",
  ],
  [
    "screenshot",
    "Take a Screenshot",
    "Computer",
    "Take a screenshot on a laptop, desktop or phone.",
    "Choose your device and the area to capture. Try the highlighted keys together.",
  ],
];
tools.push(...additions, ...release3, ...playground,
  ["word-to-pdf","Word to PDF","PDFs","Turn a DOCX into a PDF with selectable text.","For simple Word documents with text, pictures and tables. Layout, fonts and page breaks may change. Headers, footers, text boxes and tracked changes are not fully supported. For older DOC files, save a DOCX in Word first."],
  ["protect-pdf","Password Protect PDF","PDFs","Require a password to open a copy of your PDF.","Use a unique password and keep it somewhere safe. Big Yellow Button cannot recover it. Test the new copy before sharing and send the password separately."],
  ["unlock-pdf","Unlock PDF","PDFs","Enter the current opening password to save an unlocked copy.","Use this only for documents you have permission to unlock. You need the existing password. The downloaded copy can be opened by anyone."],
  ["pdf-to-excel","PDF to Excel","PDFs","Extract selectable PDF text into an XLSX workbook.","Best for simple tables with aligned columns. Each page gets a sheet. Check the preview and totals before use. Scanned images need text recognition first."],
  ["compress-video","Video Compressor","Media","Shrink a video to MP4 and choose whether to keep its sound.","Choose a quality level. The video keeps its proportions and won’t be enlarged. Some clips are already efficiently compressed. Check the size before replacing your original."],
  ["gif-to-mp4","GIF to MP4","Media","Turn an animated GIF into a silent video.","Select how many times the animation plays. MP4 has no transparency. For best results, start with a GIF that has a solid background."],
  ["convert-audio","Audio Converter","Media","Convert audio or extract sound from a video.","Choose MP3 or M4A for smaller files, or WAV or FLAC for lossless encoding. Converting a compressed recording cannot restore missing quality."],
  ["trim-audio","Audio Trimmer","Media","Keep the part of a recording you want.","Preview your selection or type start and end times in seconds. Leave the end blank to keep the rest of the recording. Export a separate copy."],
  ["ai-background-remover","AI Background Remover","Images","Cut out a person or object and save a transparent PNG.","The first cutout loads about 16 MB of software and model data. Your photo stays here in your browser. Check fine edges and hair before saving."],
  ["upscale-image","AI Image Upscaler","Images","Enlarge a photo 2×, 3× or 4× and compare the detail before saving.","AI estimates fine detail and can change faces or lettering. Use smooth scaling for a quick result or pixel art for hard edges. AI supports outputs up to 8 MP. All modes save PNG files on your device."],
  ["passport-photo","Passport Photo Maker","Images","Check a UK digital photo or make a pair of 35 × 45 mm prints.","Use a recent, unedited original. File checks cannot confirm identity, pose, lighting or acceptance. For digital applications leave the photo uncropped."],
  ["remove-image-metadata","Remove hidden photo details","Images","Strip GPS location, camera data and hidden tags from a photo.","Save a new image from the visible pixels. The original stays intact. PNG keeps transparency. JPEG uses a white background and can lose some detail. Check for visible addresses or other clues before sharing."],
  ["scan-document","Document Scanner","PDFs","Photograph paperwork, straighten the pages and save one PDF.","Place each sheet on a darker surface. Check the four corners and preview the result before saving. Clean reduces shadows. Use Original for photos and stamps. Scans are images without searchable text."],
);
const spreadsheetTools = [
  ["remove-duplicate-rows","Remove duplicate rows","Keep the first match in a column or across the whole row.","Empty keys are ignored. Check the count before saving."],
  ["highlight-duplicates","Highlight duplicates","Mark every matching row in an Excel or CSV file.","Choose a column or match whole rows. All occurrences are highlighted in yellow."],
  ["combine-columns","Combine columns","Join two columns with a space, comma or your own separator.","A new column holds the result. The originals stay alongside it."],
  ["split-column","Split a column","Split names or separate a list into columns.","For names, split at the first space and check multi-part names. The original column stays in place."],
  ["remove-blank-rows","Remove blank rows","Delete empty rows without losing zeroes or partially filled rows.","Rows containing just spaces also count as blank."],
  ["standardise-dates","Standardise dates","Turn mixed dates into consistent Excel dates.","Choose day or month first for ambiguous dates. Four-digit years only. Unrecognised dates are left unchanged."],
  ["clean-spaces","Clean extra spaces","Trim cell edges and tidy repeated spaces.","Choose one column or all text cells. Numbers are left alone."],
  ["csv-to-excel","CSV to Excel","Open a CSV in Excel with leading zeroes intact.","CSV fields are stored as text to protect codes, long IDs and dates. Choose a delimiter if needed."],
  ["compare-spreadsheets","Compare spreadsheets","Find differences between two sheets, cell by cell.","The report compares the same cell addresses, including headings. Line up rows first."],
  ["percentage-change","Percentage change","Calculate the increase or decrease between two columns.","The new column uses (new − old) divided by old. Blank, invalid or zero starting amounts leave an empty result."],
];
for(const [slug,title,desc,tip] of spreadsheetTools)
  tools.push([slug,title,"Spreadsheets",desc,tip+" Saves a new XLSX with values from the selected sheet only. Formatting, formulas, macros and other sheets are not copied."]);
const limits = ["50KB", "100KB", "200KB", "500KB", "1MB", "2MB", "5MB"];
const limitMB = v => parseInt(v) / (v.endsWith("KB") ? 1000 : 1);
const sizeAdvice={
  "50KB":"For a small headshot, crop unused background first. Check the face at full size after compression.",
  "100KB":"If a form also asks for exact pixel dimensions, resize the picture first. Check the final width and height before submitting.",
  "200KB":"For a photographed document, check small print and dates at full size. Crop the desk or background before trying a lower limit.",
  "500KB":"If an application form needs a JPG, check the saved file type as well as its size. A smaller original may keep its original format.",
  "1MB":"If a form rejects a photo shown as 1 MB, the displayed size may be rounded. Try a custom limit of 0.95 MB and check the saved copy.",
  "2MB":"For an online form with several photos, check whether the limit is for each picture or the whole submission.",
  "5MB":"For a set of large photos, check their combined size before attaching them. A ZIP of already compressed photos may still exceed an email limit."
};
const limitHint=v=>`The limit is ${(limitMB(v)*1e6).toLocaleString("en-GB")} bytes per photo. ${sizeAdvice[v]}`;
const presets = limits.map((v) => [
  "compress-image-to-" + v.toLowerCase(),
  "Compress image to " + v,
  "Images",
  "Fit an image within " + v + " for an upload limit.",
  tools[0][4],
]);
const specific = targets.map(([i,slug,title,desc,tip]) =>
  [slug,title,tools[i][2],desc,tip]);
const routes = tools.concat(presets,specific);
const taskLinks = (entries,heading) => entries.length
  ? `<section class="shortcuts"><h2>${heading}</h2><div>${entries.map(([slug,name]) =>
      `<a href="/${slug}/">${name}</a>`).join("")}</div></section>` : "";
const next = {
  72:[14,24,25,40],40:[72,14,6,1],
  68:[27,4,9,71],69:[4,0,68,71],70:[4,0,9,71],71:[46,0,4,68],27:[68,9,4,45],
  64:[54,66,65,67],65:[54,53,64,56],66:[67,64,31,50],67:[66,31,50,64],54:[65,64,53,66],
  60:[23,61,1,26],61:[62,26,1,25],62:[61,24,23,63],63:[23,40,6,41],
  0:[4,9,45,58],1:[6,12,13,25],4:[69,45,58,9],6:[1,12,13,41],9:[0,4,28,29],
  12:[1,6,13,25],14:[72,25,13,26],23:[60,63,40,24],24:[26,1,25,12],25:[6,1,14,41],
  26:[24,25,1,6],28:[9,0,4,29],29:[9,0,4,28],30:[48,49,58,57],39:[0,4,14,9],
  41:[42,14,6,1],42:[41,0,14,6],45:[4,0,46,58],48:[30,49,40,43],
  52:[58,55,56,59],53:[54,56,58,52],54:[53,56,52,58],58:[45,0,59,55],
};
fs.mkdirSync("dist", { recursive: true });
const copy = (a, b) => fs.copyFileSync(a, "dist/" + b);
copy("google08e1dcd834180192.html", "google08e1dcd834180192.html");
copy("googlebed7b610e13dfe2d.html", "googlebed7b610e13dfe2d.html");
for (const f of ["fredoka", "nunito"])
  copy(
    "node_modules/@fontsource-variable/" +
      f +
      "/files/" +
      f +
      "-latin-wght-normal.woff2",
    f + ".woff2",
  );
copy("node_modules/fflate/esm/browser.js", "zip.js");
copy("node_modules/pdf-lib/dist/pdf-lib.min.js", "pdf.js");
for (const f of ["app.js", "assist.js", "style.css", "arrange.js"]) copy(f, f);
copy("targets.js","targets.js");
copy("media.js","media.js");
for (const f of ["photos.js","ai-worker.js","upscale-worker.js","upscale.js"]) copy(f,f);
for (const f of ["ort.wasm.min.mjs","ort-wasm-simd-threaded.mjs","ort-wasm-simd-threaded.wasm"])
  copy("node_modules/onnxruntime-web/dist/"+f,f);
for(const scale of [2,3,4]) fs.writeFileSync("dist/rdn-"+scale+"x.onnx",convertRdn(scale));
const modelUrl = "https://github.com/danielgatis/rembg/releases/download/v0.0.0/u2netp.onnx";
const model = process.env.UNFAFF_MODEL ? fs.readFileSync(process.env.UNFAFF_MODEL)
  : execFileSync("curl",["-fsSL","--retry","2","--max-time","60",modelUrl],{maxBuffer:6000000});
if (createHash("sha256").update(model).digest("hex") !== "309c8469258dda742793dce0ebea8e6dd393174f89934733ecc8b14c76f4ddd8")
  throw Error("Unexpected U2NetP model");
fs.writeFileSync("dist/u2netp.onnx",model);
copy("media-worker.js","media-worker.js");
copy("node_modules/@ffmpeg/core/dist/esm/ffmpeg-core.js","ffmpeg-core.js");
const ffmpeg = fs.readFileSync("node_modules/@ffmpeg/core/dist/esm/ffmpeg-core.wasm");
for (let i=0;i<4;i++) fs.writeFileSync("dist/encoder-"+i+".bin",
  ffmpeg.subarray(Math.floor(ffmpeg.length*i/4),Math.floor(ffmpeg.length*(i+1)/4)));
fs.writeFileSync("dist/icon.svg", logo);
const icon = (name) =>
  fs.readFileSync("node_modules/lucide-static/icons/" + name + ".svg", "utf8");
for (const [path, name] of Object.entries({
  "pdfjs-dist/legacy/build/pdf.min.mjs": "reader.mjs",
  "pdfjs-dist/legacy/build/pdf.worker.min.mjs": "pdf.worker.mjs",
  "qrcode-generator/dist/qrcode.mjs": "qr.mjs",
  "heic-to/dist/heic-to.min.js": "heic.mjs",
  "tesseract.js/dist/tesseract.min.js": "ocr.js",
  "tesseract.js/dist/worker.min.js": "worker.min.js",
  "tesseract.js-core/tesseract-core-lstm.wasm.js":
    "tesseract-core-lstm.wasm.js",
  "@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz":
    "eng.traineddata.gz",
}))
  copy("node_modules/" + path, name);
for (const file of ["features.js", "documents.js", "pdf-editor.js", "office.js", "pdf-worker.js"]) copy(file, file);
for (const file of ["qpdf.js","qpdf.mjs","qpdf.wasm","browser.js"])
  copy("node_modules/@jspawn/qpdf-wasm/"+file,file);
for (const file of ["pdfmake.min.js","vfs_fonts.js"])
  copy("node_modules/pdfmake/build/"+file,file);
fs.cpSync("node_modules/pdfjs-dist/standard_fonts", "dist/fonts", {
  recursive: true,
});
fs.cpSync("node_modules/pdfjs-dist/cmaps", "dist/cmaps", { recursive: true });
fs.cpSync("node_modules/pdfjs-dist/wasm", "dist/wasm", { recursive: true });
fs.writeFileSync("dist/sample.bin", randomBytes(4 * 1024 * 1024));
copy("tables.js","tables.js");
copy("table-worker.js","table-worker.js");
copy("node_modules/exceljs/dist/exceljs.min.js","exceljs.min.js");
copy("node_modules/papaparse/papaparse.min.js","papaparse.min.js");
const troubleshooting=helpPages(icon,tools);
const extras=[...extraPages(tools),...troubleshooting];
for(const name of ["help-search.js","everyday.js","walk.js","family.js","help.js","checks.js","desk.js","scam.js","message-reader.js","explain.js"]) copy(name,name);
const standardLinks='<a href="/help/">Troubleshooting</a><a href="/guides/">Guides</a><a href="/offline/">Install &amp; extension</a><a href="/contact/">Feedback &amp; bugs</a>';
const share='<button type="button" data-share>Share link</button>';
copy("site-start.js","site-start.js");
// Public hosted checkout links only. An empty list disables the entire offer.
const tips = JSON.parse(process.env.BISCUIT_LINKS || fs.readFileSync("biscuit-links.json","utf8"));
if (!Array.isArray(tips)) throw Error("Expected a list of biscuit links");
if (tips.length) {
  const stripe = [3,4].includes(tips.length) && new Set(tips).size===tips.length &&
    tips.every(url=>typeof url==="string" && /^https:\/\/buy\.stripe\.com\/[a-zA-Z0-9]+$/.test(url));
  const coffee = tips.length===1 && typeof tips[0]==="string" &&
    /^https:\/\/(www\.)?buymeacoffee\.com\/[a-zA-Z0-9_-]+\/?$/.test(tips[0]);
  if (!stripe && !coffee) throw Error("Check the public biscuit checkout links");
  fs.appendFileSync("dist/style.css","\n"+fs.readFileSync("biscuits.css","utf8"));
}
copy("return.js","return.js");
copy("show-me.js","show-me.js");
if (tips.length) {
  fs.appendFileSync("dist/return.js","\n"+fs.readFileSync("biscuits.js","utf8"));
}
const base = "https://bigyellowbutton.com";
const publisher = "pub-6365085416864117";
fs.writeFileSync("dist/ads.txt", "google.com, "+publisher+", DIRECT, f08c47fec0942fa0\n");
copy("placement.js","placement.js");
const banner = `<section class="sponsor" data-placement="after-content" aria-label="Advertisement" hidden><small>Advertisement</small><ins data-ad-client="ca-${publisher}" data-ad-slot="3055481976"></ins></section><script type="module" src="/placement.js"></script>`;
fs.writeFileSync(
  "dist/sitemap.xml",
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    ["", "creative/", "about/", "privacy/", ...extras.map(([slug])=>slug+"/"), ...routes.map((r) => r[0] + "/")]
      .map((path) => "<url><loc>" + base + "/" + path + "</loc></url>")
      .join("") +
    "</urlset>",
);
fs.writeFileSync(
  "dist/robots.txt",
  "User-agent: *\nAllow: /\nSitemap: " + base + "/sitemap.xml",
);
for (const f of ["search.js", "studio.js", "smart.js", "quick.js", "photo-compare.js", "workflows.js", "scan.js", "scan-worker.js"]) copy(f, f);
fs.writeFileSync(
  "dist/knock.mp3",
  Buffer.from(fs.readFileSync("knock.b64", "utf8"), "base64"),
);
for (const [name, contents] of Object.entries({
  readqr: "export {default} from 'jsqr'",
  compare: "export {diffWordsWithSpace,diffLines} from 'diff'",
  scanner:
    "export {MultiFormatReader,BarcodeFormat,DecodeHintType,BinaryBitmap,HybridBinarizer,RGBLuminanceSource} from '@zxing/library'",
}))
  await build({
    stdin: { contents, resolveDir: process.cwd() },
    bundle: true,
    format: "esm",
    minify: true,
    outfile: "dist/" + name + ".js",
  });
for (const f of ["playground.js", "creative.css", "scenes.js"]) copy(f, f);
for (const f of ["anton", "bangers"])
  copy(
    "node_modules/@fontsource/" + f + "/files/" + f + "-latin-400-normal.woff2",
    f + ".woff2",
  );
await build({
  entryPoints: ["gif-worker.js"],
  bundle: true,
  minify: true,
  outfile: "dist/gif-worker.js",
});
const cards = tools.map(
  ([url, title, cat, desc], i) =>
    `<a href="/${url}/" class="card c${i % 8}" data-cat="${cat}" data-i="${i}"><span class="arrow">${icon("arrow-up-right")}</span>${art(i)}<strong>${title}</strong><small>${desc}</small></a>`,
);
const picker = `<input id="file" hidden type="file" multiple><button id="pick">${icon("folder-open")} Choose files</button>`;
const styleButton = `<button hidden id="style-me" type="button" aria-haspopup="dialog">${icon("palette")} Style me</button>`;
const randomButton = `<button id="random">${icon("dices")}Surprise me</button>`;
const commonTasks = [
  ["compress-image","image-down","Make a photo smaller","#ffdf68"],
  ["merge-pdf","files","Combine PDFs","#ffb9a8"],
  ["convert-image","repeat","Change image format","#bce6ff"],
  ["ai-background-remover","scissors","Remove a background","#d6c5ff"],
  ["compress-photos-for-email","mail","Shrink photos for email","#aff0cc"],
  ["webcam-test","camera","Test my webcam","#ffcfdf"]
];
const finder = (fileArea) => `<section id="finder" aria-labelledby="find-title">
  <div id="askArea"><h2 id="find-title">Describe your problem</h2>
  <form role="search" id="tool-search">
    ${icon("search")}<input type="search" aria-label="Search tools and help" placeholder="My printer won’t print" autocomplete="off">
    <button type="submit" aria-label="Find help">Find</button>
  </form>
  <button id="clearQuery" type="button">Clear search</button><div id="matches" role="status"></div><div id="guideMatch" hidden></div>
  <div id="nextChoices" hidden></div></div>
  ${fileArea}
  <div id="helpStarts">
  <div class="deskLinks"><a href="/help/" class="fixEntry">${icon("life-buoy")}<span><b>Help! Something’s wrong</b>Describe a problem or get step-by-step help</span>${icon("arrow-right")}</a>
  <a href="/check/" class="fixEntry">${icon("monitor-check")}<span><b>Check my device</b>Test sound, camera, internet and more</span>${icon("arrow-right")}</a>
  <a href="/explain/" class="fixEntry explainLink">${icon("message-circle-question")}<span><b>Explain this to me</b>Understand an error, warning or setting</span>${icon("arrow-right")}</a>
  <a href="/scam-check/" class="fixEntry scamLink">${icon("shield-question")}<span><b>Is this a scam?</b>Check a screenshot, message or link</span>${icon("arrow-right")}</a></div>
  <a href="/family/" class="familyEntry">${icon("heart-handshake")}<span>Help my family</span> <span>Send a step-by-step guide →</span></a>
  </div>
  <div id="popular">${commonTasks.map(([slug,symbol,label,colour])=>
    `<a href="/${slug}/"><span style="background:${colour}">${icon(symbol)}</span>${label}</a>`).join("")}</div>
</section>`;
const helpPanel = `<details class="coach">
  <summary><img src="/icon.svg" alt="" width="32" height="32"><span>Help me through it</span></summary>
  <div class="lesson"><span class="stepArt" aria-hidden="true">${icon("folder-open")}${icon("sliders-horizontal")}${icon("download")}${icon("lightbulb")}</span><small class="stepLabel"></small><h2 aria-live="polite"></h2><p></p><div class="stepActions"></div></div>
</details>`;
const intro = `<div class="homeIntro">
  <h1>Small computer problems. <span>One big yellow button.</span></h1>
  <p>Free help with photos, PDFs and everyday computer problems.</p>
</div>`;
const homePicker = `<div id="chooseArea"><section id="hero">
  <input id="file" hidden type="file" multiple>
  <div class="pressArea"><button id="pick" type="button" aria-label="Choose files or drop them here to see your options" aria-describedby="local-files">
    <span class="cap">
      ${wardrobeArt(fs.readFileSync("button-face.svg", "utf8"))}
      <span class="words">
        <span class="choose">Choose files</span><span class="release">Let go!</span>
        <span class="hint">or drop them here to see your options</span>
      </span>
    </span>
  </button></div>
</section>
<div class="button-tools" id="local-files"><span>${icon("lock-keyhole")} Files stay on your device</span><span>${icon("check")} No sign-up</span></div>
<div id="style-note" role="status"></div>`;
const home = `${intro}${finder(homePicker+helpPanel+'</div><div id="suggest" hidden></div>')}<div class="browseHeading"><h2>Explore all ${tools.length} tools</h2>${randomButton}</div><details id="jobs"><summary>Quick fixes for email, job applications and more</summary><div class="jobGrid"></div></details><nav>${["All tools", "Images", "PDFs", "Files", "Text", "Computer", "Popular fixes", "Creative", "Media", "Spreadsheets", "Favourites", "Recent"].map((t, i) => `<button aria-pressed="${!i}">${icon(["layout-grid", "image", "file-text", "folder", "type", "monitor", "star", "palette", "film", "table", "heart", "history"][i])}${t}</button>`).join("")}</nav><a class="playLink" href="/creative/"><span>${icon("sparkles")} Creative Playground</span> <b>Try 8 creative tools →</b></a><div class="launchLinks"><a href="/guides/">Step-by-step guides →</a><a href="/offline/">Install &amp; extension ↓</a></div><div id="grid">${cards.join("")}</div><p id="empty" role="status" hidden>No matching tools. Try “photo”, “PDF” or “ZIP”.</p>`;
for (let route = -1; route < routes.length; route++) {
  const task = targets[route-tools.length-presets.length];
  const i = task ? task[0] : route >= tools.length ? 0 : route;
  const preset = limits[route - tools.length];
  const options = i === 0 || i === 4
    ? `<div class="limits" role="group" aria-label="Quick sizes">
        <b>${i === 0 ? "Maximum file size" : "Image width"}</b>
        ${i === 0
          ? presets.map(([path, title, , desc], n) =>
              `<a href="/${path}/" data-value="${limitMB(limits[n])}" data-title="${title}" data-desc="${desc}" data-advice="${limitHint(limits[n])}">${limits[n]}</a>`
            ).join("")
          : [480, 800, 1000, 1080, 1280, 1920].map(width =>
              `<button type="button" data-value="${width}">${width} px</button>`
            ).join("")}
      </div>`
    : "";

  const guide = guides[i]
    ? '<section class="guide">' +
      Object.entries(guides[i])
        .map(
          ([label, steps], n) =>
            "<details " +
            (n ? "" : "open") +
            "><summary>" +
            label +
            "</summary><ol>" +
            steps.map((t) => "<li>" + t + "</li>").join("") +
            "</ol></details>",
        )
        .join("") +
      "</section>"
    : "";

  const [url, title, cat, desc, help] = routes[route] || [
    "",
    "Free online tools",
    "",
    "Drop a file to find free tools for images, PDFs, ZIPs and more. Files stay on your device.",
  ];
  const reading=guidesV1.filter(row=>row[3].includes(i)).map(([slug,name])=>[slug,name]);
  reading.push(...(toolReading[url]||[]));
  if(i>=73) next[i]=[73,74,75,76,77,78,79,80,81,82].filter(j=>j!==i).sort((a,b)=>Math.abs(i-a)-Math.abs(i-b)).slice(0,4);
  const related = (next[i] || tools.map((_,j)=>j)
    .filter(j=>i!==j && tools[j][2]===cat).slice(0,4)).map(j=>cards[j]);
  const siblings = specific.filter((r,n) => targets[n][0] === i && url !== r[0]);
  if (task) siblings.push(tools[i]);
  const page = task?.[5].startsWith("flow:")
    ? `<div class="returnBar"><a class="back" href="/">← All tools</a>${share}</div><article class="c${i%8}"><header>${art(i)}<div><h1>${title}</h1><p>${desc}</p></div></header>${helpPanel}<section id="work"><div id="drop">${picker}<p id="hint">Drop up to 50 files · 100 MB total · Processed on this device</p></div><div id="suggest" hidden></div></section><aside><b>How it works</b><br>${help}</aside></article>${taskLinks(reading,"Helpful guides")}${taskLinks(siblings,"Similar tasks")}<h2>Try next</h2><div id="grid">${related.join("")}</div>`
    : i < 0
      ? home.replace('<div id="grid">', '<details class="quickTasks"><summary>Quick tasks · File limits, photo sizes and conversions</summary>' +
          taskLinks([presets[0],...specific],"Start with the settings you need") + '</details><div id="grid">')
      : `<div class="returnBar"><a class="back" href="/">← All tools</a>${share}</div><article class="c${i % 8}"><header>${art(i)}<div><h1>${title}</h1><p>${desc}</p></div></header>${helpPanel}<section id="work">${cat === "Creative" ? '<div id="play"></div>' : ["Text", "Computer"].includes(cat) ? "" : `<div id="drop">${picker}<p id="hint"></p><small class="localNote">Your files stay on this device</small></div><div id="list"></div>`}${guide}${options}<div id="controls"></div><div role="status" id="status"></div><div id="result"></div></section><aside><b>How it works</b><br>${help}${i===0?`<p id="sizeAdvice"${preset?"":" hidden"}>${preset?limitHint(preset):""}</p>`:""} ${cat === "PDFs" && i !== 14 && i !== 60 && i !== 62 && i !== 72 ? "Use unlocked PDFs. Save a copy of any signed documents or interactive forms first, as edits may affect them." : ""}</aside></article>${taskLinks(reading,"Helpful guides")}${taskLinks(siblings,"Similar tasks")}<h2>Try next</h2><div id="grid">${related.join("")}</div>`;
  const dir = "dist/" + url;
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(
    dir + "/index.html",
    `<!doctype html><html lang="en-GB"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">${i<0 ? '<meta name="google-adsense-account" content="ca-'+publisher+'">' : ""}<title>${title} | Big Yellow Button</title><meta name="description" content="${desc} ${help || ""}"><link rel="icon" href="/icon.svg"><link rel="stylesheet" href="/style.css"><link rel="stylesheet" href="/creative.css"><link rel="canonical" href="${base}/${url ? url + "/" : ""}"><body data-i="${i}" data-limit="${preset ? limitMB(preset) : task && i===0 ? task[5] : 2}" data-task="${task?.[5] || ""}"><main><div class="bar"><a class="brand" href="/">${logo}<span>Big Yellow <span>Button</span></span></a>${i<0 ? styleButton : randomButton}</div>${page}${i<0 || guide ? banner : ''}<footer>${standardLinks} Big Yellow Button &nbsp; · &nbsp; v3.1.0 <a href="/about/">About</a><a href="/privacy/">Privacy</a><a href="/licences.txt">Credits</a><button id="privacy">File privacy</button></footer><dialog><h2>Your files stay with you</h2><p>Big Yellow Button processes files and text in this tab. We don’t upload them. We don’t use visitor analytics. The homepage and five guides can show a Google ad. <a href="/privacy/#advertising">Advertising and cookie choices</a>. Render hosts the site and can receive standard request data such as your IP address and page URL. Recent tools and favourites use local storage on this device. We also remember image size and format choices. Find My IP contacts ipify.org only on request.</p><form method="dialog"><button>Got it</button></form></dialog></main><script id="data" type="application/json">${JSON.stringify(tools)}</script><script type="module" src="/return.js"></script><script type="module" src="/app.js"></script></body></html>`,
  );
}
fs.writeFileSync(
  "dist/licences.txt",
  [
    "@jspawn/qpdf-wasm",
    "pdfmake",
    "fflate",
    "gifenc",
    "@fontsource/nunito",
    "@fontsource/anton",
    "@fontsource/bangers",
    "diff",
    "@zxing/library",
    "jsqr",
    "pdf-lib",
    "pdfjs-dist",
    "heic-to",
    "tesseract.js",
    "tesseract.js-core",
    "lucide-static",
    "@fontsource-variable/fredoka",
    "@fontsource-variable/nunito",
  ]
    .map(
      (name) =>
        name +
        "\n" +
        fs.readFileSync(
          "node_modules/" +
            name +
            "/LICENSE" +
            (["pdf-lib", "tesseract.js", "gifenc"].includes(name) ? ".md" : ""),
          "utf8",
        ),
    )
    .join("\n\n"),
);

const mit = fs
  .readFileSync("node_modules/fflate/LICENSE", "utf8")
  .split("Permission is hereby")[1];
fs.appendFileSync(
  "dist/licences.txt",
  "\n\nHEIC decoder source · https://github.com/hoppergee/heic-to (1.6.7)\n\nQR Code Generator for JavaScript · Copyright (c) 2009 Kazuhiko Arase\n@tesseract.js-data/eng · Balearica and contributors\nMIT License\nPermission is hereby" +
    mit,
);
fs.appendFileSync("dist/licences.txt", `

UpscalerJS · @upscalerjs/esrgan-slim 1.0.0 · RDN 2×, 3× and 4× converted to ONNX
https://github.com/thekevinscott/upscaler
${fs.readFileSync("node_modules/@upscalerjs/esrgan-slim/LICENSE","utf8")}
U-2-Net · Qin et al. · Apache-2.0 · https://github.com/xuebinqin/U-2-Net
U2NetP ONNX via rembg · ${modelUrl}
ONNX Runtime Web · Copyright (c) Microsoft Corporation · https://github.com/microsoft/onnxruntime
MIT License
Permission is hereby${mit}`);
fs.appendFileSync("dist/licences.txt", "\n\nFFmpeg.wasm · @ffmpeg/core 0.12.10 · GPL-2.0-or-later\nBuild sources and linked library versions: https://github.com/ffmpegwasm/ffmpeg.wasm/tree/v0.12.10\nFFmpeg sources: https://ffmpeg.org/download.html\n"+fs.readFileSync("COPYING-FFmpeg","utf8"));
for(const name of ["exceljs","papaparse"])
  fs.appendFileSync("dist/licences.txt","\n"+name+"\n"+fs.readFileSync("node_modules/"+name+"/LICENSE","utf8"));
const landing = fs.readFileSync("dist/index.html", "utf8");
fs.writeFileSync("dist/index.html",landing.replace("<body", '<link rel="stylesheet" href="/button.css"><script defer src="/button-eyes.js"></script><script defer src="/button-style.js"></script><body'));
const creative =
  landing
    .slice(0, landing.indexOf('<div class="homeIntro">'))
    .replace("Free online tools |", "Creative Playground |")
    .replace('href="' + base + '/"', 'href="' + base + '/creative/"')
    .replace(
      "Drop a file to find free tools for images, PDFs, ZIPs and more.",
      "Make a meme, animated GIF, collage or social post with eight free creative tools.",
    )
    .replace('data-i="-1"', 'data-i="-2"')
    .replace(styleButton,randomButton) +
  `<a href="/" class="back">← All tools</a><section class="playBanner"><div><h1>Creative Playground</h1><p>Make a meme, animate a message or give a screenshot a little polish. Try the samples or bring your own.</p></div>${art(53)}</section><div id="grid">${cards.slice(52,60).join("")}</div>` +
  landing.slice(landing.indexOf("<footer>"));
fs.mkdirSync("dist/creative", { recursive: true });
fs.writeFileSync("dist/creative/index.html", creative);


const info = [
  ["about","About Big Yellow Button","","How Big Yellow Button works, what happens to your files and how to check a result before sharing it.","",-1,true],
  ["privacy","Privacy and local processing","","What Big Yellow Button stores in your browser, when it connects to other services and how to clear your local preferences.","",-1,true]
];
const articles = [
  `<p>Big Yellow Button is a collection of free browser tools for everyday jobs. If an upload form rejects a photo or you need to send several pages as one file, start with the file you already have.</p>
  <h2>Why Big Yellow Button exists</h2><p>A form asks for 500 KB. Your phone gives you a 4 MB photo. You should be able to make it fit without creating an account or sending a copy to a stranger. That’s the idea behind Big Yellow Button.</p>
  <h2>What stays private</h2><p>The file tools work in your browser. You choose what to download and the original stays where it was. Some tools need extra software on first use. The <a href="/privacy/">privacy page</a> explains network requests and advertising. You can also <a href="/offline/">save 12 tools offline</a>.</p>
  <h2>Choose a starting point</h2>
  <p>Drop files on the <a href="/">homepage</a> for suggestions based on their format and size. If a form says “500 KB maximum”, try <a href="/compress-image-to-500kb/">the 500 KB preset</a>. Changing the limit keeps the original in place.</p>
  <p>For a batch, use <a href="/photos-to-a4-pdf/">photos to A4 PDF</a> to put scans in order or <a href="/compress-photos-for-email/">email photos</a> to split a size budget across several pictures.</p>
  <h2>Check your copy</h2><p>Open the download before you send it. Look for small text, the order of pages and any private details. Keep the original. Converting a document can change its layout, and compressing a photo can reduce detail.</p>
  <h2>If a tool stops</h2><p>Large files can use more memory than a phone has available. Close other tabs or try fewer files. Reloading clears the current selection. For a <a href="/redact-screenshot/">screenshot</a>, check every corner before you share it.</p>`,
  `<h2>Files and text</h2><p>Big Yellow Button processes your files and text in the browser. They are not sent to Big Yellow Button for conversion. The site does not keep a library of your work. Downloads stay wherever you save them. Close the tab to end the session.</p>
  <h2>Preferences on this device</h2><p>When you follow an old bookmark, this browser can carry your favourites, recent tool numbers, image options and button settings to bigyellowbutton.com using a temporary link fragment. It is removed on arrival and does not contain your files. Your button design and the number of completed tasks (up to 50) are saved in this browser to unlock styles. Clearing site data resets the design and unlocks. Recent tools and favourites use browser local storage. These lists contain tool numbers, not filenames or contents. On a shared device, clear site data for this site in your browser settings to remove both lists. This also clears saved image settings and any offline tools. It leaves your downloads alone.</p><p>The photo compression, resizing and format tools remember your last size or format in this browser. Use Reset settings in the tool to restore the default. Offline mode saves public pages, fonts and code on request. Feedback links open GitHub, where posted reports are public.</p>
  ${tips.length ? '<h2>Optional tips</h2><p>After a result, this browser can remember when to show a tip invitation again or that you dismissed it. Choosing a tip opens '+(tips.length>=3?'Stripe':'Buy Me a Coffee')+' in another tab. Payment details are handled there. We do not send your files or tool results to the payment provider.</p>' : ''}
  <h2>Network requests</h2><p>Render hosts the pages, fonts, conversion software and background removal model. Requests can include your IP address, browser information and the page URL. A page address can reveal the tool you used. Find My IP contacts <a href="https://www.ipify.org/">ipify</a> when you request your public address.</p>
  <h2>Permissions and tracking</h2><p>Some device tools need access to your microphone, camera or screen. Choose what to share and revoke access in your browser’s site settings. Big Yellow Button does not use visitor analytics.</p>
  <h2 id="advertising">Advertising and cookies</h2>
  <p>The homepage and five help guides can show one Google AdSense banner below the content. When you approach the banner, Google receives network information such as your IP address, browser and page address to check privacy settings and provide advertising. Big Yellow Button does not send your selected files to Google.</p>
  <p>Google and its partners may use cookies or similar identifiers for ad delivery, personalisation, measurement and fraud prevention, depending on your choices and location. Where European consent rules apply, you can decline and still use every tool. To revisit your choice, scroll to the bottom of the <a href="/">homepage</a> and use “Privacy and cookie settings” when available.</p>
  <p>Read <a href="https://policies.google.com/technologies/partner-sites">how Google uses data on partner sites</a> or manage personalised ads at <a href="https://myadcenter.google.com/">My Ad Centre</a>.</p>
  <h2>Before sharing</h2><p>Photos may contain location tags. A file that already meets a size limit can be returned unchanged. Use <a href="/remove-image-metadata/">Remove hidden photo details</a> for a fresh copy and check any clues visible in the picture itself.</p>`
];
for(const [path,title,description,content] of extras){
  info.push([path,title,"",description,"",-1,true]);
  articles.push(content);
}
info.forEach(([path,title],n)=>{
  fs.mkdirSync("dist/"+path,{recursive:true});
  fs.writeFileSync("dist/"+path+"/index.html",`<!doctype html><html lang="en-GB"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><link rel="icon" href="/icon.svg"><link rel="stylesheet" href="/style.css"><body><main class="infoPage"><div class="bar"><a class="brand" href="/">${logo}<span>Big Yellow <span>Button</span></span></a></div><div class="returnBar"><a class="back" href="/">← All tools</a>${path==="family"?"":share}</div><h1>${title}</h1>${articles[n]}<footer>${standardLinks}<a href="/about/">About</a><a href="/privacy/">Privacy</a><a href="/licences.txt">Credits</a></footer></main><script type="module" src="/return.js"></script></body></html>`);
});
// Keep public feedback links stable even if the project moves.
for(const [route,suffix] of Object.entries({
  issues:"",bug:"/new?title=Bug%20report%20-%20",suggestion:"/new?title=Suggestion%20-%20"
})){
  const target="https://github.com/DitsHavoc/unfaff/issues"+suffix;
  const dir="dist/contact/"+route;
  fs.mkdirSync(dir,{recursive:true});
  fs.writeFileSync(dir+"/index.html",`<!doctype html><html lang="en-GB"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><meta name="referrer" content="no-referrer">
<title>Big Yellow Button feedback</title><meta http-equiv="refresh" content="0;url=${target}"></head>
<body><a href="${target}">Continue to GitHub Issues</a></body></html>`);
}
const biscuitFooter = tips.length ? `<details id="biscuits-support">
  <summary>🍪 Buy Button a Biscuit</summary>
  <div class="tip-options">
    <p>Choose a one-off tip to help keep every tool free.</p>
    <div class="biscuit-actions">${tips.map((url,i)=>{
      const amount = tips.length>=3 ? ["£1","£3","£5","Choose your own amount"][i] : "Leave a tip ↗";
      return `<a href="${url}" target="_blank" rel="noopener noreferrer nofollow" aria-label="${i===3 ? "Choose your own amount from £1 to £100 for a one-off tip via Stripe" : tips.length>=3 ? "Tip "+amount+" once via Stripe" : "Open Buy Me a Coffee"} in a new tab">${amount}</a>`;
    }).join("")}</div>
    <small>${tips.length===4 ? "Enter £1–£100 on Stripe. " : ""}${tips.length>=3 ? "Pay by card in a new tab. No Stripe account needed. SprueMate may appear on your statement." : "Buy Me a Coffee opens in a new tab."}</small>
  </div>
</details>` : "";
publish(base,[
  ...info,
  ["","Free online tools for images, PDFs and everyday tasks","","Compress photos, merge PDFs, convert files or fix a printer problem. Try 83 free browser tools and plain English guides. No sign-up needed.","",-1,true],
  ["creative","Creative Playground","Creative","Create memes, GIFs, collages and social images with eight free tools. Start with a sample or use your own picture.","",-2,true],
  ...routes.map((row,n)=>[...row,targets[n-tools.length-presets.length]?.[0] ?? (n>=tools.length?0:n),n>=tools.length])
], biscuitFooter);

copy("button-eyes.js", "button-eyes.js");
copy("button-style.js", "button-style.js");
copy("button-preview.css", "button.css");
// Old preview bookmarks still open the public homepage or its wardrobe.
fs.mkdirSync("dist/button-preview", { recursive: true });
fs.writeFileSync("dist/button-preview/index.html", `<!doctype html><html lang="en-GB"><head>
<meta charset="utf-8"><title>Big Yellow Button</title><meta name="robots" content="noindex">
<link rel="canonical" href="${base}/"><script>location.replace("/"+location.hash)</script>
<meta http-equiv="refresh" content="0;url=/"></head><body><a href="/">Big Yellow Button</a></body></html>`);

const offlinePaths=[
  ...Object.values(topics).flatMap(group=>Object.values(group).map(([path])=>"/guides/"+path+"/")),
  ...collections.map(([slug])=>"/"+slug+"/"),"/guides/",
  "/site-start.js","/show-me.js","/help.js","/walk.js","/family.js","/help-search.js","/everyday.js","/checks.js","/desk.js","/scam.js","/message-reader.js","/explain.js","/ocr.js","/worker.min.js","/tesseract-core-lstm.wasm.js","/eng.traineddata.gz","/knock.mp3",...troubleshooting.map(([slug])=>"/"+slug+"/"),
  "/offline/", ...offlineIds.map(id=>"/"+tools[id][0]+"/"), ...presets.map(row=>"/"+row[0]+"/"),
  ...("style.css creative.css fredoka.woff2 nunito.woff2 icon.svg site.webmanifest app-192.png app-512.png "+
    "app.js assist.js return.js tables.js scan.js workflows.js smart.js quick.js photo-compare.js photos.js media.js arrange.js search.js targets.js studio.js features.js documents.js zip.js compare.js").split(" ").map(f=>"/"+f)
];
const version=createHash("sha256");
for(const path of offlinePaths) version.update(path).update(fs.readFileSync("dist"+path+(path.endsWith("/")?"index.html":"")));
fs.writeFileSync("dist/offline-worker.js",`const CACHE="bigyellowbutton-kit-${version.digest("hex").slice(0,16)}",PATHS=${JSON.stringify(offlinePaths)};\n`+fs.readFileSync("offline-worker.js","utf8"));

packageExtension(tools,base);
