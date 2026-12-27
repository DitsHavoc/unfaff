(() => {
  const key = "bigyellowbutton-button-v1";
  const colours = {Cocoa:"#573b33", Ocean:"#239bec", Jade:"#15af84", Violet:"#a554ed", Amber:"#ef9d19", Rose:"#ec5487", Ice:"#7ae9ec", Lime:"#94ce35"};
  // Each item owns its task threshold. Reordering tiles cannot change an unlock.
  const layers = {
    eyes:    ["Eyes", {Cocoa:0, Ocean:0, Jade:0, Violet:0, Amber:1, Rose:3, Ice:5, Lime:10}],
    hair:    ["Hair", {None:0, Quiff:0, Curls:0, Punk:0, Tuft:0, Wave:1, Fringe:3, Sprout:5}],
    tint:    ["Hair dye", {Original:0, Espresso:0, Copper:0, Gold:0, Lilac:0, Mint:0, Ocean:0, Silver:0}],
    hat:     ["Hats", {None:0, Cap:0, Beanie:0, Dapper:0, Beret:0, Ranger:0, Party:0, Royal:10}],
    pin:     ["Clips", {None:0, Bow:0, Star:0, Flower:1}],
    mouth:   ["Mouth", {Joy:0, Smile:0, Cheeky:0, Whistle:0, Bean:1, Kitty:3, Tongue:5, Beaming:10}],
    nose:    ["Nose", {Button:0, None:0, Dot:0, Heart:0, Berry:1, Cat:3, Beak:5, Bean:10}],
    cheeks:  ["Cheeks", {Sunny:0, None:0, Blush:0, Stripes:0, Hearts:1, Whiskers:3, Bolts:5, Stars:10}],
    glasses: ["Glasses", {None:0, Specs:0, Round:0, Hearts:0, Visor:0, Pilot:3, Monocle:5, Shades:10}],
    audio:   ["Audio", {None:0, Phones:0, Coral:0, Aqua:0}]
  };
  const dyes = {Espresso:"#583c32",Copper:"#db6432",Gold:"#ffc54a",Lilac:"#b589ff",Mint:"#55dcb8",Ocean:"#318ee7",Silver:"#d2dae6"};
  const cups = {Phones:"#9581ff",Coral:"#ff696a",Aqua:"#49d6d2"};
  const entries = Object.entries(layers);
  const thresholds = entries.flatMap(([, [,items]])=>Object.values(items));
  const milestones = [...new Set(thresholds)].sort((a,b)=>a-b);
  const progressKey = "bigyellowbutton-button-tasks-v1";
  let count = 0, available = true;
  function readProgress() {
    try {
      if (localStorage.getItem(progressKey) === null) localStorage.setItem(progressKey,"0");
      count = Math.min(10,Math.max(0,parseInt(localStorage.getItem(progressKey),10)||0));
    } catch { available = false; }
  }
  readProgress();
  const unlocked = items => Object.keys(items).filter(name=>items[name]<=count);
  function normalise(values={}) {
    const look = {...values};
    // v2 saved crowns as hair and every accessory as a single extra.
    if (look.hair==="Royal") { look.hat="Royal"; look.hair="None"; }
    for (const slot of ["glasses","pin","audio"]) {
      if (look.extra!=="None" && Object.hasOwn(layers[slot][1],look.extra)) look[slot] ??= look.extra;
    }
    return Object.fromEntries(entries.map(([part,[,items]])=>{
      const allowed=unlocked(items);
      return [part,allowed.includes(look[part]) ? look[part] : allowed[0]];
    }));
  }
  const face = document.querySelector("#pick .button-face");
  const opener = document.querySelector("#style-me");
  const note = document.querySelector("#style-note");
  const dialog = document.createElement("dialog");
  dialog.id = "wardrobe";
  dialog.setAttribute("aria-labelledby","style-title");
  dialog.innerHTML = `<header><h2 id="style-title">Style your button</h2><button aria-label="Cancel" class="cancel">×</button></header>
    <div class="fitting"><button class="undo" aria-label="Undo change">↶</button><div class="portrait"></div><button class="redo" aria-label="Redo change">↷</button></div>
    <div class="track" role="status"></div>
    <div class="parts" role="group" aria-label="Feature"></div>
    <div class="looks" role="group" aria-label="Styles"></div>
    <div class="actions"><button class="reset">Reset</button><button class="shuffle">Surprise me</button><button class="save">Save</button></div>
    <small>Download a new result or copy a tool’s output to earn styles. Progress stays on this device.</small>`;
  document.body.append(dialog);
  const find = selector => dialog.querySelector(selector);
  const portrait = face.cloneNode(true);
  find(".portrait").append(portrait);
  // SVG groups share one coordinate system in the picker, preview and tiles.
  const shapes = new WeakMap();
  function paint(svg, values) {
    if (!shapes.has(svg)) {
      shapes.set(svg,entries.flatMap(([part])=>Array.from(svg.querySelectorAll("[data-"+part+"]"),el=>[el,part,el.dataset[part]])));
    }
    svg.dataset.accessory = values.glasses;
    svg.toggleAttribute("data-dyed",!!dyes[values.tint]);
    svg.dataset.cover = values.hat;
    svg.dataset.headset = values.audio;
    svg.style.setProperty("--iris",colours[values.eyes]);
    svg.style.setProperty("--cups",cups[values.audio] || "");
    svg.style.setProperty("--dye",dyes[values.tint] || "");
    for (const [el,part,name] of shapes.get(svg)) {
      const visible = part==="audio" ? values.audio!=="None" : values[part]===name;
      el.style.display = visible ? "" : "none";
    }
  }
  const undo=[], redo=[];
  function change(look) {
    if (entries.every(([part])=>look[part]===draft[part])) return;
    undo.push(draft);
    if (undo.length>50) undo.shift();
    redo.length=0;
    draft=look;
    refresh();
  }
  function step(from,to) {
    if (!from.length) return;
    to.push(draft);
    draft=from.pop();
    refresh();
  }
  find(".undo").onclick=()=>step(undo,redo);
  find(".redo").onclick=()=>step(redo,undo);
  function preview(name) {
    const look={...draft,[active]:name};
    if (active==="tint" && name!=="Original" && look.hair==="None") look.hair="Quiff";
    return look;
  }
  let saved = normalise(), draft, active = "eyes";
  try { saved = normalise(JSON.parse(localStorage.getItem(key))); } catch {}
  paint(face,saved);
  function refresh() {
    paint(portrait,draft);
    find(".undo").disabled=!undo.length;
    find(".redo").disabled=!redo.length;
    find(".looks").setAttribute("aria-label",layers[active][0]+" styles");
    const next = milestones.find(m => m > count);
    find(".track").textContent = !available ? "Enable browser storage to keep progress" :
      next ? (next-count) + (next-count === 1 ? " more task" : " more tasks") + " to unlock "+thresholds.filter(t=>t===next).length+" styles" : "All "+thresholds.length+" choices unlocked!";

    find(".track").style.setProperty("--done", (next ? 100*count/next : 100)+"%");
    for (const choice of find(".looks").children) {
      choice.setAttribute("aria-pressed", draft[active] === choice.value);
      paint(choice.querySelector("svg"),preview(choice.value));
    }
  }
  function select(part) {
    active = part;
    for (const tab of find(".parts").children) tab.setAttribute("aria-pressed",tab.value === part);
    find(".looks").replaceChildren(...Object.entries(layers[part][1]).map(([name,level]) => {
      const choice = document.createElement("button");
      choice.value = name;
      choice.append(portrait.cloneNode(true),name==="Phones" ? "Purple" : name);
      if (level > count) {
        choice.disabled = true;
        const badge = document.createElement("small");
        badge.textContent = level + (level === 1 ? " task" : " tasks");
        choice.append(badge);
      } else choice.onclick = () => { change(preview(name)); };
      return choice;
    }));
    refresh();
  }
  entries.forEach(([part]) => {
    const tab = document.createElement("button");
    tab.textContent = layers[part][0];
    tab.value = part;
    tab.onclick = () => select(part);
    find(".parts").append(tab);
  });
  opener.hidden = false;
  opener.onclick = () => {
    readProgress();
    undo.length=redo.length=0;
    draft = normalise(saved);
    select(active);
    dialog.showModal();
  };
  function update() {
    readProgress();
    if (dialog.open) select(active);
  }
  window.addEventListener("buttonprogress",update);
  window.addEventListener("storage", e => {
    if (e.key===progressKey || e.key===null) update();
    if (e.key===key || e.key===null) {
      try { saved=normalise(JSON.parse(e.newValue)); } catch { saved=normalise(); }
      paint(face,saved);
    }
  });
  if (location.hash === "#style") opener.click();
  find(".cancel").onclick = () => dialog.close();
  find(".reset").onclick = () => { change(normalise()); };
  find(".shuffle").onclick = () => {
    const look={};
    for (const [part,[,list]] of entries) {
      const pool = unlocked(list);
      look[part] = pool[Math.floor(Math.random()*pool.length)];
    }
    change(look);
  };
  find(".save").onclick = () => {
    saved = normalise(draft);
    paint(face,saved);
    note.textContent = "";
    try { localStorage.setItem(key,JSON.stringify(saved)); }
    catch { note.textContent = "Storage unavailable. This look will last until you reload."; }
    dialog.close();
  };
})();
