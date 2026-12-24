import { script } from "./features.js";
const $ = (s) => document.querySelector(s);
export async function loadReader(file) {
  const pdf = await import("/reader.mjs");
  pdf.GlobalWorkerOptions.workerSrc = "/pdf.worker.mjs";
  const task = pdf.getDocument({
    data: await file.arrayBuffer(),
    isEvalSupported: false,
    standardFontDataUrl: "/fonts/",
    cMapUrl: "/cmaps/",
    cMapPacked: true,
    wasmUrl: "/wasm/",
  });
  return task.promise;
}
export async function render(page, max) {
  const v = page.getViewport({ scale: 1 });
  const viewport = page.getViewport({
    scale: max / Math.max(v.width, v.height),
  });
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(viewport.width));
  canvas.height = Math.max(1, Math.round(viewport.height));
  await page.render({ canvasContext: canvas.getContext("2d"), viewport })
    .promise;
  return { canvas, w: v.width, h: v.height };
}
async function word(doc, { save, say, check }) {
  const { zipSync, strToU8 } = await import("/zip.js");
  const esc = (s) =>
    s
      .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;");
  const parts = [];
  let empty = 0;
  for (let n = 1; n <= doc.numPages; n++) {
    say("Reading page " + n + " of " + doc.numPages);
    const page = await doc.getPage(n),
      { items } = await page.getTextContent();
    let text = "";
    for (const t of items)
      if (t.str !== undefined) text += t.str + (t.hasEOL ? "\n" : "");
    if (!text.trim()) empty++;
    if (n > 1) parts.push('<w:p><w:r><w:br w:type="page"/></w:r></w:p>');
    for (const line of text.trim().split("\n"))
      parts.push(
        '<w:p><w:r><w:t xml:space="preserve">' +
          esc(line) +
          "</w:t></w:r></w:p>",
      );
    page.cleanup();
  }
  check(
    empty !== doc.numPages,
    "No selectable text. Take a screenshot of the page and use Extract Text for scans.",
  );
  const type =
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
  const zip = zipSync({
    "[Content_Types].xml": strToU8(
      '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="' +
        type +
        '.main+xml"/></Types>',
    ),
    "_rels/.rels": strToU8(
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>',
    ),
    "word/document.xml": strToU8(
      '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>' +
        parts.join("") +
        "<w:sectPr/></w:body></w:document>",
    ),
  });
  save(new Blob([zip], { type }), "converted.docx");
  say(
    "Editable text only. " +
      (empty ? empty + " page(s) had no text. " : "") +
      "Check reading order before sharing.",
  );
}
async function compress(doc, file, mode, { save, say, check, encode }) {
  check(
    doc.numPages <= 50,
    "Split this document into batches of up to 50 pages first.",
  );
  const dest = await PDFLib.PDFDocument.create();
  for (let n = 1; n <= doc.numPages; n++) {
    say("Compressing page " + n + " of " + doc.numPages);
    const page = await doc.getPage(n);
    const { canvas, w, h } = await render(page, [1500, 950, 2100][mode]);
    const jpg = await encode(canvas, "jpeg", [0.7, 0.52, 0.84][mode]);
    const image = await dest.embedJpg(await jpg.arrayBuffer());
    dest.addPage([w, h]).drawImage(image, { x: 0, y: 0, width: w, height: h });
    page.cleanup();
  }
  const out = await dest.save();
  check(
    out.length < file.size,
    "The original is smaller. Try Smaller file or keep your original.",
  );
  save(new Blob([out], { type: "application/pdf" }), "compressed.pdf");
  say(
    "Saved " +
      Math.round((1 - out.length / file.size) * 100) +
      "% · flattened copy",
  );
}
async function editor(doc, file, sign, { save, say, add, encode }) {
  const res = $("#result");
  const ui = add(res, "div", "");
  ui.className = "edit";
  const top = add(ui, "div", "");
  top.className = "tools";
  const prev = add(top, "button", "←", () => show(n - 1));
  prev.ariaLabel = "Previous page";
  const number = add(top, "b", "");
  const next = add(top, "button", "→", () => show(n + 1));
  next.ariaLabel = "Next page";
  const select = add(top, "select", "");
  select.ariaLabel = "Mark type";
  for (const t of sign ? ["Pen"] : ["Text", "Pen", "Highlight"])
    add(select, "option", t);
  const colour = add(top, "input", "");
  colour.type = "color";
  colour.value = "#153071";
  colour.ariaLabel = "Ink colour";
  const undo = add(top, "button", "Undo", () => {
    history.pop();
    paint();
    invalidate();
  });
  const text = add(ui, "input", "");
  text.placeholder = "Type here, then tap the page";
  text.ariaLabel = "Text to place";
  text.maxLength = 180;
  select.onchange = () => {
    text.hidden = select.value !== "Text";
    colour.hidden = select.value === "Highlight";
  };
  select.onchange();
  const stage = add(ui, "div", "");
  stage.className = "stage";
  const layer = add(stage, "canvas", "");
  add(ui, "button", sign ? "Save signed PDF" : "Save edited PDF", async () => {
    invalidate();
    if (!marks.size || ![...marks.values()].some((arr) => arr.length))
      return say("Add a mark to the page before saving.");
    ui.inert = true;
    try {
      const dest = await PDFLib.PDFDocument.load(await file.arrayBuffer());
      for (const [index, actions] of marks) {
        if (!actions.length) continue;
        const page = dest.getPage(index - 1),
          { x, y, width: w, height: h } = page.getCropBox();
        const deg = ((page.getRotation().angle % 360) + 360) % 360;
        const overlay = document.createElement("canvas");
        overlay.width = actions[0].width;
        overlay.height = actions[0].height;
        for (const a of actions) draw(overlay, a);
        const image = await dest.embedPng(
          await (await encode(overlay, "png")).arrayBuffer(),
        );
        page.drawImage(image, {
          x: x + ([90, 180].includes(deg) ? w : 0),
          y: y + ([180, 270].includes(deg) ? h : 0),
          width: deg % 180 ? h : w,
          height: deg % 180 ? w : h,
          rotate: PDFLib.degrees(deg),
        });
      }
      save(
        new Blob([await dest.save()], { type: "application/pdf" }),
        sign ? "signed.pdf" : "edited.pdf",
      );
      say("Ready. Check your copy before sharing.");
    } catch {
      say("Unable to save this document. Try an unlocked PDF.");
    } finally {
      ui.inert = false;
    }
  });
  let n = 1,
    history = [],
    active = null;
  const marks = new Map();
  function invalidate() {
    res.querySelector(".download")?.remove();
  }
  function draw(target, a) {
    const ctx = target.getContext("2d");
    ctx.save();
    ctx.fillStyle = ctx.strokeStyle = a.colour;
    if (a.type === "Text") {
      ctx.font = "32px sans-serif";
      ctx.fillText(a.text, ...a.points[0]);
    } else {
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.lineWidth = 4;
      if (a.type === "Highlight") {
        ctx.globalAlpha = 0.4;
        ctx.strokeStyle = "#ffde00";
        ctx.lineWidth = 36;
      }
      ctx.beginPath();
      ctx.moveTo(...a.points[0]);
      for (const pt of a.points) ctx.lineTo(...pt);
      ctx.stroke();
    }
    ctx.restore();
  }
  function paint() {
    layer.getContext("2d").clearRect(0, 0, layer.width, layer.height);
    for (const a of history) draw(layer, a);
    undo.disabled = !history.length;
  }
  async function show(index) {
    ui.inert = true;
    ui.style.visibility = "hidden";
    try {
      const page = await doc.getPage(index);
      const { canvas } = await render(page, 1600);
      page.cleanup();
      n = index;
      number.textContent = n + " / " + doc.numPages;
      prev.disabled = n === 1;
      next.disabled = n === doc.numPages;
      stage.replaceChildren(canvas, layer);
      layer.width = canvas.width;
      layer.height = canvas.height;
      if (!marks.has(n)) marks.set(n, []);
      history = marks.get(n);
      paint();
      say(
        sign
          ? "Draw on the page to sign."
          : "Choose a tool and tap or drag on the page.",
      );
    } catch {
      say("This page could not be displayed.");
    } finally {
      ui.inert = false;
      ui.style.visibility = "visible";
    }
  }
  const point = (e) => {
    const r = layer.getBoundingClientRect();
    return [
      ((e.clientX - r.left) * layer.width) / r.width,
      ((e.clientY - r.top) * layer.height) / r.height,
    ];
  };
  layer.onpointerdown = (e) => {
    if (!e.isPrimary) return;
    if (select.value === "Text" && !text.value.trim()) {
      say("Enter the text before tapping the page.");
      text.focus();
      return;
    }
    invalidate();
    layer.setPointerCapture(e.pointerId);
    active = {
      type: select.value,
      colour: colour.value,
      text: text.value,
      points: [point(e)],
      width: layer.width,
      height: layer.height,
    };
    history.push(active);
    paint();
  };
  layer.onpointermove = (e) => {
    if (active && e.isPrimary && active.type !== "Text") {
      active.points.push(point(e));
      paint();
    }
  };
  layer.onlostpointercapture = () => (active = null);
  layer.onpointercancel = () => (active = null);
  await show(1);
}
let previous;
export async function pdfAction(i, file, mode, api) {
  await previous?.destroy();
  previous = null;
  const doc = await loadReader(file);
  let keep = false;
  try {
    if (i === 41 || i === 42) return await exportPages(doc, i, api, mode);
    if (i === 23) return await word(doc, api);
    if (!window.PDFLib) await script("/pdf.js");
    if (i === 25) return await compress(doc, file, mode, api);
    await editor(doc, file, i === 26, api);
    previous = doc;
    keep = true;
  } finally {
    if (!keep) await doc.destroy();
  }
}
async function exportPages(
  doc,
  i,
  { check, say, save, preview, range, val, encode },
  mode,
) {
  const pages = val && !/^all$/i.test(val)
    ? range(val, doc.numPages)
    : doc.getPageIndices?.() ||
      Array.from({ length: doc.numPages }, (_, i) => i);
  check(pages.length <= 50, "Choose up to 50 pages per export.");
  const ext = i === 41 ? "png" : "jpg",
    entries = Object.create(null);
  let total = 0;
  for (const [j, index] of pages.entries()) {
    say("Rendering " + (j + 1) + " of " + pages.length + "…");
    const page = await doc.getPage(index + 1);
    const { canvas } = await render(page, [1600, 900, 2400][mode]);
    const blob = await encode(canvas, i === 41 ? "png" : "jpeg");
    const name = "page-" + String(index + 1).padStart(3, "0") + "." + ext;
    page.cleanup();
    if (pages.length === 1) {
      save(blob, name);
      preview(blob);
      say(canvas.width + " × " + canvas.height + " pixels");
      return;
    }
    total += blob.size;
    check(
      total <= 100000000,
      "Export exceeds 100 MB. Pick fewer pages or a smaller size.",
    );
    entries[name] = new Uint8Array(await blob.arrayBuffer());
    canvas.width = 0;
  }
  const { zipSync } = await import("/zip.js");
  save(
    new Blob([zipSync(entries, { level: 0 })], { type: "application/zip" }),
    "pages-" + ext + ".zip",
  );
  say(pages.length + " images in one ZIP");
}
