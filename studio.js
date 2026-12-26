const $ = (s) => document.querySelector(s);
const hex = (rgb) =>
  "#" +
  rgb
    .slice(0, 3)
    .map((v) => v.toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase();
function canvas(w, h) {
  const el = document.createElement("canvas");
  el.width = w;
  el.height = h;
  return el;
}
function copyButton(add, parent, label, value) {
  return add(parent, "button", label, async (e) => {
    const b = e.currentTarget;
    try {
      await navigator.clipboard.writeText(value);
      if (value) b.dispatchEvent(new Event("toolresult",{bubbles:true}));
      b.textContent = "Copied";
      setTimeout(() => (b.textContent = label), 1200);
    } catch {
      const field = add(parent, "textarea", "");
      field.value = value;
      field.select();
      field.onblur = () => field.remove();
    }
  });
}
async function decode(src, i, { check, add, say }) {
  const {
    MultiFormatReader,
    BarcodeFormat: F,
    DecodeHintType: H,
    BinaryBitmap,
    HybridBinarizer,
    RGBLuminanceSource,
  } = await import("/scanner.js");
  const reader = new MultiFormatReader();
  reader.setHints(
    new Map([
      [H.TRY_HARDER, true],
      [
        H.POSSIBLE_FORMATS,
        i === 48
          ? [F.QR_CODE]
          : [F.EAN_8, F.EAN_13, F.UPC_A, F.UPC_E, F.CODE_39, F.CODE_128, F.ITF],
      ],
    ]),
  );
  const { width: w, height: h } = src;
  let result;
  for (const turn of [false, true]) {
    const scale = Math.min(1, 2400 / Math.max(w, h)),
      a = Math.max(1, Math.round(w * scale)),
      b = Math.max(1, Math.round(h * scale));
    const view = canvas(turn ? b : a, turn ? a : b),
      ctx = view.getContext("2d");
    if (turn) {
      ctx.translate(b, 0);
      ctx.rotate(Math.PI / 2);
    }
    ctx.drawImage(src, 0, 0, a, b);
    const data = ctx.getImageData(0, 0, view.width, view.height).data;
    if (i === 48) {
      const { default: qr } = await import("/readqr.js");
      const value = qr(data, view.width, view.height);
      if (value) {
        result = {
          getText: () => value.data,
          getBarcodeFormat: () => F.QR_CODE,
        };
        break;
      }
    }
    const gray = new Uint8ClampedArray(a * b);
    for (let j = 0; j < gray.length; j++)
      gray[j] = (data[4 * j] + 2 * data[4 * j + 1] + data[4 * j + 2]) >> 2;
    try {
      result = reader.decodeWithState(
        new BinaryBitmap(
          new HybridBinarizer(
            new RGBLuminanceSource(gray, view.width, view.height),
          ),
        ),
      );
      break;
    } catch {}
  }
  check(
    result,
    "No readable code found. Crop closer, leave a white margin and try again.",
  );
  const out = add($("#result"), "textarea", "");
  out.value = result.getText();
  out.readOnly = true;
  out.ariaLabel = "Decoded value";
  copyButton(add, $("#result"), "Copy value", out.value);
  say(
    F[result.getBarcodeFormat()].replaceAll("_", " ") +
      " · Check the value before using it.",
  );
}
function colours(src, i, { add, say }) {
  const { width: w, height: h } = src,
    res = $("#result"),
    ctx = src.getContext("2d", { willReadFrequently: true });
  const readout = add(res, "div", "");
  readout.className = "swatches";
  src.className = "photoStage";
  res.append(src);
  if (i === 44) {
    const label = add(res, "label", "Colours "),
      count = add(label, "select", "");
    for (const n of [6, 4, 8, 12]) add(count, "option", n);
    const sample = canvas(
      Math.max(1, Math.round((220 * w) / Math.max(w, h))),
      Math.max(1, Math.round((220 * h) / Math.max(w, h))),
    );
    const s = sample.getContext("2d");
    s.drawImage(src, 0, 0, sample.width, sample.height);
    const data = s.getImageData(0, 0, sample.width, sample.height).data,
      bins = new Map();
    for (let j = 0; j < data.length; j += 4) {
      const key =
        (data[j] >> 4) * 256 + (data[j + 1] >> 4) * 16 + (data[j + 2] >> 4);
      const v = bins.get(key) || [0, 0, 0, 0];
      v[3]++;
      for (let c = 0; c < 3; c++) v[c] += data[j + c];
      bins.set(key, v);
    }
    const sorted = [...bins.values()]
      .sort((a, b) => b[3] - a[3])
      .map((a) => a.slice(0, 3).map((n) => Math.round(n / a[3])));
    const download = add(res, "a", "Save palette PNG");
    download.download = "palette.png";
    download.className = "download";
    function update() {
      const picks = [];
      for (const rgb of sorted) {
        if (!picks.some((p) => Math.hypot(...p.map((v, j) => v - rgb[j])) < 40))
          picks.push(rgb);
        if (picks.length === +count.value) break;
      }
      readout.replaceChildren();
      const strip = canvas(210 * picks.length, 240),
        g = strip.getContext("2d");
      g.fillStyle = "#fff";
      g.fillRect(0, 0, strip.width, 240);
      picks.forEach((rgb, j) => {
        const code = hex(rgb);
        const b = copyButton(add, readout, code, code);
        b.style.borderTop = "36px solid " + code;
        g.fillStyle = code;
        g.fillRect(210 * j, 0, 210, 180);
        g.fillStyle = "#111";
        g.font = "bold 24px monospace";
        g.fillText(code, 210 * j + 48, 220);
      });
      download.href = strip.toDataURL();
      say("Tap a colour to copy its HEX value.");
    }
    count.onchange = update;
    update();
    return;
  }
  let x = Math.floor(w / 2),
    y = Math.floor(h / 2);
  src.tabIndex = 0;
  src.ariaLabel = "Pick a colour with your pointer or arrow keys";
  const zoom = canvas(99, 99);
  zoom.className = "lens";
  function sample() {
    const rgb = [...ctx.getImageData(x, y, 1, 1).data].slice(0, 3),
      code = hex(rgb);
    readout.replaceChildren(zoom);
    const lens = zoom.getContext("2d");
    lens.fillStyle = "#eee";
    lens.fillRect(0, 0, 99, 99);
    lens.imageSmoothingEnabled = false;
    lens.drawImage(src, x - 5, y - 5, 11, 11, 0, 0, 99, 99);
    lens.strokeStyle = "black";
    lens.strokeRect(44, 44, 11, 11);
    lens.strokeStyle = "white";
    lens.strokeRect(45, 45, 9, 9);
    const b = copyButton(add, readout, code, code);
    b.style.borderLeft = "34px solid " + code;
    const css = "rgb(" + rgb.join(", ") + ")";
    copyButton(add, readout, css, css);
    say("Pixel " + x + ", " + y + " · Tap a value to copy");
  }
  src.onclick = (e) => {
    x = Math.min(w - 1, Math.floor((e.offsetX * w) / src.clientWidth));
    y = Math.min(h - 1, Math.floor((e.offsetY * h) / src.clientHeight));
    sample();
  };
  src.onkeydown = (e) => {
    if (!e.key.startsWith("Arrow")) return;
    e.preventDefault();
    x = Math.max(
      0,
      Math.min(w - 1, x + (e.key === "ArrowRight") - (e.key === "ArrowLeft")),
    );
    y = Math.max(
      0,
      Math.min(h - 1, y + (e.key === "ArrowDown") - (e.key === "ArrowUp")),
    );
    sample();
  };
  sample();
}
function edit(src, i, { add, say, encode }) {
  const crop = i === 45,
    res = $("#result"),
    w = src.width,
    h = src.height;
  const ctx = src.getContext("2d");
  ctx.resetTransform();
  const panel = add(res, "div", "");
  panel.className = "editPanel";
  const effect = add(panel, "select", "");
  effect.ariaLabel = "Effect";
  const redact=!crop && document.body.dataset.task==="redact";
  effect.hidden = crop || redact;
  if (!crop)
    for (const t of ["Pixelate", "Blur", "Solid cover"])
      add(effect, "option", t);
  if(redact) effect.value="Solid cover";
  const fields = ["Left", "Top", "Width", "Height"].map((key, j) => {
    const f = add(add(panel, "label", key), "input", "");
    f.type = "number";
    f.min = j < 2 ? 0 : 1;
    f.max = j % 2 ? h : w;
    f.value = [0, 0, w, h][j];
    f.onchange = show;
    return f;
  });
  const holder = add(res, "div", "");
  holder.className = "selection";
  src.className = "photoStage";
  holder.append(src);
  const outline = add(holder, "span", "");
  const row = add(res, "div", "");
  row.className = "tools";
  const apply = add(row, "button", "Apply effect", () => {
    const [x, y, a, b] = show();
    const patch = canvas(a, b),
      g = patch.getContext("2d");
    g.drawImage(src, x, y, a, b, 0, 0, a, b);
    if (effect.value === "Solid cover") {
      ctx.fillStyle = "#111";
      ctx.fillRect(x, y, a, b);
    } else {
      const reduced = canvas(Math.ceil(a / 16), Math.ceil(b / 16)),
        small = reduced.getContext("2d");
      small.drawImage(patch, 0, 0, reduced.width, reduced.height);
      ctx.save();
      ctx.beginPath();
      ctx.rect(x, y, a, b);
      ctx.clip();
      ctx.clearRect(x, y, a, b);
      ctx.imageSmoothingEnabled = effect.value === "Blur";
      if (ctx.imageSmoothingEnabled && "filter" in ctx) {
        ctx.filter = "blur(8px)";
        ctx.drawImage(patch, x, y, a, b);
        ctx.drawImage(patch, x, y, a, b);
      } else ctx.drawImage(reduced, x, y, a, b);
      ctx.restore();
    }
    outline.hidden = true;
    dirty = false;
    apply.disabled = true;
    if(redact) save.disabled=false;
    say("Effect applied. Mark another area or save the PNG.");
  });
  apply.hidden = crop;
  let dirty = false;
  const save = add(row, "button", crop ? "Save crop" : "Save PNG", async () => {
    if (!crop && dirty) return say("Apply your selection before saving.");
    const [x, y, a, b] = fields.map((f) => +f.value);
    const out = crop ? canvas(a, b) : src;
    if (crop) out.getContext("2d").drawImage(src, x, y, a, b, 0, 0, a, b);
    const link = document.createElement("a");
    try {
      link.href = URL.createObjectURL(await encode(out, "png"));
      link.download = crop ? "crop.png" : "edited.png";
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 30000);
    } catch {
      say("Could not export this selection. Try a smaller image.");
    }
  });
  if(redact) {save.disabled=true; apply.textContent="Cover selection";}
  function show() {
    const v = fields.map((f) => Math.floor(+f.value));
    const x = Math.max(0, Math.min(w - 1, v[0])),
      y = Math.max(0, Math.min(h - 1, v[1])),
      a = Math.max(1, Math.min(w - x, v[2])),
      b = Math.max(1, Math.min(h - y, v[3]));
    const values = [x, y, a, b];
    fields.forEach((f, j) => (f.value = values[j]));
    outline.hidden = false;
    Object.assign(outline.style, {
      left: (x / w) * 100 + "%",
      top: (y / h) * 100 + "%",
      width: (a / w) * 100 + "%",
      height: (b / h) * 100 + "%",
    });
    dirty = true;
    apply.disabled = false;
    return values;
  }
  let start;
  function point(e) {
    const r = src.getBoundingClientRect();
    return [
      Math.max(
        0,
        Math.min(w, Math.round(((e.clientX - r.left) * w) / r.width)),
      ),
      Math.max(
        0,
        Math.min(h, Math.round(((e.clientY - r.top) * h) / r.height)),
      ),
    ];
  }
  src.onpointerdown = (e) => {
    if (!e.isPrimary) return;
    start = point(e);
    src.setPointerCapture(e.pointerId);
  };
  src.onpointermove = (e) => {
    if (!start || !e.isPrimary) return;
    const [x, y] = point(e),
      [u, v] = start;
    fields.forEach(
      (f, j) =>
        (f.value = [
          Math.min(x, u),
          Math.min(y, v),
          Math.abs(x - u),
          Math.abs(y - v),
        ][j]),
    );
    show();
  };
  src.onlostpointercapture = () => (start = null);
  if (crop) show();
  else {
    outline.hidden = true;
    apply.disabled = true;
  }
  say("Drag across the image or enter a rectangle in pixels.");
}
export async function processImage(i, file, mode, api) {
  const src = await api.raster(
    file,
    0,
    0,
    i === 45 || i === 46 ? "png" : "jpeg",
  );
  if (i >= 48) return decode(src, i, api);
  if (i <= 44) return colours(src, i, api);
  edit(src, i, api);
}
export function interactive(i, c, { add, say, clear, save }) {
  const res = $("#result");
  if (i === 47) {
    const fields = add(c, "div", "");
    fields.className = "drafts";
    const [a, b] = ["Original", "Revision"].map((label) => {
      const area = add(fields, "textarea", "");
      area.placeholder = label;
      area.ariaLabel = label;
      area.maxLength = 50000;
      area.oninput = clear;
      return area;
    });
    const mode = add(c, "select", "");
    mode.ariaLabel = "Compare by";
    for (const m of ["Words", "Lines"]) add(mode, "option", m);
    mode.onchange = clear;
    add(c, "button", "Compare", async () => {
      clear();
      if (!a.value && !b.value) return say("Paste some text first.");
      const { diffWordsWithSpace, diffLines } = await import("/compare.js");
      const chunks = (mode.selectedIndex ? diffLines : diffWordsWithSpace)(
        a.value,
        b.value,
        { timeout: 700, maxEditLength: 3000 },
      );
      if (!chunks) return say("Try shorter sections or compare by line.");
      const out = add(res, "div", "");
      out.className = "changes";
      for (const part of chunks)
        add(
          out,
          part.added ? "ins" : part.removed ? "del" : "span",
          part.value,
        );
      say(
        a.value === b.value
          ? "The texts match."
          : "Removed text is crossed out. Added text is underlined.",
      );
    });
    return;
  }
  if (i === 50) {
    let ctx, source, buffer;
    const volume = add(add(c, "label", "Volume "), "input", "");
    volume.type = "range";
    volume.value = "35";
    for (const [label, pan] of [
      ["Left", -1],
      ["Both", 0],
      ["Right", 1],
    ]) {
      add(c, "button", label, async () => {
        try {
          ctx ??= new AudioContext();
          await ctx.resume();
          buffer ??= await ctx.decodeAudioData(
            await (await fetch("/knock.mp3")).arrayBuffer(),
          );
          source?.stop();
          source = ctx.createBufferSource();
          source.buffer = buffer;
          const balance = ctx.createStereoPanner(),
            gain = ctx.createGain();
          balance.pan.value = pan;
          gain.gain.value = Number(volume.value) / 100;
          source.connect(balance).connect(gain).connect(ctx.destination);
          source.start();
          say(label + " · " + (pan === 0 ? "both channels" : "one channel"));
        } catch {
          say(
            "Playback unavailable. Check your browser’s sound settings and try again.",
          );
        }
      });
    }
    return;
  }
  const track = add(c, "div", "");
  track.className = "fpsTrack";
  const ball = add(track, "span", "");
  const go = add(c, "button", "Run 5-second test", () => {
    go.disabled = true;
    let first,
      last,
      frames = 0,
      worst = 0;
    function step(now) {
      if (document.hidden || (last && now - last > 1000)) {
        say("Test interrupted. Keep this tab in view and try again.");
        go.disabled = false;
        return;
      }
      first ??= now;
      if (last) {
        frames++;
        worst = Math.max(worst, now - last);
      }
      last = now;
      const elapsed = now - first;
      ball.style.transform =
        "translateX(" +
        (1 - Math.cos(elapsed * 0.004)) * 0.5 * (track.clientWidth - 34) +
        "px)";
      if (frames % 10 === 0)
        say("Testing… " + Math.ceil((5000 - elapsed) / 1000) + "s");
      if (elapsed < 5000) return requestAnimationFrame(step);
      say(
        ((frames * 1000) / elapsed).toFixed(1) +
          " FPS · " +
          frames +
          " frames · longest gap " +
          Math.round(worst) +
          " ms",
      );
      go.disabled = false;
    }
    requestAnimationFrame(step);
  });
}
