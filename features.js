const $ = (s) => document.querySelector(s);
export function script(src) {
  return new Promise((resolve, reject) => {
    const tag = document.createElement("script");
    tag.src = src;
    tag.onload = resolve;
    tag.onerror = reject;
    document.head.append(tag);
  });
}
export function simple(i, c, { add, say, clear, save, preview, encode }) {
  const res = $("#result");
  const button = (label, fn) => add(c, "button", label, fn);
  if ($(".guide")) {
    const panels = [...document.querySelectorAll(".guide details")];
    for (const panel of panels)
      panel.ontoggle = () => {
        if (panel.open)
          for (const other of panels) if (other !== panel) other.open = false;
      };
    return;
  }
  if (i === 33) {
    const counts = [0, 0, 0, 0, 0],
      names = ["Left", "Middle", "Right", "Up", "Down"];
    const pad = add(c, "div", "Click or scroll here");
    pad.id = "pad";
    pad.style.userSelect = "none";
    function hit(n) {
      if (n >= 0 && n < 5) counts[n]++;
      say(names.map((name, j) => name + " " + counts[j]).join(" · "));
    }
    pad.onmousedown = (e) => {
      e.preventDefault();
      hit(e.button);
    };
    pad.oncontextmenu = (e) => e.preventDefault();
    pad.onwheel = (e) => {
      e.preventDefault();
      hit(e.deltaY < 0 ? 3 : 4);
    };
    button("Reset", () => {
      counts.fill(0);
      hit(-1);
    });
    hit(-1);
    return;
  }
  if (i === 30) {
    const input = add(c, "textarea", "");
    input.placeholder = "Paste a link or type text";
    input.ariaLabel = "QR content";
    input.oninput = clear;
    button("Create QR code", async () => {
      clear();
      if (!input.value.trim()) return say("Add a link or some text first.");
      try {
        const { default: qr } = await import("/qr.mjs");
        qr.stringToBytes = (s) => Array.from(new TextEncoder().encode(s));
        const code = qr(0, "M");
        code.addData(input.value);
        code.make();
        const canvas = document.createElement("canvas"),
          ctx = canvas.getContext("2d"),
          n = code.getModuleCount();
        canvas.width = canvas.height = (n + 8) * 8;
        ctx.fillStyle = "white";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = "black";
        for (let y = 0; y < n; y++)
          for (let x = 0; x < n; x++)
            if (code.isDark(y, x)) ctx.fillRect((x + 4) * 8, (y + 4) * 8, 8, 8);
        const blob = await encode(canvas, "png");
        preview(blob);
        save(blob, "qr-code.png");
      } catch {
        say("Could not create a code. Try a shorter link or reload the page.");
      }
    });
    return;
  }
  if (i === 34 || i === 35) {
    add(
      c,
      "p",
      i === 35
        ? "This sends a request to ipify.org, which sees your public IP address."
        : "Uses up to 12 MiB of data. Measures downloads only.",
    );
    const start = button(
      i === 35 ? "Look up my IP" : "Test download",
      async () => {
        start.disabled = true;
        try {
          if (i === 35) {
            say("Looking up your connection…");
            const r = await fetch("https://api64.ipify.org?format=json", {
              referrerPolicy: "no-referrer",
              signal: AbortSignal.timeout(10000),
            });
            const { ip } = await r.json();
            if (!ip) throw Error();
            say("Public IP · " + ip);
          } else {
            let bytes = 0;
            const t = performance.now();
            for (let j = 1; j <= 3; j++) {
              say("Downloading sample " + j + " of 3…");
              const r = await fetch("/sample.bin?t=" + Date.now(), {
                cache: "no-store",
                signal: AbortSignal.timeout(45000),
              });
              const data = await r.arrayBuffer();
              if (!r.ok || data.byteLength !== 4194304) throw Error();
              bytes += data.byteLength;
              if (performance.now() - t > 2500) break;
            }
            say(
              "About " +
                ((bytes * 8) / (performance.now() - t) / 1000).toFixed(1) +
                " Mbps · " +
                bytes / 1048576 +
                " MiB downloaded",
            );
          }
        } catch {
          say(
            "Could not reach the test service. Check your connection and try again.",
          );
        } finally {
          start.disabled = false;
        }
      },
    );
    return;
  }
  if (![22, 31, 32].includes(i)) return;
  const record = i === 22,
    mic = i === 31;
  let stream, ctx, frame, rec, timer, elapsed;
  const cleanup = () => {
    clearInterval(timer);
    cancelAnimationFrame(frame);
    ctx?.close();
    ctx = null;
    stream?.getTracks().forEach((t) => t.stop());
    stream = null;
    res.replaceChildren();
    start.disabled = false;
    stop.hidden = true;
  };
  const finish = () => {
    if (rec?.state === "recording") {
      rec.stop();
      stream?.getTracks().forEach((t) => t.stop());
      return;
    }
    if (!record) {
      cleanup();
      say("Test stopped.");
    }
  };
  const start = button(
    record ? "Choose what to record" : mic ? "Test microphone" : "Start camera",
    async () => {
      clear();
      start.disabled = true;
      try {
        stream = record
          ? await navigator.mediaDevices.getDisplayMedia({
              video: true,
              audio: false,
            })
          : await navigator.mediaDevices.getUserMedia({
              audio: mic,
              video: !mic,
            });
        stream.getTracks()[0].onended = finish;
        stop.hidden = false;
        if (record) {
          const parts = [];
          rec = new MediaRecorder(stream, { videoBitsPerSecond: 3000000 });
          rec.ondataavailable = (e) => {
            if (e.data.size) parts.push(e.data);
          };
          rec.onstop = () => {
            const type = parts[0]?.type || rec.mimeType;
            cleanup();
            if (!parts.length) return say("No recording was captured.");
            const blob = new Blob(parts, { type });
            save(blob, "recording." + (type.includes("mp4") ? "mp4" : "webm"));
            say("Recording stopped. Save your video before leaving.");
          };
          rec.start(1000);
          elapsed = 0;
          say("Recording · 0s");
          timer = setInterval(() => {
            say("Recording · " + ++elapsed + "s");
            if (elapsed >= 300) finish();
          }, 1000);
        } else if (mic) {
          ctx = new AudioContext();
          await ctx.resume();
          const analyser = ctx.createAnalyser();
          ctx.createMediaStreamSource(stream).connect(analyser);
          const data = new Uint8Array(analyser.fftSize),
            bar = add(res, "meter", "");
          bar.ariaLabel = "Microphone level";
          bar.max = 1;
          bar.style.cssText = "width:100%;height:55px";
          const tick = () => {
            analyser.getByteTimeDomainData(data);
            bar.value = Math.min(
              1,
              Math.max(...data.map((v) => Math.abs(v - 128))) / 64,
            );
            frame = requestAnimationFrame(tick);
          };
          tick();
          say("Listening locally. Speak and watch the level.");
        } else {
          const v = add(res, "video", "");
          v.muted = true;
          v.playsInline = true;
          v.srcObject = stream;
          await v.play();
          say("Camera preview · live");
        }
      } catch (e) {
        cleanup();
        say(
          e.name === "NotAllowedError"
            ? "Permission declined or selection cancelled. Try again when ready."
            : "Capture unavailable. Check device permissions or try a supported desktop browser.",
        );
      }
    },
  );
  const stop = button(record ? "Stop & save" : "Stop test", finish);
  stop.hidden = true;
  window.addEventListener("pagehide", () => {
    finish();
    cleanup();
  });
}
export async function advanced(
  i,
  file,
  mode,
  { add, say, save, preview, check, raster, encode },
) {
  const res = $("#result");
  if (i === 39) {
    const { heicTo } = await import("/heic.mjs");
    const blob = await heicTo({
      blob: file,
      type: "image/jpeg",
      quality: 0.92,
    });
    save(blob, "photo.jpg");
    preview(blob);
    return;
  }
  if (i === 40) {
    say("Loading English text recognition…");
    if (!window.Tesseract) await script("/ocr.js");
    const base = location.origin;
    const worker = await Tesseract.createWorker("eng", 1, {
      workerPath: base + "/worker.min.js",
      corePath: base + "/tesseract-core-lstm.wasm.js",
      langPath: base,
      workerBlobURL: false,
      cacheMethod: "none",
      logger: (m) => {
        if (m.status === "recognizing text")
          say("Reading text · " + Math.round(m.progress * 100) + "%");
      },
    });
    try {
      const {
        data: { text },
      } = await worker.recognize(file);
      check(text.trim(), "No words found. Try a sharper, upright image.");
      const out = add(res, "textarea", "");
      out.value = text;
      out.ariaLabel = "Recognised text";
      add(res, "button", "Copy text", async () => {
        try {
          await navigator.clipboard.writeText(out.value);
          if (out.value) out.dispatchEvent(new Event("toolresult",{bubbles:true}));
          say("Copied!");
        } catch {
          out.select();
          say("Use your device’s Copy command.");
        }
      });
      save(new Blob([text], { type: "text/plain" }), "words.txt");
      say("Check the words before using them.");
    } finally {
      await worker.terminate();
    }
    return;
  }
  const type = i === 29 ? "jpeg" : "png",
    canvas = await raster(file, 0, 0, type);
  if (i !== 27) {
    const blob = await encode(canvas, type);
    save(blob, i === 29 ? "photo.jpg" : "photo.png");
    preview(blob);
    return;
  }
  const { width: w, height: h } = canvas;
  check(w * h <= 12000000, "Resize to under 12 megapixels first.");
  const ctx = canvas.getContext("2d"),
    original = ctx.getImageData(0, 0, w, h);
  const label = add(res, "label", "Tolerance ");
  const input = add(label, "input", "");
  input.type = "range";
  input.value = 20;
  canvas.className = "cutout";
  res.append(canvas);
  const download = add(res, "div", "");
  let start = 0;
  function update() {
    download.replaceChildren();
    const data = new Uint8ClampedArray(original.data),
      queue = new Uint32Array(w * h),
      seen = new Uint8Array(w * h);
    let n = 0;
    function visit(j) {
      if (seen[j]) return;
      seen[j] = 1;
      for (let k = 0; k < 3; k++)
        if (
          Math.abs(data[4 * j + k] - original.data[start * 4 + k]) >
          +input.value * 2.55
        )
          return;
      data[j * 4 + 3] = 0;
      queue[n++] = j;
    }
    visit(start);
    for (let a = 0; a < n; a++) {
      const j = queue[a];
      if (j % w) visit(j - 1);
      if (j % w !== w - 1) visit(j + 1);
      if (j >= w) visit(j - w);
      if (j + w < w * h) visit(j + w);
    }
    ctx.putImageData(new ImageData(data, w, h), 0, 0);
    say("Tap another area to change the selection.");
    const link = add(download, "a", "Download transparent PNG");
    link.className = "download";
    link.href = canvas.toDataURL();
    link.download = "cutout.png";
  }
  canvas.onclick = (e) => {
    start =
      Math.floor((e.offsetX * w) / canvas.clientWidth) +
      w * Math.floor((e.offsetY * h) / canvas.clientHeight);
    update();
  };
  input.onchange = update;
  say("Tap the background to remove it.");
}
