// One optional tip after a result. Never contact checkout on page load.
const biscuitKey = "bigyellowbutton-biscuit-after";
const day = 86400000;
function showBiscuitOptions() {
  if (location.hash === "#biscuits-support") {
    const footer = document.getElementById("biscuits-support");
    if (footer) {
      footer.open = true;
      footer.scrollIntoView({block:"nearest"});
    }
  }
}
showBiscuitOptions();
window.addEventListener("hashchange",showBiscuitOptions);
document.addEventListener("click",event=>{
  if (!event.target.closest(".biscuit-actions a")) return;
  try {
    if (localStorage.getItem(biscuitKey)!=="never")
      localStorage.setItem(biscuitKey,String(Date.now()+180*day));
  } catch {}
});
function offerBiscuit(source) {
  const options = document.querySelector("#biscuits-support .tip-options");
  if (!options || options.closest("details").open) return;
  const result = document.getElementById("result");
  if (!navigator.onLine || !result?.contains(source) ||
      !source.matches("a[download],textarea[readonly],button") ||
      document.getElementById("biscuits")) return;
  const next = localStorage.getItem(biscuitKey);
  if (next === "never" || Number(next) > Date.now()) return;
  localStorage.setItem(biscuitKey, String(Date.now() + 30 * day));
  const card = document.createElement("div");
  card.id = "biscuits";
  card.setAttribute("role","region");
  card.setAttribute("aria-labelledby","biscuit-heading");
  card.innerHTML = `<div class="biscuit-intro"><span aria-hidden="true"><img src="/icon.svg" alt="" width="52" height="52">🍪</span>
    <div><strong id="biscuit-heading">Buy Button a biscuit?</strong>
    <p>Glad I could help! A one-off tip helps keep every tool free.</p></div></div>
    <button type="button">Don’t ask again</button>`;
  card.querySelector("button").before(options.querySelector(".biscuit-actions").cloneNode(true),
    options.querySelector("small").cloneNode(true));
  card.querySelector("button").onclick = () => {
    card.remove();
    try { localStorage.setItem(biscuitKey,"never"); } catch {}
  };
  result.after(card);
  // Remove the invitation when the result is cleared or replaced.
  const observer = new MutationObserver(() => {
    if (!result.contains(source) || !card.isConnected) {
      card.remove();
      observer.disconnect();
    }
  });
  observer.observe(result.parentNode,{childList:true,subtree:true});
}
