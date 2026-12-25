// The build includes this module only on the homepage and read-only guides.
const panel = document.querySelector(".sponsor");
const unit = panel.querySelector("ins");
const footer = document.querySelector("footer");
const settings = document.createElement("button");
settings.textContent = "Privacy and cookie settings";
settings.hidden = true;
settings.onclick = () => window.googlefc.showRevocationMessage();
footer.append(settings);

let stopped = false;
let requested = false;
const fill = new MutationObserver(() => {
  if (unit.dataset.adStatus === "unfilled") panel.hidden = true;
});
function stop() {
  stopped = true;
  near.disconnect();
  fill.disconnect();
  panel.remove();
}
window.addEventListener("filesselected", stop, {once:true});
window.addEventListener("toolopen", stop, {once:true});

function consentChanged(data, success) {
  if (stopped || !panel.isConnected) return;
  settings.hidden = !(success && data?.gdprApplies === true &&
    typeof window.googlefc.showRevocationMessage === "function");
  // Wait for a definitive result. Purpose 1 covers device storage and
  // 755 is Google Advertising Products. Google also evaluates the TCF string.
  const allowed = success && (data?.gdprApplies === false ||
    (data?.gdprApplies === true && ["tcloaded","useractioncomplete"].includes(data.eventStatus) &&
     data.purpose?.consents?.[1] === true && data.vendor?.consents?.[755] === true));
  if (!allowed) {
    if (requested) stop();
    return;
  }
  if (requested || footer.clientWidth < 250) return;
  requested = true;
  panel.hidden = false;
  unit.className = "adsbygoogle";
  fill.observe(unit,{attributes:true,attributeFilter:["data-ad-status"]});
  try {
    (window.adsbygoogle = window.adsbygoogle || []).push({});
  } catch {
    stop();
  }
}

const near = new IntersectionObserver(entries => {
  if (stopped || !panel.isConnected || !entries.some(entry => entry.isIntersecting)) return;
  near.disconnect();
  const fc = window.googlefc = window.googlefc || {};
  fc.callbackQueue = fc.callbackQueue || [];
  fc.callbackQueue.push({CONSENT_API_READY: () => {
    if (!stopped) window.__tcfapi?.("addEventListener", 0, consentChanged);
  }});
  const script = document.createElement("script");
  script.async = true;
  script.crossOrigin = "anonymous";
  script.src = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client="+unit.dataset.adClient;
  script.onerror = stop;
  document.head.append(script);
}, {rootMargin:"300px 0px"});
// A filtered catalogue can bring the footer into view while the user is still choosing a tool.
document.querySelector("nav")?.addEventListener("click",stop,{once:true});
document.querySelector("input[type=search]")?.addEventListener("input",stop,{once:true});
near.observe(footer);
