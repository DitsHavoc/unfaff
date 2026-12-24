import { search } from "./search.js";
import { interactive, processImage } from "./studio.js";
import { simple, advanced } from "./features.js";
import { pdfAction } from "./documents.js";
const $ = (s) => document.querySelector(s),
  all = (s) => [...document.querySelectorAll(s)];
const tools = JSON.parse($("#data").textContent);
let i = +document.body.dataset.i,
  files = [],
  urls = [],
  busy = false;
const imageTools = [0, 4, 8, 9, 10, 11],
  pdfTools = [1, 6, 12, 13, 23, 24, 25, 26, 41, 42],
  multi = [1, 2, 14, 16];
const isHeic = (f) => /\.hei[cf]$/i.test(f.name);
const isPhoto = (f) =>
  /\.(png|jpe?g|webp|bmp|avif)$/i.test(f.name) ||
  /^image\/(png|jpeg|webp|bmp|avif)$/.test(f.type);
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
let creator = null,
  queued = [];
const memory = {};
function historyList(key) {
  try {
    return JSON.parse(localStorage.getItem("unfaff-" + key) || "[]");
  } catch {
    return memory[key] || [];
  }
}
function storeIds(key, ids) {
  memory[key] = ids;
  try {
    localStorage.setItem("unfaff-" + key, JSON.stringify(ids));
  } catch {}
}
function shared() {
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
    $("#pick").onclick = () => $("#file").click();
    $("#file").onchange = (e) => {
      receive([...e.target.files]);
      e.target.value = "";
    };
  }
}
shared();
window.ondragover = (e) => {
  e.preventDefault();
  if ($("#pick") || i >= 52) document.body.classList.add("drag");
};
window.ondragleave = (e) => {
  if (!e.relatedTarget) document.body.classList.remove("drag");
};
window.ondrop = (e) => {
  e.preventDefault();
  document.body.classList.remove("drag");
  if ($("#pick") || i >= 52) receive([...e.dataTransfer.files]);
};
window.onpopstate = () => location.reload();
if (i === -2) {
  $("#random").onclick = () =>
    (location.href = "/" + tools[52 + Math.floor(Math.random() * 8)][0] + "/");
} else if (i < 0) {
  const input = $("input[type=search]"),
    tabs = all("nav button");
  search(input, tabs, tools, all(".card"), historyList);
} else setup();
async function openTool(n, batch) {
  const link = "/" + tools[n][0] + "/";
  try {
    const res = await fetch(link);
    if (!res.ok) throw Error();
    const doc = new DOMParser().parseFromString(await res.text(), "text/html");
    history.pushState({}, "", link);
    document.title = doc.title;
    for (const selector of ["link[rel=canonical]", "meta[name=description]"])
      $(selector).replaceWith(doc.querySelector(selector));
    releaseSource();
    creator?.dispose();
    creator = null;
    files = [];
    queued = [];
    urls.forEach((u) => URL.revokeObjectURL(u));
    urls = [];
    document.body.dataset.limit = doc.body.dataset.limit;
    $("main").replaceWith(doc.querySelector("main"));
    i = n;
    document.body.dataset.i = n;
    shared();
    setup();
    receive(batch);
    scrollTo(0, 0);
  } catch {
    location.href = link;
  }
}
function receive(batch) {
  if (!batch.length || busy) return;
  if (i >= 52) {
    if (creator) creator.receive(batch);
    else queued = batch;
    return;
  }
  if (i === -1) {
    const panel = $("#suggest");
    panel.hidden = false;
    panel.replaceChildren();
    add(
      panel,
      "b",
      (batch.length === 1 ? batch[0].name : batch.length + " files") +
        " · " +
        size(batch.reduce((a, b) => a + b.size, 0)) +
        " — Choose a fix",
    );
    let choices = [];
    if (batch.every(isPhoto))
      choices =
        batch.length === 1
          ? [
              ...imageTools,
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
          : [14, 53, 55];
    if (batch.length === 1 && batch[0].type.startsWith("video/"))
      choices = [54];
    if (batch.every(isPdf))
      choices =
        batch.length === 1 ? [23, 24, 25, 26, 41, 42, 6, 12, 13, 1] : [1];
    if (batch.length === 1 && isHeic(batch[0])) choices = [39];
    if (batch.length === 1 && isZip(batch[0])) choices = [15];
    for (const n of [...choices, 2, 16])
      add(panel, "button", tools[n][1], () => openTool(n, batch));
    add(panel, "button", "Clear", () => {
      panel.replaceChildren();
      panel.hidden = true;
    });
    panel.scrollIntoView({ block: "nearest" });
    return;
  }
  clear();
  const valid =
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
    if (!multi.includes(i)) files = [];
    renderList();
    if (files.length) {
      $("#controls").hidden = true;
      add($("#result"), "button", "Keep previous selection", renderList);
    }
    say(message);
  }
  if (!batch.every(valid))
    return reject(
      "That file type doesn’t fit this tool. " + $("#hint").textContent,
    );
  if (!multi.includes(i) && batch.length > 1)
    return reject("Choose just one file for this tool.");
  const next = multi.includes(i) ? files.concat(batch) : batch;
  if (next.reduce((a, b) => a + b.size, 0) > 100000000 || next.length > 200)
    return reject("Try a smaller batch, up to 100 MB and 200 files.");
  files = next;
  renderList();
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
  $("#pick").lastChild.textContent = file ? " Change image" : " Choose file";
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
    if (!changeRoute || i !== 0) return;
    const path = selected?.pathname || "/" + tools[0][0] + "/";
    if (location.pathname === path) return;
    const title = selected?.dataset.title || tools[0][1];
    const desc = selected?.dataset.desc || tools[0][3];
    history.replaceState(history.state, "", path);
    document.title = title + " | Unfaff";
    $("header h1").textContent = title;
    $("header p").textContent = desc;
    $("link[rel=canonical]").href = path;
    $("meta[name=description]").content = desc + " " + tools[0][4];
  }
  for (const el of choices) el.onclick = event => {
    if (el.tagName === "A" && (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)) return;
    event.preventDefault();
    if (+field.value !== +el.dataset.value) clear();
    field.value = el.dataset.value;
    sync(true);
  };
  field.addEventListener("input", () => sync(true));
  sync(false);
}
function renderList() {
  clear();
  const list = $("#list");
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
}
function say(s) {
  $("#status").textContent = s;
}
function clear() {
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
  if (/^image\/(png|jpeg|webp)$/.test(blob.type)) {
    const next = add($("#result"), "div", "");
    next.className = "continueTools";
    add(next, "b", "Use this image in");
    for (const n of [0, 4, 52, 57, 58, 59, 45].filter((n) => n !== i))
      add(next, "button", tools[n][1], () =>
        openTool(n, [new File([blob], name, { type: blob.type })]),
      );
  }
}
function setup() {
  if (i >= 52) {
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
    const ext = pdfTools.includes(i)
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
    if ([41, 42].includes(i))
      c.innerHTML =
        '<label>Pages <input id="val" placeholder="All or 1, 3-5"></label><label>Long edge <select id="mode"><option>1600 px</option><option>900 px</option><option>2400 px</option></select></label>';
    if (i === 25)
      c.innerHTML =
        '<label>Quality <select id="mode"><option>Balanced</option><option>Smaller file</option><option>High detail</option></select></label>';
    c.oninput = clear;
    add(
      c,
      "button",
      {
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
    return;
  }
  const many = multi.includes(i),
    photo = imageTools.includes(i) || i === 14,
    pdf = pdfTools.includes(i);
  $("#file").multiple = many;
  $("#file").accept = photo
    ? ".jpg,.jpeg,.png,.webp,.bmp,.avif"
    : pdf
      ? ".pdf"
      : i === 15
        ? ".zip"
        : "";
  $("#hint").textContent =
    "Or drop " +
    (many ? "files" : "one file") +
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
        "Maximum MB",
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
  if (i === 0 || i === 4) quickSizes();
  if (i === 9) {
    const format = new URLSearchParams(location.search).get("format");
    $("#mode").selectedIndex = Math.max(0, ["jpg", "png", "webp"].indexOf(format));
  }
  c.hidden = true;
  c.oninput = clear;
  add(
    c,
    "button",
    {
      0: "Crush image",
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
}
async function run() {
  if (busy) return;
  busy = true;
  clear();
  say("Working…");
  $("#work").inert = true;
  document.body.classList.add("busy");
  const val = $("#val")?.value.trim(),
    mode = $("#mode")?.selectedIndex || 0;
  try {
    if (i >= 20)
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
async function raster(file, w, mode, format) {
  const img = await createImageBitmap(file);
  try {
    const canvas = document.createElement("canvas");
    const width = w || img.width,
      height = Math.max(1, Math.round((img.height * width) / img.width));
    const turn = i === 8 ? mode + 1 : 0;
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
    if (i === 10) ctx.scale(mode ? 1 : -1, mode ? -1 : 1);
    if (i === 11) ctx.filter = "grayscale(1)";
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
async function picture(val, mode) {
  if (i === 4)
    check(
      Number.isInteger(+val) && +val > 0 && +val <= 16384,
      "Choose a whole width from 1 to 16,384 pixels.",
    );
  const format =
    i === 0 ? "jpeg" : i === 9 ? ["jpeg", "png", "webp"][mode] : "png";
  let canvas = await raster(files[0], i === 4 ? +val : 0, mode, format);
  let blob = await encode(canvas, format);
  if (i === 0) {
    check(
      +val >= 0.01 && +val <= 100,
      "Choose a target between 0.01 and 100 MB.",
    );
    const limit = Math.round(+val * 1e6);
    if (files[0].size <= limit) {
      say("Already within your limit. You can use the original file unchanged.");
      preview(files[0]);
      save(files[0], files[0].name);
      return;
    }
    for (let k = 0; blob.size > limit && k < 14; k++) {
      if (k > 3)
        canvas = await raster(
          files[0],
          Math.max(1, Math.floor(canvas.width * 0.75)),
          mode,
          format,
        );
      blob = await encode(canvas, format, [0.84, 0.72, 0.6, 0.48][k] || 0.58);
    }
    check(
      blob.size <= limit,
      "Couldn’t reach that size. Try a larger limit or use Resize Image.",
    );
  }
  say(
    size(files[0].size) +
      " → " +
      size(blob.size) +
      " · " +
      canvas.width +
      " × " +
      canvas.height +
      " px",
  );
  save(blob, "unfaff." + (format === "jpeg" ? "jpg" : format));
  preview(blob);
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
  if (i === 1) check(files.length > 1, "Add another PDF to merge.");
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
    if (i === 13) {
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
  save(
    new Blob([await dest.save()], { type: "application/pdf" }),
    "unfaff.pdf",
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
      "unfaff.zip",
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
          say("Copied!");
        } catch {
          output.select();
          say("Use your device’s Copy command.");
        }
      });
    }
  }
}
