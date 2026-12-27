// One optional tip after a result. Never contact checkout on page load.
function offerBiscuit(source, links) {
  const result = document.getElementById("result");
  if (!navigator.onLine || !result?.contains(source) ||
      !source.matches("a[download],textarea[readonly],button") ||
      document.getElementById("biscuits")) return;
  const key = "bigyellowbutton-biscuit-after";
  const next = localStorage.getItem(key);
  if (next === "never" || Number(next) > Date.now()) return;
  const day = 86400000;
  localStorage.setItem(key, String(Date.now() + 30 * day));
  const card = document.createElement("div");
  card.id = "biscuits";
  card.setAttribute("role","region");
  card.setAttribute("aria-labelledby","biscuit-heading");
  card.innerHTML = `<div class="biscuit-intro"><span aria-hidden="true"><img src="/icon.svg" alt="" width="52" height="52">🍪</span>
    <div><strong id="biscuit-heading">Buy Button a biscuit?</strong>
    <p>Glad I could help! A one-off tip helps keep every tool free.</p></div></div>
    <div class="biscuit-actions"></div>
    <small></small><button type="button">Don’t ask again</button>`;
  const stripe = links.length === 3;
  card.querySelector("small").textContent = stripe
    ? "Pay by card in a new tab. No Stripe account needed. SprueMate may appear on your statement."
    : "Buy Me a Coffee opens in a new tab.";
  links.forEach((url,i) => {
    const link = document.createElement("a");
    link.href = url;
    link.target = "_blank";
    link.rel = "noopener noreferrer nofollow";
    link.textContent = stripe ? ["£1","£3","£5"][i] : "Leave a tip ↗";
    link.setAttribute("aria-label", stripe ? "Tip "+link.textContent+" once via Stripe in a new tab" : "Open Buy Me a Coffee in a new tab");
    link.onclick = () => {
      try { localStorage.setItem(key,String(Date.now()+180*day)); } catch {}
    };
    card.querySelector(".biscuit-actions").append(link);
  });
  card.querySelector("button").onclick = () => {
    card.remove();
    try { localStorage.setItem(key,"never"); } catch {}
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
