// Included only in explicitly enabled builds. No identifiers or user input.
const endpoint = document.querySelector('meta[name="bigyellowbutton-counts"]').content;
function count(event) {
  if (navigator.globalPrivacyControl || navigator.doNotTrack === "1") return;
  const page = document.body.dataset.i;
  if (!/^-?\d{1,2}$/.test(page)) return;
  fetch(endpoint, {
    method: "POST", credentials: "omit", referrerPolicy: "no-referrer",
    redirect: "error", keepalive: true, body: JSON.stringify({page,event})
  }).catch(() => {});
}
count("open");
window.addEventListener("toolopen", () => count("open"));
document.addEventListener("click", e => {
  if (e.target.closest("a.download")) count("download");
});
