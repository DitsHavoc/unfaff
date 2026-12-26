(() => {
  const key = "unfaff-button-v1";
  const colours = {Cocoa:"#573b33", Ocean:"#239bec", Jade:"#15af84", Violet:"#a554ed"};
  const styles = {
    eyes:Object.keys(colours), hair:["None","Quiff","Curls","Punk"],
    mouth:["Joy","Smile","Cheeky","Whistle"], nose:["Button","None","Dot","Heart"],
    extra:["None","Specs","Bow","Phones"]
  };
  const entries = Object.entries(styles);
  function normalise(values) {
    return Object.fromEntries(entries.map(([part,list]) =>
      [part,list.includes(values?.[part]) ? values[part] : list[0]]));
  }
  const face = document.querySelector("#pick .button-face");
  const opener = document.querySelector("#style-me");
  const note = document.querySelector("#style-note");
  const dialog = document.createElement("dialog");
  dialog.id = "wardrobe";
  dialog.setAttribute("aria-labelledby","style-title");
  dialog.innerHTML = `<header><h2 id="style-title">Style your button</h2><button aria-label="Cancel" class="cancel">×</button></header>
    <div class="portrait"></div>
    <div class="parts" role="group" aria-label="Feature"></div>
    <div class="looks" role="group" aria-label="Styles"></div>
    <div class="actions"><button class="reset">Reset</button><button class="shuffle">Surprise me</button><button class="save">Save</button></div>
    <small>Saved on this device only</small>`;
  document.body.append(dialog);
  const find = selector => dialog.querySelector(selector);
  const portrait = face.cloneNode(true);
  find(".portrait").append(portrait);
  function paint(svg, values) {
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
    for (const choice of find(".looks").children) {
      choice.setAttribute("aria-pressed", draft[active] === choice.value);
      paint(choice.querySelector("svg"), {...draft,[active]:choice.value});
    }
  }
  function select(part) {
    active = part;
    for (const tab of find(".parts").children) tab.setAttribute("aria-pressed",tab.value === part);
    find(".looks").replaceChildren(...styles[part].map(name => {
      const choice = document.createElement("button");
      choice.value = name;
      choice.append(portrait.cloneNode(true),name);
      choice.onclick = () => { draft[part] = name; refresh(); };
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
    draft = {...saved};
    select(active);
    dialog.showModal();
  };
  find(".cancel").onclick = () => dialog.close();
  find(".reset").onclick = () => { draft = normalise(); refresh(); };
  find(".shuffle").onclick = () => {
    for (const [part,list] of entries) draft[part] = list[Math.floor(Math.random()*list.length)];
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
