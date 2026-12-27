import {familyPage} from "./family-page.js";
import {explainPage} from "./explain-page.js";
import {scamPage} from "./scam-page.js";
import {deskPage} from "./desk-page.js";
import {helpTopics} from "./help-search.js";
const ms="https://support.microsoft.com/en-gb/", win=ms+"windows/", edge=ms+"edge/", chrome="https://support.google.com/chrome/answer/";
const performance=win+"experience/performance-optimization/tips-to-improve-pc-performance-in-windows";
const print=win+"hardware/printer/", printer=print+"troubleshooting-offline-printer-problems-in-windows";
const wifi=win+"experience/connectivity-networking/fix-wi-fi-connection-issues-in-windows";
const audio=win+"hardware/audio/fix-sound-or-audio-problems-in-windows";
const display=win+"hardware/display-graphics/";
const printers="Open Start → Settings → Bluetooth & devices → Printers & scanners.";
const power=["power","Check the printer","Wake the printer. Check for a warning, an empty paper tray or an open cover. If it looks ready, try one page."];
const connect=["cable","Check the connection","For USB, check both ends of the cable. For wireless printing, compare the network name on the printer with the one on your PC. They should normally match."];
const add=["printer","Look for the printer",printers+" If yours is missing, choose Add device and select your printer when it appears."];
const printHelp=["settings","Run the printer check","Open Start, type Get Help and open the Get Help app. Search for printer troubleshooter. Follow its checks, then try one page."];
const output=["headphones","Choose where sound should play","Open Settings → System → Sound. Under Output, choose your speakers or headphones. A monitor may have taken over. Start with a low volume.","speaker-test","Test my speakers"];
const network=["wifi","Check the Wi-Fi switch","Select the network symbol by the clock. Turn off Airplane mode and turn on Wi-Fi. Choose your usual network and connect."];
const netHelp=["settings","Run the connection check","Open Start and search for Get Help. In the app, run the Network and Internet troubleshooter. If it can’t connect, continue below."];
const range=["router","Check the signal","Try the same site nearer the router. If it works there, distance or walls may be weakening the signal."];
const devices=["monitor","Try another device","Open the same page on a phone on the same Wi-Fi with mobile data off. If both devices fail on several sites, check your provider’s service status using mobile data."];
const store=["hard-drive","Check what is taking up space","Open Settings → System → Storage. Let the categories load. Open the largest one to see what is using the space."];
const popups=[edge+"block-pop-ups-in-microsoft-edge",chrome+"95472"];
const cases={
 printer:{
  offline:[printer,power,connect,printHelp],
  queue:[print+"fix-print-job-stuck-in-queue-errors-in-windows",["printer","Check the destination","Press Ctrl + P in the document. Choose your actual printer instead of Print to PDF. If you already sent the job, check the queue before printing again."],["printer","Check the waiting jobs",printers+" Select your printer → Open print queue. Only cancel your own stuck job if you can resend it. Wait for it to disappear before trying again."],power,printHelp],
  connect:[printer,connect,add,printHelp],
  quality:[print+"fix-poor-print-quality-in-windows-blurry-faded-or-streaked-prints",["printer","Check paper and ink","Match the loaded paper to the type and size in the print settings. Check the ink or toner level."],["settings","Check print quality","Open Printer preferences from the print window. Change Draft or Economy to Normal. Try one page."],["printer","Try a test page",printers+" Choose your printer and Print test page. If this also looks wrong, check the maker’s maintenance instructions."]],
  unsure:[printer,power,connect,add,printHelp]
 },
 wifi:{
  offline:[wifi,network,devices,netHelp],
  slow:[wifi,["wifi","Compare two websites","Pause large downloads you control. Try two different sites. A slow result from just one site may be a problem at their end.","speed-test","Estimate download speed"],range,devices,netHelp],
  drops:[wifi,range,devices,netHelp],
  missing:[wifi,network,range,["router","Look on another device","Check the Wi-Fi list on a phone nearby. If the name is missing on both, check the router has power. Avoid the factory reset button."],netHelp]
 },
 sound:{
  silent:[audio,["volume-2","Start with the volume","Select the speaker by the clock. Start low. If muted, unmute and gently raise the volume while playing something familiar."],output,["settings","Check the app","Go to Settings → System → Sound → Volume mixer. Check the app’s own volume and mute button."]],
  app:[audio,["volume-2","Check the player and tab","Check the video’s speaker icon. Right-click the browser tab. If you see Unmute tab or Unmute site, choose it."],["settings","Check Volume mixer","While the app plays, open Settings → System → Sound → Volume mixer. Find the app and gently raise its volume."],output],
  bluetooth:[win+"hardware/bluetooth/pair-a-bluetooth-device-in-windows",["headphones","Make the headphones visible","Charge them and switch on pairing mode using their instructions. Disconnect them from your phone if they connect automatically."],["settings","Pair with the PC","Open Settings → Bluetooth & devices. Turn Bluetooth on. Choose Add device → Bluetooth and select your headphones. If already listed, try Connect."],output],
  mic:[win+"hardware/drivers/fix-microphone-problems",["headphones","Check mute","Check your headset switch and the microphone icon in the call. Unmute only when ready to be heard."],["volume-2","Choose the microphone","Open Settings → System → Sound → Input. Pick the microphone you use, speak and look for the level moving. Choose the same microphone in your call app.","microphone-test","Test my microphone"],["settings","Check access","In Settings → Privacy & security → Microphone, check access for the app you trust. For browser calls, check the site permission beside the address too."]]
 },
 browser:{
  warning:[ms+"support/protect-yourself-from-online-scams-and-attacks",["shield-alert","Don’t call the number","Avoid buttons inside the warning. Don’t install anything or grant access. If you shared details or granted access, use a trusted device to contact your bank or IT support now."],["app-window","Close the warning safely","With the warning tab selected, press Ctrl + W. If it won’t close, Alt + F4 closes the window and may lose unsaved work. Avoid reopening those tabs."],["shield-alert","Check the device","Use Windows Security → Virus & threat protection → Scan options → Full scan. If alerts appear outside the browser, check website notification permissions too."]],
  notifications:[[edge+"manage-website-notifications-in-microsoft-edge",chrome+"3220216"],["bell","Find the site in settings","Chrome → Settings → Privacy and security → Site settings → Notifications. In Edge, open Settings → Privacy, search, and services → Site permissions → All sites."],["bell","Block the sender","Find the site named on the alert. In Chrome open the menu beside it and choose Block. In Edge expand the site, choose See more if needed, then set Notifications to Block."]],
  popups:[popups,["app-window","Find pop-up controls","In Chrome or Edge, open the three-dot menu → Settings. Search settings for Pop-ups and redirects. Open that result."],["shield-alert","Block pop-ups","Choose the option to block pop-ups. Remove unwanted entries from the allowed list. Alerts by the clock may be website notifications instead."]],
  allow:[popups,["app-window","Check the site address","Only allow pop-ups on a site you trust. In Chrome or Edge, open Settings and search for Pop-ups and redirects."],["settings","Add just that site","Under sites allowed to send pop-ups, choose Add, enter the full trusted site address and reload that page. Leave blocking on elsewhere."]],
  cookies:[[edge+"manage-cookies-in-microsoft-edge-view-allow-block-delete-and-use",chrome+"95647"],["app-window","Find the site data","Removing cookies can sign you out and clear saved work. Save first. Chrome → Settings → Privacy and security → Third-party cookies → See all site data and permissions. In Edge Settings search for See all cookies and site data."],["settings","Remove only the intended site","Search the list for its web address. Check the name carefully. If ready to sign in again, use the delete button for that entry only and reload the site."]],
  default:[win+"apps/change-default-apps-in-windows",["settings","Find your preferred browser","Open Start → Settings → Apps → Default apps. Search for the browser you want and select it."],["app-window","Choose your default","Select Set default if available. Open a web link to check. If needed, choose your preferred browser for HTTP and HTTPS individually."]],
  zoom:[[ms+"accessibility/edge/accessibility-features-in-microsoft-edge",chrome+"96810"],["keyboard","Reset the web page","In the affected tab hold Ctrl and press 0 (zero) to restore default zoom. On a Mac use Command + 0."],["app-window","Adjust one step at a time","Open the browser’s three-dot menu. Beside Zoom choose minus to shrink or plus to enlarge. Check the page after each change."]],
  site:[wifi,["app-window","Try another site","If several sites fail, try the Wi-Fi guide. If only one fails, check its address and try it in a private window.","fix-wifi","Wi-Fi help"],["app-window","Try a fresh copy","Save any unfinished work. In the affected tab press Ctrl + Shift + R to reload. If that fails, try clearing just the cached files.","clear-cache","How to clear the cache"]]
 },
 windows:{
  slow:[performance,["app-window","Give the computer less to do","Save your work. Close unused apps and browser tabs. Try the slow task again."],["monitor","See what is busy","Press Ctrl + Shift + Esc to open Task Manager. In Processes select CPU or Memory to spot heavy use. Save work in familiar unused apps and close those apps normally."],store,["power","Give Windows a fresh start","Save your work. Open Start → Power → Restart. After signing in, try the task again."]],
  storage:[performance,store,["hard-drive","Review temporary files","In Storage, open Temporary files. Read each description. Leave Downloads, Recycle Bin and anything you’re unsure about unticked. Only remove items you know are disposable. This can’t always be undone."]],
  startup:[performance,["settings","Choose what opens at sign-in","Open Settings → Apps → Startup. Switch off a recognised app you don’t need at sign-in. Leave security, accessibility and unfamiliar items alone. Check at your next sign-in."],["settings","Check the app’s own settings","Look for Launch at startup or Start with Windows in the app’s settings. Turn that option off. Leave managed work apps to your IT team."]],
  updates:[win+"experience/windows-update-troubleshooter",["settings","Check Windows Update","If Windows is installing an update, keep the PC plugged in and let it finish. Don’t force it off. If you can reach the desktop, open Settings → Windows Update and check for an error or a pending restart."],["settings","Check for updates","If nothing is running, select Check for updates. Save work before any requested restart. Write down any error code."],["settings","Try the update troubleshooter","Open Settings → System → Troubleshoot → Other troubleshooters. Next to Windows Update choose Run, then follow Get Help."]],
  display:[display+"how-to-use-multiple-monitors-in-windows",["cable","Check screen and cable","Check the screen has power, both ends of the cable fit snugly and the monitor input matches its socket, such as HDMI 1."],["monitor","Choose how to use both screens","Press Windows key + P. Choose Extend for extra workspace or Duplicate for the same picture on both."],["settings","Ask Windows to look again","Go to Settings → System → Display → Multiple displays → Detect."]],
  text:[display+"change-your-screen-resolution-and-layout-in-windows",["monitor","Make text easier to read","For larger text, open Settings → Accessibility → Text size. Move the slider, check the sample and choose Apply. For resolution, continue below."],["settings","Check the screen resolution","Go to Settings → System → Display and select the screen. Under Display resolution, try the recommended option. Revert if it looks worse."]],
  extensions:[win+"experience/storage-filemanagement/common-file-name-extensions-in-windows",["keyboard","Open File Explorer","Press Windows key + E. Open a folder with some documents."],["settings","Show the endings","Choose View → Show → File name extensions. Look for endings like .docx or .jpg. Changing an ending won’t convert a file."]],
  frozen:[performance,["app-window","Give the app a moment","Large files can take time. Try Alt + Tab to check for a hidden question from the app. Save work in other programs."],["keyboard","Close only the frozen app","Only if you accept losing unsaved work in that app, press Ctrl + Shift + Esc. In Task Manager select the unresponsive app you recognise, then End task. Leave unfamiliar processes alone."]],
  input:[win+"hardware/input-devices/mouse-and-keyboard-problems",["cable","Check power and connection","Check batteries and the power switch. For a wired device unplug its USB cable and reconnect directly to a different USB port."],["keyboard","Check the keyboard","Try a few keys in a blank document. Don’t type a password.","keyboard-test","Test keys"],["mouse-pointer-click","Check the mouse","Try a different surface or a spare mouse. If a spare works, the original device or its connection may be the problem.","mouse-test","Test mouse buttons"]]
 }
};

const handoff={
 printer:"Note your printer model and the message on its screen. Contact its maker or your IT team. Avoid sending the same job repeatedly.",
 wifi:"If several devices fail, contact your broadband provider. If just this PC fails, tell your IT team which networks you tried.",
 browser:"Note the browser name and what happened. Ask someone you trust or your IT team. Never use a support number from a pop-up.",
 sound:"Tell support which device you chose and whether the problem happens in more than one app.",
 windows:"Note the exact error and ask your IT team or Microsoft for help. Keep a backup of important files before any repair."
};
export function helpPages(icon,tools){
 const face='<img src="/icon.svg" alt="" width="62" height="62">';
 const pages=[["help","Help! Something’s wrong","Get step-by-step help for common Windows 11, printer, internet, sound and browser problems.",
  `<div class="fixIntro">${face}<p>What’s giving you trouble? I’ll walk you through it one step at a time.</p></div>
  <form id="deskForm"><label for="issue">Describe the problem in your own words</label>
  <input type="search" id="issue" autocomplete="off" placeholder="It’s too slow"><button>Find help</button></form>
  <div id="guideMatch" aria-live="polite" hidden></div>
  <script type="application/json" id="deskTools">${JSON.stringify(tools)}</script><script type="module" src="/desk.js"></script>
  <a class="fixEntry" href="/check/">${icon("monitor-check")}<span><b>Check my device</b>Test the internet, camera, sound and more</span>${icon("arrow-right")}</a>
  <a href="/explain/" class="fixEntry explainLink">${icon("message-circle-question")}<span><b>Explain this to me</b>Understand an error, warning or setting</span>${icon("arrow-right")}</a>
  <a href="/scam-check/" class="fixEntry scamLink">${icon("shield-question")}<span><b>Is this a scam?</b>Check a screenshot, message or link</span>${icon("arrow-right")}</a>
  <a href="/guides/" class="fixEntry">${icon("book-open")}<span><b>Email, Office and files</b>Follow a step-by-step guide</span>${icon("arrow-right")}</a>
  <a href="/family/" class="familyEntry">${icon("heart-handshake")}<span>Help my family</span> <span>Send a step-by-step guide →</span></a>
  <h2 id="topics">Or choose a problem</h2>
  <div class="fixChoices">${helpTopics.map(([key,title,pic])=>`<a href="/fix-${key}/">${icon(pic)}${title}</a>`).join("")}</div>
  <p>For Windows 11, Chrome and Edge on a computer. You control every change. I can’t see your screen or change your settings.</p>`]];
 const walk=`   <div id="walk" hidden><div class="fixIntro">${face}<div><b id="progress"></b><h2 tabindex="-1"></h2></div></div><div id="instruction"></div>
   <div id="answers"><button id="worked">That worked!</button><button id="again">Still not working</button></div>
   <div class="fixNav"><button id="previous">← Back</button><button id="resetFix">Start again</button></div></div>
`;
 const allFlows=[];
 for(const [key,title,pic,,paths] of helpTopics){
  const choices=paths.map(([id,label])=>`<a href="#${id}">${icon(pic)}${label}</a>`).join("");
  const flows=paths.map(([id,label])=>{
   const [ref,...steps]=cases[key][id];
   const links=[ref].flat().map(url=>`<a target="_blank" rel="noopener noreferrer" href="${url}">${url.includes("google")?"Google":"Microsoft"} support ↗</a>`).join(" ");
   return `<template data-topic="${key}" data-flow="${id}" data-label="${label}">
    ${steps.map(([art,heading,body,tool,text])=>`<section class="fixStep">${icon(art)}<h3>${heading}</h3><p>${body}</p>${tool?`<a href="/${tool}/" target="_blank" rel="noopener">${text} ↗</a>`:""}</section>`).join("")}
    <section class="fixEnd"><h3>Let’s get more help</h3><p>${handoff[key]}</p>${links}</section>
    <section class="fixWin"><h3>Glad that worked!</h3><p>${id==="warning"?"Closing a warning doesn’t confirm your device is safe. If you shared details or installed software, contact your bank or IT support from a trusted device.":"Try the original task once more. You can stop here if everything works."}</p></section></template>`;
  }).join("");
  allFlows.push(flows);
  pages.push(["fix-"+key,title+" help", "Step-by-step checks for "+title.toLowerCase()+" problems. "+paths.slice(0,2).map(r=>r[1]).join(". ")+".",
   `<div id="fixHome"><p>${key==="browser"?"Chrome and Edge on Windows 11":"Windows 11"} · Choose the closest match.</p><div class="fixChoices">${choices}</div></div>
   ${walk}<a id="familyShortcut" href="/family/#make/${key}" class="familyShortcut">Personalise this guide for someone →</a>
   <a href="/help/" class="fixHomeLink">← All problems</a>${flows}<script type="module" src="/help.js"></script>`]);
 }
 pages.push(familyPage(face,walk,allFlows.join("")),deskPage(icon,face),scamPage(face),explainPage(face));
 return pages;
}
