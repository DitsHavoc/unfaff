import { sheet, scene, sampleScreen } from "./scenes.js";
const $ = (s) => document.querySelector(s);
const clamp = (x, low = 0, high = 1) => Math.max(low, Math.min(high, x));

const dims = (img) => [
  img.videoWidth || img.width,
  img.videoHeight || img.height,
];
const sizes = {
  "Full HD": [1920, 1080],
  "Instagram square": [1080, 1080],
  "Portrait post": [1080, 1350],
  "Story / TikTok": [1080, 1920],
  "YouTube thumbnail": [1280, 720],
  "Landscape post": [1200, 630],
  Custom: [1080, 1080],
};
const faces = ["Anton", "Bangers", "Fred", "Nun", "Georgia", "monospace"];
function fit(g, img, x, y, w, h, mode = "Fill", fx = 0.5, fy = 0.5) {
  const [a, b] = dims(img);
  if (!a || !b) return;
  const scale = (mode === "Fill" ? Math.max : Math.min)(w / a, h / b);
  g.save();
  g.beginPath();
  g.rect(x, y, w, h);
  g.clip();
  g.drawImage(
    img,
    x + (w - a * scale) * fx,
    y + (h - b * scale) * fy,
    a * scale,
    b * scale,
  );
  g.restore();
}
function words(g, s, text, x, y, fontSize, maxWidth, stroke = 0) {
  g.font = fontSize + "px " + s.font + ", sans-serif";
  g.textBaseline = "middle";
  g.textAlign = "center";
  const width = Math.min(maxWidth, g.measureText(text).width);
  x = clamp(x, width / 2 + stroke, g.canvas.width - width / 2 - stroke);
  y = clamp(y, fontSize * 0.6, g.canvas.height - fontSize * 0.6);
  g.fillStyle = s.ink;
  g.lineJoin = "round";
  if (stroke) {
    g.strokeStyle = "#171522";
    g.lineWidth = stroke;
    g.strokeText(text, x, y, maxWidth);
  }
  g.fillText(text, x, y, maxWidth);
  return [x, y];
}
function layout(s) {
  const n = s.images.length;
  const cols =
    s.layout === "Row" ? n : s.layout === "Strip" ? 1 : Math.ceil(Math.sqrt(n));
  return [cols, Math.ceil(n / cols)];
}
function dimensions(i, s) {
  let [w, h] = s.images[0] ? dims(s.images[0]) : [960, 720];
  if (i === 55) {
    const [cols, rows] = layout(s);
    return [
      Math.round((1800 * cols) / Math.max(cols, rows)),
      Math.round((1800 * rows) / Math.max(cols, rows)),
    ];
  }
  if (i === 58)
    return s.preset === "Custom" ? [s.width, s.height] : sizes[s.preset];
  if (i === 57)
    return [w + s.pad * 2, h + s.pad * 2 + (s.frame === "Browser" ? 54 : 0)];
  if (i === 56) return [s.edge, Math.round(s.edge * 0.56)];
  if (i === 53 || i === 54) {
    const k = s.edge / Math.max(w, h);
    return [Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k))];
  }
  return [w, h];
}
function paint(canvas, i, s, t = 0, before = false) {
  const [w, h] = dimensions(i, s);
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  const g = canvas.getContext("2d"),
    u = Math.min(w, h),
    img = s.images[0];
  g.clearRect(0, 0, w, h);
  g.save();
  g.imageSmoothingQuality = "high";
  if (before) {
    fit(g, img, 0, 0, w, h, "Fit");
    g.restore();
    return;
  }
  g.fillStyle = s.bg;
  if (i !== 52 && i !== 59) g.fillRect(0, 0, w, h);
  const anchor = ([x, y]) => [x * w, y * h];
  const hits = [];
  if (i === 52) {
    g.drawImage(img, 0, 0, w, h);
    for (const key of ["top", "bottom"]) {
      if (!s[key]) continue;
      const point = words(
        g,
        s,
        s[key],
        ...anchor(s[key + "Pos"]),
        (s.size * u) / 100,
        w * 0.94,
        u * 0.009,
      );
      hits.push([key + "Pos", ...point]);
    }
    if (s.sticker !== "None") {
      const [x, y] = anchor(s.stickerPos);
      g.font = (s.stickerSize * u) / 100 + "px sans-serif";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText(s.sticker, x, y);
      hits.push(["stickerPos", x, y]);
    }
  } else if (i === 53) {
    const n = s.images.length,
      z = t * n,
      j = Math.floor(z) % n;
    fit(g, s.images[j], 0, 0, w, h, s.fit);
    const alpha = clamp(((z % 1) - 0.42) / 0.58);
    if (
      alpha &&
      s.transition !== "Cut" &&
      (s.loop === "Forever" || j < n - 1)
    ) {
      if (s.transition === "Fade") g.globalAlpha = alpha;
      fit(
        g,
        s.images[(j + 1) % n],
        s.transition === "Slide" ? w * (1 - alpha) : 0,
        0,
        w,
        h,
        s.fit,
      );
    }
  } else if (i === 54) {
    const frame = img || scene(0, (s.start + t * (s.end - s.start)) / 2);
    fit(g, frame, 0, 0, w, h);
    if (!img) frame.width = 0;
  } else if (i === 55) {
    const [cols, rows] = layout(s),
      gap = Math.min(s.gap, Math.min(w / cols, h / rows) * 0.3);
    const b = (h - gap) / rows;
    s.images.forEach((pic, j) => {
      const row = Math.floor(j / cols),
        a = (w - gap) / Math.min(cols, s.images.length - row * cols);
      fit(g, pic, gap + (j % cols) * a, gap + row * b, a - gap, b - gap, s.fit);
    });
  } else if (i === 56) {
    const text = s.text || " ",
      phase = Math.PI * 2 * t;
    g.translate(w / 2, h / 2);
    const fontSize = (s.size * u) / 100;
    g.font = fontSize + "px " + s.font + ", sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillStyle = s.ink;
    const width = g.measureText(text).width;
    g.scale(Math.min(1, (w * 0.89) / Math.max(1, width)), 1);
    if (s.motion === "Wave") {
      let x = -width / 2;
      for (const [j, letter] of [...text].entries()) {
        const step = g.measureText(letter).width;
        g.fillText(letter, x + step / 2, Math.sin(phase + j * 0.62) * h * 0.13);
        x += step;
      }
    } else {
      if (s.motion === "Pulse") {
        const z = 0.88 + 0.12 * Math.cos(phase);
        g.scale(z, z);
      }
      if (s.motion === "Bounce")
        g.translate(0, h * 0.12 - h * 0.32 * Math.abs(Math.sin(phase)));
      g.fillText(
        s.motion === "Typewriter"
          ? [...text].slice(0, Math.ceil([...text].length * t * 1.35)).join("")
          : text,
        0,
        0,
      );
    }
  } else if (i === 57) {
    const p = s.pad,
      bar = s.frame === "Browser" ? 54 : 0,
      device = s.frame === "Device";
    const gradient = g.createLinearGradient(0, 0, w, h);
    gradient.addColorStop(0, s.bg);
    gradient.addColorStop(1, s.accent);
    g.fillStyle = gradient;
    g.fillRect(0, 0, w, h);
    g.save();
    g.shadowColor = "rgba(19,12,44," + s.shadow / 100 + ")";
    g.shadowBlur = p * 0.55;
    g.shadowOffsetY = p * 0.22;
    g.fillStyle = device ? "#171522" : "#fff";
    const d = device ? Math.min(p * 0.45, 22) : 0;
    g.beginPath();
    g.roundRect(
      p - d,
      p - d,
      img.width + 2 * d,
      img.height + bar + 2 * d,
      device ? 35 : 14,
    );
    g.fill();
    g.restore();
    g.save();
    g.beginPath();
    g.roundRect(p, p, img.width, img.height + bar, 14);
    g.clip();
    if (bar)
      ["#ff6147", "#ffcb49", "#49d8a5"].forEach((c, k) => {
        g.beginPath();
        g.arc(p + 30 + 29 * k, p + 27, 9, 0, 7);
        g.fillStyle = c;
        g.fill();
      });
    g.drawImage(img, p, p + bar);
    g.restore();
    if (s.text) {
      const [x, y] = anchor(s.pin),
        f = u * 0.038;
      g.font = "bold " + f + "px Nun";
      const bw = Math.min(w * 0.8, g.measureText(s.text).width + f * 1.6),
        bx = clamp(x - bw / 2, 0, w - bw),
        up = y > f * 3;
      const by = up ? y - f * 2.55 : y + f * 0.55;
      g.fillStyle = s.ink;
      g.beginPath();
      g.roundRect(bx, by, bw, 2 * f, f * 0.45);
      g.fill();
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x - f * 0.45, y + (up ? -1 : 1) * f);
      g.lineTo(x + f * 0.45, y + (up ? -1 : 1) * f);
      g.fill();
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillStyle = "#fff";
      g.fillText(s.text, bx + bw / 2, by + f, bw - f * 0.5);
      hits.push(["pin", x, y]);
    }
  } else if (i === 58) {
    fit(g, img, 0, 0, w, h, s.fit, ...s.focus);
    hits.push(["focus", w / 2, h / 2]);
  } else if (i === 59) {
    g.drawImage(img, 0, 0, w, h);
    g.globalAlpha = s.opacity / 100;
    let [x, y] = anchor(s.pin);
    if (s.logo) {
      const z = Math.min(
          (w * s.size) / 100 / s.logo.width,
          (h * 0.75) / s.logo.height,
        ),
        a = s.logo.width * z,
        b = s.logo.height * z;
      x = clamp(x, a / 2, w - a / 2);
      y = clamp(y, b / 2, h - b / 2);
      g.drawImage(s.logo, x - a / 2, y - b / 2, a, b);
    } else
      [x, y] = words(
        g,
        s,
        s.text,
        x,
        y,
        (s.size * u) / 350,
        w * 0.96,
        u * 0.003,
      );
    hits.push(["pin", x, y]);
  }
  g.restore();
  return hits;
}
export function mount(i, { add, say, save, clear, encode, openTool }) {
  const root = $("#play"),
    multi = [53, 55].includes(i),
    animated = [53, 54, 56].includes(i);
  const examples = () =>
    i === 54 || i === 56
      ? []
      : i === 57
        ? [sampleScreen()]
        : multi
          ? [0, 1, 2, 3].map((n) => scene(n))
          : [scene()];
  const initial = () => ({
    images: examples(),
    sample: true,
    font: i === 52 ? "Anton" : "Bangers",
    ink: i === 57 ? "#231936" : "#ffffff",
    bg: i === 56 ? "#6341bd" : "#ffe273",
    accent: "#f390cd",
    top: "ME AT 8:59",
    bottom: "READY FOR LAUNCH",
    topPos: [0.5, 0.1],
    bottomPos: [0.5, 0.88],
    size: i === 52 ? 10 : i === 56 ? 28 : 30,
    sticker: "None",
    stickerSize: 18,
    stickerPos: [0.82, 0.35],
    edge: 480,
    loop: "Forever",
    transition: "Fade",
    delay: 600,
    layout: "Grid",
    gap: 22,
    fit: i === 53 ? "Fit" : "Fill",
    motion: "Wave",
    duration: 2,
    text: i === 57 ? "Start here" : i === 59 ? "© Your name" : "HELLO THERE!",
    frame: "Browser",
    pad: 108,
    shadow: 48,
    pin: i === 57 ? [0.72, 0.74] : [0.8, 0.88],
    focus: [0.5, 0.5],
    preset: i === 58 && Object.hasOwn(sizes, document.body.dataset.task) ? document.body.dataset.task : "Instagram square",
    width: 1080,
    height: 1080,
    opacity: 75,
    start: 0,
    end: 3,
    fps: 10,
    speed: 1,
    direction: "Forward",
    quality: 128,
  });
  let s = initial(),
    past = [],
    future = [],
    running = false,
    disposed = false,
    playing =
      animated && !matchMedia("(prefers-reduced-motion: reduce)").matches,
    clock = performance.now(),
    frameID,
    previous = 0,
    hit = [],
    worker,
    drag,
    prior,
    phase = 0;
  const videoUrls = [];
  const create = (p, tag, cls) => {
    const el = add(p, tag, "");
    el.className = cls;
    return el;
  };
  const btn = (p, name, fn) => add(p, "button", name, fn);
  const toolbar = create(root, "div", "toolbar");
  function picker(p, title, accept, allow, cb) {
    const file = add(p, "input", "");
    file.type = "file";
    file.accept = accept;
    file.multiple = allow;
    file.hidden = true;
    file.onchange = () => {
      cb([...file.files]);
      file.value = "";
    };
    return btn(p, title, () => file.click());
  }
  const formats = ".png,.jpg,.jpeg,.webp,.bmp,.avif";
  if (i !== 56)
    picker(
      toolbar,
      i === 54 ? "Choose video" : multi ? "Add photos" : "Choose image",
      i === 54 ? "video/*" : formats,
      multi,
      receive,
    );
  btn(toolbar, "Try sample", () => {
    remember();
    s = initial();
    build();
  });
  const undo = btn(toolbar, "Undo", () => travel(past, future)),
    redo = btn(toolbar, "Redo", () => travel(future, past));
  const body = create(root, "div", "desk"),
    left = create(body, "div", "leftStage");
  const stage = create(left, "div", "previewBoard");
  const canvas = create(stage, "canvas", "output"),
    original = create(stage, "canvas", "original");
  canvas.ariaLabel = "Live preview";
  original.hidden = true;
  const meta = create(left, "div", "studioMeta");
  const previewButtons = create(left, "div", "toolbar");
  const controls = create(body, "div", "settings");
  const tray = create(left, "div", "frames");
  const action = create(root, "div", "toolbar exportRow");
  const exportBtn = btn(
    action,
    animated ? "Make GIF" : "Create PNG",
    exportFile,
  );
  const cancel = btn(action, "Cancel");
  cancel.hidden = true;
  const note = add(action, "span", "");
  add(
    left,
    "small",
    {
      52: "Drag a caption or sticker to move it.",
      53: "Add two or more pictures. Drag thumbnails or use the arrows.",
      54: "Drop a short video or try the animated sample.",
      55: "Reorder photos with the arrows or drag the thumbnails.",
      56: "Edit the message to preview each effect.",
      57: "Paste a screenshot or drop it here. Drag the callout to move it.",
      58: "Choose Fill and drag to reframe your photo.",
      59: "Drag the mark to position it.",
    }[i],
  );
  function remember(old = s) {
    past.push({ ...old });
    if (past.length > 20) past.shift();
    future = [];
    clear();
    sync();
  }
  function sync() {
    undo.disabled = !past.length;
    redo.disabled = !future.length;
  }
  function travel(stack, other) {
    if (!stack.length || running) return;
    other.push(s);
    s = stack.pop();
    clear();
    build();
  }
  function keydown(e) {
    if (
      !root.isConnected ||
      running ||
      !(e.ctrlKey || e.metaKey) ||
      ["INPUT", "TEXTAREA"].includes(e.target.tagName)
    )
      return;
    if (e.key.toLowerCase() === "z") {
      e.preventDefault();
      e.shiftKey ? redo.click() : undo.click();
    }
  }
  function paste(e) {
    if (i !== 54 && i !== 56 && e.clipboardData.files.length)
      receive([...e.clipboardData.files]);
  }
  document.addEventListener("keydown", keydown);
  document.addEventListener("paste", paste);
  async function receive(files, logo = false) {
    if (!files.length || disposed || running) return;
    if (i === 56) return say("Type your message in the text box.");
    const list = multi && !s.sample ? s.images : [];
    if (files.length + list.length > (multi ? (i === 53 ? 16 : 12) : 1))
      return say(
        multi ? "Remove a few pictures first." : "Choose one file at a time.",
      );
    if (files.reduce((n, f) => n + f.size, 0) > 100000000)
      return say("Choose files totalling less than 100 MB.");
    running = true;
    lock();
    say("Opening files…");
    try {
      const images = [];
      if (i === 54) {
        const v = document.createElement("video");
        v.playsInline = true;
        v.muted = true;
        v.preload = "auto";
        const url = URL.createObjectURL(files[0]);
        videoUrls.push(url);
        await new Promise((resolve, reject) => {
          v.onloadeddata = resolve;
          v.onerror = reject;
          v.src = url;
          setTimeout(reject, 12000);
        });
        if (!v.videoWidth || !Number.isFinite(v.duration) || v.duration < 0.15) throw Error();
        images.push(v);
      } else {
        for (const file of files) {
          if (
            !/\.(jpe?g|png|webp|bmp|avif)$/i.test(file.name) &&
            !/^image\/(png|jpeg|webp|bmp|avif)$/.test(file.type)
          )
            throw Error();
          const bitmap = await createImageBitmap(file);
          const scale = Math.min(
            1,
            (i === 53 ? 960 : multi ? 1800 : 4096) /
              Math.max(bitmap.width, bitmap.height),
          );
          const copy = sheet(
            Math.max(1, Math.round(bitmap.width * scale)),
            Math.max(1, Math.round(bitmap.height * scale)),
          );
          copy
            .getContext("2d")
            .drawImage(bitmap, 0, 0, copy.width, copy.height);
          bitmap.close();
          images.push(copy);
        }
      }
      if (disposed) return;
      remember();
      if (logo) s.logo = images[0];
      else {
        s.images = list.concat(images);
        s.sample = false;
        if (i === 54) {
          s.start = 0;
          s.end = Math.min(4, images[0].duration);
        }
      }
      build();
    } catch {
      say(
        i === 54
          ? "Could not open this video. Try an MP4 or WebM that plays in this browser."
          : "Choose a readable JPG, PNG, WebP, BMP or AVIF image.",
      );
    } finally {
      unlock();
    }
  }
  function lock() {
    body.inert = true;
    toolbar.inert = true;
    exportBtn.disabled = true;
  }
  function unlock() {
    running = false;
    body.inert = false;
    toolbar.inert = false;
    exportBtn.disabled = false;
    cancel.hidden = true;
  }
  function field(name, key, type, options) {
    const label = add(controls, "label", name),
      el = add(label, Array.isArray(type) ? "select" : "input", "");
    el.id = "pg-" + key;
    el.ariaLabel = name;
    if (Array.isArray(type))
      for (const val of type) add(el, "option", String(val)).value = val;
    else {
      el.type = type;
      Object.assign(el, options || {});
    }
    el.value = s[key];
    const badge =
      type === "range" ? add(label, "output", String(s[key])) : null;
    let old = null;
    function update() {
      if (el.type === "number" && (!el.value || !el.validity.valid)) return;
      if (!old) {
        old = { ...s };
        remember(old);
      }
      s[key] = typeof s[key] === "number" ? +el.value : el.value;
      if (badge) badge.textContent = s[key];
      clear();
      phase = 0;
      clock = performance.now();
      draw();
    }
    el.oninput = update;
    el.onchange = () => {
      if (type === "number") {
        if (!el.value || !el.validity.valid) el.value = s[key];
      }
      if (s[key] != el.value) update();
      old = null;
      if (key === "preset") build();
      if (key === "start" || key === "end") {
        normaliseTime(key);
        clock = performance.now();
        seek(s.start);
        draw();
      }
    };
    return el;
  }
  function normaliseTime(key) {
    const d = s.images[0]?.duration || 6;
    if (key === "start") {
      s.start = clamp(s.start, 0, Math.max(0, d - 0.1));
      s.end = clamp(s.end, s.start + 0.1, Math.min(d, s.start + 8));
    } else {
      s.end = clamp(s.end, 0.1, d);
      s.start = clamp(s.start, Math.max(0, s.end - 8), s.end - 0.1);
    }
    $("#pg-start").value = s.start;
    $("#pg-end").value = s.end;
    const track = $("#pg-track");
    if (track) {
      track.max = Math.max(0,d - (s.end-s.start));
      track.value = s.start;
    }
  }
  const slide = (name, key, min, max, step = 1) =>
    field(name, key, "range", { min, max, step });
  const text = (label, key) => field(label, key, "text", { maxLength: 90 });
  const color = (label, key) => field(label, key, "color");
  function reorder(a, b) {
    if (a === b || a < 0 || b < 0 || b >= s.images.length) return;
    remember();
    s.images = s.images.slice();
    s.images.splice(b, 0, ...s.images.splice(a, 1));
    build();
  }
  function build() {
    clock = performance.now();
    phase = 0;
    prior = null;
    sync();
    controls.replaceChildren();
    previewButtons.replaceChildren();
    tray.replaceChildren();
    original.hidden = true;
    if (animated) {
      const toggle = btn(previewButtons, playing ? "Pause" : "Play", () => {
        playing = !playing;
        toggle.textContent = playing ? "Pause" : "Play";
        clock = performance.now() - phase * duration() * 1000;
      });
    } else if (i !== 55) {
      const label = add(previewButtons, "label", "Before / after ");
      const slider = add(label, "input", "");
      slider.type = "range";
      slider.min = 0;
      slider.max = 100;
      slider.value = 0;
      slider.ariaLabel = "Before / after";
      slider.oninput = () => {
        original.hidden = slider.value === "0";
        original.style.clipPath = "inset(0 " + (100 - slider.value) + "% 0 0)";
      };
    }
    if (multi) {
      s.images.forEach((image, j) => {
        const cell = create(tray, "div", "tile");
        cell.draggable = true;
        const thumb = sheet(80, 58);
        fit(thumb.getContext("2d"), image, 0, 0, 80, 58);
        cell.append(thumb);
        cell.ondragstart = (e) =>
          e.dataTransfer.setData("text/plain", String(j));
        cell.ondragover = (e) => e.preventDefault();
        cell.ondrop = (e) => {
          if (e.dataTransfer.files.length) return;
          e.preventDefault();
          e.stopPropagation();
          const from = e.dataTransfer.getData("text/plain");
          if (/^\d+$/.test(from)) reorder(+from, j);
        };
        btn(cell, "‹", () => reorder(j, j - 1)).disabled = !j;
        btn(cell, "×", () => {
          remember();
          s.images = s.images.filter((_, n) => n !== j);
          build();
        }).disabled = s.images.length <= 1;
        btn(cell, "›", () => reorder(j, j + 1)).disabled =
          j === s.images.length - 1;
      });
    }
    if (i === 52) {
      text("Top caption", "top");
      text("Bottom caption", "bottom");
      field("Sticker", "sticker", [
        "None",
        "★",
        "♥",
        "⚡",
        "✦",
        "!",
        "?",
        "✓",
        "WOW",
        "LOL",
      ]);
      slide("Sticker size", "stickerSize", 6, 30);
    }
    if (i === 53) {
      slide("Picture time (ms)", "delay", 120, 2000, 20);
      field("Transition", "transition", ["Cut", "Fade", "Slide"]);
    }
    if (i === 54) {
      const d = s.images[0]?.duration || 6;
      add(
        controls,
        "small",
        "Clip length · " + d.toFixed(2) + "s. Select up to 8 seconds.",
      );
      field("Start (seconds)", "start", "number", {
        min: 0,
        max: d,
        step: "any",
      });
      field("End (seconds)", "end", "number", { min: 0, max: d, step: "any" });
      const label = add(controls,"label","Move this clip");
      const track = add(label,"input","");
      Object.assign(track,{id:"pg-track",type:"range",min:0,max:Math.max(0,d-(s.end-s.start)),step:0.01,value:s.start});
      let span;
      track.oninput = () => {
        if (!span) {
          remember();
          span = s.end - s.start;
        }
        clear();
        s.start = +track.value;
        s.end = Math.min(d,s.start+span);
        $("#pg-start").value=s.start;
        $("#pg-end").value=+s.end.toFixed(3);
        phase=0;
        clock=performance.now();
        seek(s.start);
        draw();
      };
      track.onchange = () => { span = null; };
      const presets = create(controls,"div","gifProfiles");
      for (const [name,edge,fps,quality] of [["Small",320,6,64],["Balanced",480,10,128],["Smooth",640,15,256]])
        btn(presets,name,()=>{
          remember();
          Object.assign(s,{edge,fps,quality});
          build();
        });
      field("Direction", "direction", ["Forward","Reverse","Bounce"]);
      field("Speed", "speed", [0.5,1,1.5,2]);
      field("Frames per second", "fps", [6, 10, 15]);
    }
    if (i === 55) {
      field("Layout", "layout", ["Grid", "Row", "Strip"]);
      slide("Gap", "gap", 0, 50);
    }
    if (i === 56) {
      field("Motion", "motion", ["Wave", "Bounce", "Pulse", "Typewriter"]);
      slide("Seconds", "duration", 1, 5, 0.5);
    }
    if (i === 57) {
      field("Frame", "frame", ["Browser", "Device", "Plain"]);
      slide("Padding", "pad", 24, 220);
      slide("Shadow", "shadow", 0, 95);
      color("Gradient end", "accent");
    }
    if (i === 58) {
      field("Size", "preset", Object.keys(sizes));
      if (s.preset === "Custom")
        for (const key of ["width", "height"])
          field(key === "width" ? "Width" : "Height", key, "number", {
            min: 1,
            max: 4096,
          });
    }
    if (i === 59) {
      picker(controls, "Choose logo", formats, false, (b) => receive(b, true));
      if (s.logo)
        btn(controls, "Use text instead", () => {
          remember();
          s.logo = null;
          build();
        });
      slide("Opacity", "opacity", 5, 100);
    }
    if ([56, 57, 59].includes(i) && !s.logo)
      text(i === 57 ? "Callout" : "Message", "text");
    if ([52, 56, 59].includes(i)) {
      if (!s.logo) field("Typeface", "font", faces);
      slide(
        s.logo ? "Logo size" : "Letter size",
        "size",
        4,
        i === 52 ? 22 : 65,
      );
    }
    if ([52, 56, 57, 59].includes(i) && !s.logo)
      color(i === 57 ? "Callout colour" : "Ink", "ink");
    if ([53, 55, 58].includes(i)) field("Framing", "fit", ["Fill", "Fit"]);
    if ([53, 55, 56, 57, 58].includes(i)) color("Background", "bg");
    if (animated) {
      field("Long edge (px)", "edge", [320, 480, 640]);
      field("Playback", "loop", ["Forever", "Once"]);
      field("Colours", "quality", [64, 128, 256]);
    }
    draw();
  }
  function duration() {
    return i === 53
      ? (s.delay * s.images.length) / 1000
      : i === 54
        ? Math.max(0.1, (s.end - s.start) / s.speed)
        : s.duration;
  }
  function clipPhase(t) {
    if (i !== 54) return t;
    if (s.direction === "Reverse") return Math.max(0,1-t-1/frameCount());
    return s.direction === "Bounce" ? 1-Math.abs(2*t-1) : t;
  }
  function frameCount() {
    return Math.max(2, Math.round(duration() * (i === 54 ? s.fps : 15)));
  }
  function seek(value) {
    const v = s.images[0];
    if (i !== 54 || !v) return;
    if (!v.seeking) v.currentTime = clamp(value, 0, v.duration - 0.001);
  }
  function draw() {
    if (disposed) return;
    hit = paint(canvas, i, s, clipPhase(phase));
    if (
      !animated &&
      i !== 55 &&
      (prior !== s.images[0] ||
        original.width !== canvas.width ||
        original.height !== canvas.height)
    ) {
      paint(original, i, s, 0, true);
      prior = s.images[0];
    }
    meta.textContent =
      (s.sample && i !== 56 ? "Sample · " : "") +
      canvas.width +
      " × " +
      canvas.height +
      " px" +
      (animated ? " · " + duration().toFixed(2) + "s" : "");
    note.textContent = i===54 ? frameCount()+" frames · silent GIF" : animated
      ? "Preview the file size before saving."
      : "PNG · processed on this device";
  }
  function tick(now) {
    if (disposed) return;
    if (!running && playing && now - previous > 65 && !document.hidden) {
      previous = now;
      phase = (Math.max(0, now - clock) / (duration() * 1000)) % 1;
      if (i === 54) seek(s.start + clipPhase(phase) * (s.end-s.start));
      draw();
    }
    frameID = requestAnimationFrame(tick);
  }
  function pointer(e) {
    const r = canvas.getBoundingClientRect(),
      scale = Math.min(r.width / canvas.width, r.height / canvas.height);
    const w = canvas.width * scale,
      h = canvas.height * scale;
    return [
      (e.clientX - r.left - (r.width - w) / 2) / w,
      (e.clientY - r.top - (r.height - h) / 2) / h,
    ];
  }
  canvas.onpointerdown = (e) => {
    if (!hit.length || !e.isPrimary) return;
    const [x, y] = pointer(e),
      dist = ([key, a, b]) =>
        Math.hypot(x * canvas.width - a, y * canvas.height - b);
    const [key] = hit.slice().sort((a, b) => dist(a) - dist(b))[0];
    drag = { key, from: [x, y], initial: s[key] };
    canvas.setPointerCapture(e.pointerId);
    remember();
  };
  canvas.onpointermove = (e) => {
    if (!drag || !e.isPrimary) return;
    const { key, from, initial } = drag,
      [x, y] = pointer(e);
    if (key === "focus") {
      const [a, b] = dims(s.images[0]),
        w = canvas.width,
        h = canvas.height,
        z = Math.max(w / a, h / b);
      s.focus = [
        a * z > w ? clamp(initial[0] - ((x - from[0]) * w) / (a * z - w)) : 0.5,
        b * z > h ? clamp(initial[1] - ((y - from[1]) * h) / (b * z - h)) : 0.5,
      ];
    } else
      s[key] = [
        clamp(initial[0] + x - from[0]),
        clamp(initial[1] + y - from[1]),
      ];
    draw();
  };
  canvas.onlostpointercapture = () => (drag = null);
  async function videoFrame(v, instant) {
    if (v.seeking)
      await new Promise((resolve) =>
        v.addEventListener("seeked", resolve, { once: true }),
      );
    const target = clamp(instant, 0, v.duration - 0.001);
    if (Math.abs(v.currentTime - target) < 0.0001) return;
    await new Promise((resolve, reject) => {
      const done = () => {
        clearTimeout(timeout);
        resolve();
      };
      const timeout = setTimeout(() => {
        v.removeEventListener("seeked", done);
        reject(Error());
      }, 6000);
      v.addEventListener("seeked", done, { once: true });
      v.currentTime = target;
    });
  }
  let abort;
  async function gif() {
    const local = new Worker("/gif-worker.js");
    worker = local;
    const out = sheet(1, 1);
    const count =
      i === 53
        ? s.images.length * (s.transition === "Cut" ? 1 : 5)
        : frameCount();
    for (let j = 0; j < count; j++) {
      if (local !== worker) throw Error();
      const t = clipPhase(j / count);
      if (i === 54 && s.images[0])
        await videoFrame(s.images[0], s.start + (s.end-s.start) * t);
      if (local !== worker) throw Error();
      paint(out, i, s, t);
      const { width, height } = out;
      const { buffer } = out
        .getContext("2d")
        .getImageData(0, 0, width, height).data;
      say("Making GIF · " + (j + 1) + " / " + count);
      const data = await new Promise((resolve, reject) => {
        abort = reject;
        local.onmessage = (e) => resolve(e.data);
        local.onerror = reject;
        local.postMessage(
          {
            width,
            height,
            buffer,
            quality: s.quality,
            delay: Math.max(
              20,
              Math.round(((j + 1) * duration() * 100) / count) * 10 -
                Math.round((j * duration() * 100) / count) * 10,
            ),
            repeat: s.loop === "Forever" ? 0 : -1,
            last: j === count - 1,
          },
          [buffer],
        );
      });
      if (data.error) throw Error();
      if (data.bytes) return new Blob([data.bytes], { type: "image/gif" });
    }
  }
  async function exportFile() {
    if (running) return;
    if (i === 53 && s.images.length < 2)
      return say("Add at least two images for a GIF.");
    if (i === 54) normaliseTime("end");
    if ([56, 59].includes(i) && !s.logo && !s.text.trim())
      return say("Enter a message first.");
    clear();
    lock();
    running = true;
    cancel.hidden = !animated;
    const task = ++generation;
    try {
      await document.fonts.ready;
      draw();
      const blob = animated ? await gif() : await encode(canvas, "png");
      if (task !== generation || disposed) return;
      save(
        blob,
        [
          "meme.png",
          "animation.gif",
          "clip.gif",
          "collage.png",
          "message.gif",
          "screenshot.png",
          "social.png",
          "watermarked.png",
        ][i - 52],
      );
      if (animated) {
        const view = add($("#result"), "img", "");
        view.src = $("#result a").href;
        view.alt = "Finished GIF";
      }
      say("Ready to save!");
      $("#result").classList.remove("done");
      void $("#result").offsetWidth;
      $("#result").classList.add("done");
      $("#result").scrollIntoView({ block: "nearest", behavior: "smooth" });
    } catch {
      if (task === generation && !disposed)
        say("Export stopped. Try fewer frames or a smaller size.");
    } finally {
      if (task === generation) {
        worker?.terminate();
        worker = null;
        unlock();
      }
    }
  }
  let generation = 0;
  cancel.onclick = () => {
    generation++;
    abort?.(Error());
    worker?.terminate();
    worker = null;
    unlock();
    say("Export cancelled.");
  };
  build();
  document.fonts.ready.then(draw);
  for (const font of ["Anton", "Bangers", "Fred", "Nun"])
    document.fonts.load("40px " + font).then(draw);
  if (animated) frameID = requestAnimationFrame(tick);
  else if (i === 55) canvas.style.touchAction = "pan-y";
  return {
    receive,
    dispose() {
      disposed = true;
      generation++;
      cancelAnimationFrame(frameID);
      worker?.terminate();
      abort?.(Error());
      videoUrls.forEach((u) => URL.revokeObjectURL(u));
      document.removeEventListener("paste", paste);
      document.removeEventListener("keydown", keydown);
    },
  };
}
