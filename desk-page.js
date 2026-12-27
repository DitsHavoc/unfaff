const checks=[
  ["internet","wifi","Internet","Can this browser reach Big Yellow Button?","Test connection","/fix-wifi/","Internet help"],
  ["camera","video","Camera","Allow camera access, then look for yourself in the preview.","Start camera","/webcam-test/","Open full camera test"],
  ["mic","mic","Microphone","Allow microphone access, then say hello and watch the bar.","Start microphone","/fix-sound/#mic","Microphone help"],
  ["speakers","volume-2","Speakers","Turn your volume down first. Listen for a short knock.","Play knock","/fix-sound/#silent","Sound help"],
  ["keyboard","keyboard","Keyboard","Select the button, then press a letter on your physical keyboard. Don’t type a password.","Test a key","/fix-windows/#input","Keyboard help"],
  ["mouse","mouse","Mouse or touch","Click or tap the target. This checks one press.","Press here","/fix-windows/#input","Mouse help"],
  ["browser","app-window","Browser features","See which features this page can use in your current browser.","Check features","/fix-browser/","Browser help"],
  ["storage","hard-drive","Browser storage","Estimate how much space this site may use. Your computer’s disk space is separate.","Estimate space","/fix-windows/#storage","Disk space help"]
];
export function deskPage(icon,face){
 return ["check","Check my device","Test your connection, microphone, speakers, camera, keyboard and mouse. Check browser features and storage with simple, private steps.",
 `<div class="fixIntro">${face}<p>Choose what to test. I’ll show you what happens and where to get help.</p></div>
 <p>Nothing is recorded. Camera and microphone tests stop after 20 seconds or when you leave this page.</p>
 <div id="checkSummary"><strong role="status">8 checks to choose from</strong><button type="button">Reset</button></div>
 <div id="checks">${checks.map(([id,pic,name,description,action,url,label])=>`
 <details id="${id}"><summary>${icon(pic)}<span>${name}</span><small>Try</small></summary>
 <div class="checkBody"><p>${description}</p>
 ${id==="camera"?'<video muted playsinline hidden></video>':id==="mic"?'<meter min="0" max="1" value="0" aria-label="Microphone level" hidden></meter>':""}
 <button class="runCheck">${action}</button>
 <p role="status"></p>
 <div class="verdict" hidden><button>Yes</button><button>No</button></div>
 <a href="${url}">${label} →</a></div></details>`).join("")}</div>
 <p>Helping someone else? Open a check and choose <b>Share link</b> at the top. They’ll get the same test without your results.</p>
 <a class="fixHomeLink" href="/help/">← Choose another problem</a><script type="module" src="/checks.js"></script>`];
}
