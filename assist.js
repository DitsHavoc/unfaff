// Follow the real selection and output, including in-place navigation from home.
let watcher;
const tips = {
  0: "MB and KB measure file size. 1 MB is 1,000 KB. For email, try 1 MB. If a form gives a limit, choose that size. Then press Make smaller.",
  1: "To join documents, add a second PDF. Put the first document at the top using the arrows, then press Merge PDFs. For one document, you can rearrange its pages.",
  4: "Pixels are the tiny dots that make up a picture. Try 1,080 pixels wide for sharing, or enter the width you were given. Then press Resize image.",
  9: "Choose JPG for a photo or PNG to keep a transparent background. Then press Convert image.",
  25: "Use this for scans. It turns pages into pictures, so you may lose searchable text, signatures and forms. Keep the original.",
};
function show(target) {
  if (!target) return;
  if (target.tabIndex < 0) target.tabIndex = -1;
  target.focus({preventScroll:true});
  target.scrollIntoView({block:"center"});
}
function restart() {
  if (confirm("Start again? Your work on this page will be cleared. Your original files and saved copies will stay as they are.")) location.reload();
}
function action(box, label, fn) {
  const b = document.createElement("button");
  b.type = "button";
  b.textContent = label;
  b.onclick = fn;
  box.append(b);
}
document.addEventListener("click", event => {
  const link = event.target.closest("main a[download][href]");
  if (!link || event.defaultPrevented) return;
  document.querySelector(".saveHelp")?.remove();
  const note = document.createElement("div");
  note.className = "saveHelp";
  note.setAttribute("role","status");
  link.after(note);
  note.append("Look for " + (link.download || "your file") + " in Downloads or the folder you chose. If a preview opens, use Share or Save. ");
  const help = document.createElement("a");
  help.href = "/find-downloads/";
  help.target = "_blank";
  help.rel = "noopener";
  help.textContent = "Where did my file go? (opens a new tab)";
  note.append(help);
  action(note,"Start again",restart);
});

export function mountHelp(i) {
  watcher?.disconnect();
  const coach = document.querySelector(".coach");
  if (!coach) return;
  const work = document.querySelector("#work") || document.querySelector("#suggest");
  const pick = document.querySelector("#pick");
  const actions = coach.querySelector(".stepActions");
  const how = document.querySelector("article aside")?.textContent.replace(/^How it works/,"").trim();
  let previous;
  function update() {
    if (!coach.open) return;
    const result = work.querySelector("a[download][href]");
    const recovery = work.querySelector("#controls[hidden] ~ #result button");
    const state = result ? "ready" : recovery && work.querySelector(".entry") ? "recover" :
      work.querySelector("#list > *") ? "settings" :
      work.querySelector(".jobOrder") ? "job" : work.querySelector(".dropFixes button") ? "choose" : pick ? "start" : "other";
    if (previous === state) return;
    const focused = actions.contains(document.activeElement);
    previous = state;
    actions.replaceChildren();
    coach.dataset.stage = state;
    function lesson(label,title,text) {
      coach.querySelector("small").textContent = label;
      coach.querySelector("h2").textContent = title;
      coach.querySelector("p").textContent = text;
    }
    const button = (label,fn) => action(actions,label,fn);
    if (state === "start") {
      lesson("Step 1 of 3","Choose a file", "Select a file from Photos, Pictures or Documents on your device. Your original stays unchanged." + (i === -1 ? " I’ll show you what you can do with it." : ""));
      button("Choose a file",()=>pick.click());
      if (i === -1) button("Find a tool instead",()=>show(document.querySelector("#finder input") || document.querySelector("#finder")));
    } else if (state === "choose") {
      lesson("Step 2 of 3","Choose what to do","Pick an option below. Your file will come with you.");
      button("Show my choices",()=>show(work.querySelector(".quickGrid button, .quickPhoto button:not([hidden]), .dropFixes button, .jobOrder")));
    } else if (state === "job") {
      lesson("Step 2 of 3","Check the details",work.querySelector(".jobHelp").textContent);
      button("Show details",()=>show(work.querySelector(".jobHelp")));
    } else if (state === "recover") {
      lesson("Step 2 of 3","Your previous selection is still here","Keep the earlier files or choose a different file.");
      button("Show my options",()=>show(work.querySelector("#result button")));
    } else if (state === "settings") {
      lesson("Step 2 of 3","Check your settings",tips[i] || how);
      const size = i === 0 ? "1" : i === 4 ? "1080" : null;
      const choice = size && work.querySelector('.limits [data-value="'+size+'"]');
      if (choice) button(i === 0 ? "Use 1 MB" : "Use 1,080 pixels",()=>{
        choice.click();
        show(work.querySelector("#go"));
      });
      button("Show settings",()=>show(work.querySelector(".tableOptions, .scanStage, #controls:not([hidden])") || work));
    } else if (state === "ready") {
      lesson("Step 3 of 3","Save your copy","Press Save or Download below. Your original stays unchanged. You can find the new copy in Downloads or the folder you choose.");
      button("Show download",()=>show(work.querySelector("a[download][href]")));
    } else {
      lesson("Getting started","What to do",how);
      button("Show me",()=>show(work.querySelector("textarea, input:not([type=hidden]), .guide, #play, button") || work));
    }
    if (state !== "start") button("Start again",restart);
    if (focused) show(coach.querySelector("summary"));
    else if (state === "ready" && !result.closest("[hidden]")) result.scrollIntoView({block:"nearest"});
  }
  coach.addEventListener("toggle",update);
  watcher = new MutationObserver(update);
  watcher.observe(work,{childList:true,subtree:true,attributes:true,attributeFilter:["href","hidden"]});
  update();
}
