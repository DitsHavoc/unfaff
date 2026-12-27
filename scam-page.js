export function scamPage(face){
  return ["scam-check","Is this a scam?","Check a suspicious screenshot, text, email or link for warning signs on your device. Learn what to do if you clicked, paid or shared details.",
  `<div id="scam">
  <div class="fixIntro">${face}<p>Let’s take a look together. Leave the link unopened and don’t reply just yet.</p></div>
  <details id="recovery"><summary>Already clicked, paid or shared details?</summary>
    <p><b>Paid or shared banking details?</b> Contact your bank immediately using the number on your card or the official banking app. If someone has access to your device, use a different trusted device.</p>
    <p><b>Shared a password or sign-in code?</b> Use a trusted device to go directly to the real service. Change the password wherever you used it, sign out other sessions and turn on two-step verification. Contact the provider if you’re locked out.</p>
    <p><b>Opened a link?</b> Close the page. If you downloaded anything, leave it unopened. Run a full antivirus scan. If someone is controlling your device, disconnect it from the internet and get trusted technical help.</p>
    <p>For a work or school device, tell your IT team straight away.</p>
    <a href="https://www.ncsc.gov.uk/section/respond-recover/phishing" rel="noreferrer">Get recovery advice from the UK National Cyber Security Centre ↗</a>
  </details>
  <section class="messageBox">
    <div id="shotArea">
      <input type="file" id="shotFile" accept="image/png,image/jpeg,image/webp" hidden>
      <button id="pickShot"><svg aria-hidden="true" width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="2"/><path d="m4 18 5-5 3 3 4-5 5 6"/></svg>Choose a screenshot</button>
      <p>Or drop or paste an image here. We’ll read the words on your device.</p>
      <p id="readStatus" role="status"></p>
      <button id="stopRead" hidden>Cancel</button>
      <details id="shotReview" hidden><summary>Compare with your screenshot</summary><img alt="Your selected screenshot"></details>
    </div>
    <label for="message">Paste a text, email or web address</label>
    <p id="redact">Remove names, passwords, codes and bank details first. English messages work best.</p>
    <textarea id="message" rows="4" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" translate="no" aria-describedby="redact privacyNote" placeholder="Paste here or try an example below"></textarea>
    <p id="privacyNote">Checked on this device. We don’t upload or save your message or image. Links stay closed.</p>
    <div class="scanActions"><button id="inspect">Check for warning signs</button><button id="erase">Clear</button></div>
    <p id="inputError" role="alert"></p>
    <div id="samples"><b>Try an example</b><button>Parcel text</button><button>Family message</button><button>Bank email</button></div>
  </section>
  <section id="findings" hidden aria-labelledby="outcome">
    <h2 id="outcome" tabindex="-1"></h2>
    <p id="caution"></p>
    <p><b>Check separately.</b> Open the official app yourself or call a number you already trust. Avoid links, attachments and contact details in the message.</p>
    <ul id="signs"></ul>
    <button id="another">Clear and check another</button>
  </section>
  <details id="reporting"><summary>How to report a scam in the UK</summary>
    <p>Forward a suspicious text to <b>7726</b> for free. Forward a suspicious email to <b>report@phishing.gov.uk</b>.</p>
    <p><a href="https://www.gov.uk/report-suspicious-emails-websites-phishing" rel="noreferrer">Report a suspicious website or message via GOV.UK ↗</a></p>
    <p>If you’ve lost money or been hacked, contact <a href="https://www.reportfraud.police.uk/" rel="noreferrer">Report Fraud ↗</a> in England, Wales or Northern Ireland. In Scotland, contact <a href="https://www.scotland.police.uk/" rel="noreferrer">Police Scotland ↗</a>.</p>
  </details>
  <p>These checks use simple patterns. They can miss scams or flag genuine messages. We can’t verify who sent a message, look up a site’s reputation or scan attachments.</p>
  <a class="fixHomeLink" href="/help/">← All help</a></div><script type="module" src="/scam.js"></script>`];
}
