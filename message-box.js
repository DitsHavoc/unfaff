export function messageBox(label,action,examples){
  return `  <section class="messageBox">
    <div id="shotArea">
      <input type="file" id="shotFile" accept="image/png,image/jpeg,image/webp" hidden>
      <button id="pickShot"><svg aria-hidden="true" width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="2"/><path d="m4 18 5-5 3 3 4-5 5 6"/></svg>Choose a screenshot</button>
      <p>Or drop or paste an image here. We’ll read the words on your device.</p>
      <p id="readStatus" role="status"></p>
      <button id="stopRead" hidden>Cancel</button>
      <details id="shotReview" hidden><summary>Compare with your screenshot</summary><img alt="Your selected screenshot"></details>
    </div>
    <label for="message">${label}</label>
    <p id="redact">Remove names, passwords, codes and bank details first. English messages work best.</p>
    <textarea id="message" rows="4" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" translate="no" aria-describedby="redact privacyNote" placeholder="Paste here or try an example below"></textarea>
    <p id="privacyNote">Checked on this device. We don’t upload or save your message or image. Links stay closed.</p>
    <div class="scanActions"><button id="inspect">${action}</button><button id="erase">Clear</button></div>
    <p id="inputError" role="alert"></p>
    <div id="samples"><b>Try an example</b>${examples.map(name=>`<button>${name}</button>`).join("")}</div>
  </section>
`;
}
