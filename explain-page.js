import {messageBox} from "./message-box.js";

export function explainPage(face){
  return ["explain","Explain this to me","Read a screenshot or paste an error message. Get common Windows settings, warnings and browser errors explained in plain English, with steps to try.",
  `<div id="explain">
    <div class="fixIntro">${face}<p>Show me the message you’re stuck on. I’ll look for familiar words and suggest what to try.</p></div>
    ${explainReader()}
    <p>I recognise common English messages and settings, mostly for Windows, Chrome and Edge. I can’t see your live screen or tell which switches are on. No settings are changed.</p>
    <a href="/scam-check/" class="fixEntry scamLink"><span><b>Worried it’s a scam?</b>Check a message or link →</span></a>
    <a class="fixHomeLink" href="/help/">← All help</a>
  </div><script type="module" src="/explain.js"></script>`];
}

export function explainReader(){
  return `${messageBox("Or type or paste the words on screen","Explain this",["Printer offline","Browser warning","Display settings"])}
    <section id="findings" hidden aria-labelledby="outcome">
      <h2 id="outcome" tabindex="-1"></h2>
      <p id="meaning"></p>
      <div id="signs"></div>
      <button id="another">Clear and start again</button>
    </section>`;
}
