(() => {
  const key = "bigyellowbutton-button-v1";
  const colours = {Cocoa:"#573b33", Ocean:"#239bec", Jade:"#15af84", Violet:"#a554ed", Amber:"#ef9d19", Rose:"#ec5487", Ice:"#7ae9ec", Lime:"#94ce35"};
  const styles = {
    eyes:Object.keys(colours), hair:["None","Quiff","Curls","Punk","Wave","Fringe","Sprout","Royal"],
    mouth:["Joy","Smile","Cheeky","Whistle","Bean","Kitty","Tongue","Beaming"], nose:["Button","None","Dot","Heart","Berry","Cat","Beak","Bean"],
    extra:["None","Specs","Bow","Phones","Flower","Pilot","Monocle","Shades"],
    cheeks:["Sunny","None","Blush","Stripes","Hearts","Whiskers","Bolts","Stars"]
  };
  const entries = Object.entries(styles);
  const progressKey = "bigyellowbutton-button-tasks-v1";
  const milestones = [0,0,0,0,1,3,5,10];
  let count = 0, available = true;
  function readProgress() {
    try {
      if (localStorage.getItem(progressKey) === null) localStorage.setItem(progressKey,"0");
      count = Math.min(10,Math.max(0,parseInt(localStorage.getItem(progressKey),10)||0));
    } catch { available = false; }
  }
  readProgress();
  const unlocked = list => list.filter((_,i) => milestones[i]<=count);
  function normalise(values) {
    return Object.fromEntries(entries.map(([part,list]) =>
      [part,unlocked(list).includes(values?.[part]) ? values[part] : list[0]]));
  }
  const face = document.querySelector("#pick .button-face");
  const opener = document.querySelector("#style-me");
  const note = document.querySelector("#style-note");
  const dialog = document.createElement("dialog");
  dialog.id = "wardrobe";
  dialog.setAttribute("aria-labelledby","style-title");
  dialog.innerHTML = `<header><h2 id="style-title">Style your button</h2><button aria-label="Cancel" class="cancel">×</button></header>
    <div class="portrait"></div>
    <div class="track" role="status"></div>
    <div class="parts" role="group" aria-label="Feature"></div>
    <div class="looks" role="group" aria-label="Styles"></div>
    <div class="actions"><button class="reset">Reset</button><button class="shuffle">Surprise me</button><button class="save">Save</button></div>
    <small>Download a new result or copy a tool’s output to earn styles. Progress stays on this device.</small>`;
  document.body.append(dialog);
  const find = selector => dialog.querySelector(selector);
  const portrait = face.cloneNode(true);
  find(".portrait").append(portrait);
  function paint(svg, values) {
    svg.dataset.accessory = values.extra;
    svg.style.setProperty("--iris", colours[values.eyes]);
    for (const [part] of entries) {
      svg.querySelectorAll("[data-"+part+"]").forEach(shape => {
        shape.style.display = shape.dataset[part] === values[part] ? "" : "none";
      });
    }
  }
  let saved = normalise(), draft, active = "eyes";
  try { saved = normalise(JSON.parse(localStorage.getItem(key))); } catch {}
  paint(face,saved);
  function refresh() {
    paint(portrait,draft);
    const next = milestones.find(m => m > count);
    find(".track").textContent = !available ? "Enable browser storage to keep progress" :
      next ? (next-count) + (next-count === 1 ? " more task" : " more tasks") + " to unlock 6 styles" : "All 48 styles unlocked!";
    if (available && !count) find(".track").textContent = "Complete 1 task to unlock 6 styles";
    find(".track").style.setProperty("--done", (next ? 100*count/next : 100)+"%");
    for (const choice of find(".looks").children) {
      choice.setAttribute("aria-pressed", draft[active] === choice.value);
      paint(choice.querySelector("svg"), {...draft,[active]:choice.value});
    }
  }
  function select(part) {
    active = part;
    for (const tab of find(".parts").children) tab.setAttribute("aria-pressed",tab.value === part);
    find(".looks").replaceChildren(...styles[part].map((name,index) => {
      const choice = document.createElement("button");
      choice.value = name;
      choice.append(portrait.cloneNode(true),name);
      if (milestones[index] > count) {
        choice.disabled = true;
        const badge = document.createElement("small");
        badge.textContent = milestones[index] + (index === 4 ? " task" : " tasks");
        choice.append(badge);
      } else choice.onclick = () => { draft[part] = name; refresh(); };
      return choice;
    }));
    refresh();
  }
  entries.forEach(([part]) => {
    const tab = document.createElement("button");
    tab.textContent = part === "extra" ? "Extras" : part;
    tab.value = part;
    tab.onclick = () => select(part);
    find(".parts").append(tab);
  });
  opener.hidden = false;
  opener.onclick = () => {
    readProgress();
    draft = {...saved};
    select(active);
    dialog.showModal();
  };
  function update() {
    readProgress();
    if (dialog.open) select(active);
  }
  window.addEventListener("buttonprogress",update);
  window.addEventListener("storage", e => { if (e.key === progressKey) update(); });
  if (location.hash === "#style") opener.click();
  find(".cancel").onclick = () => dialog.close();
  find(".reset").onclick = () => { draft = normalise(); refresh(); };
  find(".shuffle").onclick = () => {
    for (const [part,list] of entries) {
      const pool = unlocked(list);
      draft[part] = pool[Math.floor(Math.random()*pool.length)];
    }
    refresh();
  };
  find(".save").onclick = () => {
    saved = {...draft};
    paint(face,saved);
    note.textContent = "";
    try { localStorage.setItem(key,JSON.stringify(saved)); }
    catch { note.textContent = "Storage unavailable. This look will last until you reload."; }
    dialog.close();
  };
})();
