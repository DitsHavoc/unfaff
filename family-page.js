import {helpTopics} from "./help-search.js";

export function familyPage(face,walk,flows){
  return ["family","Help my family","Make a personalised link for someone who needs computer help. Preview a guide, choose larger text and share simple steps for Windows 11.",
  `<div id="family">
    <section id="makeGuide">
      <div class="fixIntro">${face}<p>Pick a problem and I’ll make a link you can send. They’ll see one step at a time.</p></div>
      <form id="guideForm" autocomplete="off">
        <label for="topic">What do they need help with?</label>
        <select id="topic" required><option value="">Choose a topic</option>${helpTopics.map(([id,title])=>`<option value="${id}">${title}</option>`).join("")}</select>
        <label for="problem">What’s happening?</label>
        <select id="problem" required disabled><option value="">Choose a topic first</option></select>
        <p id="fullChoice" hidden></p>
        <label for="greeting">Who’s it for? <small>Optional</small></label>
        <input id="greeting" placeholder="Mum, Dad or a first name" maxlength="24" aria-describedby="nameHint">
        <p id="nameHint">Anyone with the link can read this name. Leave it blank for a simple hello.</p>
        <label for="reminder">Add a reminder</label>
        <select id="reminder">
          <option value="pace">Take your time</option>
          <option value="phone">Read along on your phone</option>
          <option value="together">Call me first</option>
          <option value="pause">Tell me where you stop</option>
        </select>
        <label class="bigCheck"><input type="checkbox" id="bigger" checked> Use larger text</label>
        <p>These guides are for Windows 11, including Chrome and Edge. No sign-in or remote access.</p>
        <button class="familyGo">Preview their guide →</button>
      </form>
    </section>
    <div id="badGuide" hidden><div class="fixIntro">${face}<p>This link looks incomplete. Ask for a fresh link or choose the problem yourself.</p></div><a class="fixEntry" href="/help/">Choose a problem →</a><a class="fixHomeLink" href="/family/">Make a new link</a></div>
    <section id="sendGuide" hidden>
      <b>Preview · Try the steps below</b>
      <div class="familyControls"><button id="sendLink" class="familyGo">Share guide</button><button id="copyGuide">Copy link</button><button id="editGuide">Edit</button></div>
      <label id="manualCopy" hidden>Copy this link <input readonly id="guideURL"></label>
      <p role="status" id="shareResult"></p>
    </section>
    <section id="receiveGuide" hidden>
      <div id="welcome">
        <div class="fixIntro">${face}<div><strong id="salutation" tabindex="-1"></strong><p id="personalTip"></p></div></div>
        <div class="familyCard">
          <b id="platform"></b>
          <h2 id="taskName"></h2>
          <p id="howMany"></p>
          <button id="begin" class="familyGo">Let’s start →</button>
        </div>
        <p class="familyNote">You’re in control. Nobody can see your screen or follow your progress through this link.</p>
      </div>
      ${walk}
      <button id="resizeGuide" aria-pressed="false">Use larger text</button>
    </section>
    ${flows}
  </div><script type="module" src="/family.js"></script>`];
}
