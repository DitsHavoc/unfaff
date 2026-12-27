import {startReader} from "./message-reader.js";

// Match whole phrases against normalised OCR. Safety prompts take precedence
// over ordinary settings and links can only come from this local catalogue.
const topics=[
  [/\b(?:call|contact|dial) (?:us |our |microsoft |windows |apple |technical |tech )*(?:support|toll free|helpline)|computer (?:has been |is )?(?:blocked|infected)|virus detected.{0,80}(?:call|phone)|do not (?:shut down|close this window).{0,70}(?:support|call)/,
   "A warning asking you to call","A frightening pop-up with a phone number can be a fake support alert. It can’t prove your device is infected.","Don’t call, pay or allow remote access. If it’s in a browser tab, close that tab with Ctrl + W on Windows.","/fix-browser/#warning","Close a suspicious warning"],
  [/connection (?:is )?not private|connection isn t private|err cert |ssl certificate error|certificate (?:has expired|is not trusted|is invalid)|potential security risk ahead/,
   "A website identity warning","Your browser can’t confirm it has a secure connection to the intended site.","Leave the page. Check the web address and your device’s date and time. Don’t bypass the warning or enter details."],
  [/windows protected your pc|smartscreen prevented|unrecognised app|unrecognized app|dangerous download|deceptive site ahead|site ahead contains/,
   "A browser or Windows safety warning","Your device is warning that a download, app or site could be risky or unfamiliar.","Go back or cancel. If you need the app, check with the publisher or your IT team before opening anything."],
  [/user account control|allow this app to make changes|allow this program to make changes/,
   "Permission to change your device","Windows is asking whether a program can make changes with extra permissions.","Choose No if you weren’t expecting this. If you started an installation, check the app and publisher before deciding."],
  [/bitlocker recovery|enter (?:the |your )?recovery key/,
   "A drive recovery key","Windows needs a recovery key to open a protected drive. This is different from a sign-in PIN.","Don’t share the key here. On a trusted device, check the Microsoft account used to set up the computer, or ask your work or school IT team. Avoid resetting the drive."],
  [/your (?:pc|device) ran into a problem|stop code|blue screen of death|critical process died|inaccessible boot device/,
   "Windows stopped unexpectedly","Windows ran into a serious problem and may restart. The stop code is a clue to what happened.","Write down the stop code. Let Windows restart. If this keeps happening, give the code to trusted technical support."],
  [/\b0x80070070\b|low disk space|not enough (?:free |disk |storage )*space|disk (?:is )?full|running out of (?:disk |storage )?space/,
   "There isn’t enough space","The drive may be too full to save a file or finish an installation.","Open Settings → System → Storage to see what is using space. Check files carefully before removing anything.","/fix-windows/#storage","Find space on the computer"],
  [/\b0x80070005\b|access (?:is )?denied|you (?:do not|don t) have permission|permission denied|administrator permission/,
   "Access was refused","Your account or the app doesn’t have permission to complete that action.","Check you’re using the right account. For a shared file, ask its owner for access. Avoid changing security settings."],
  [/\b(?:printer|printing)\b.{0,60}\boffline\b|offline printer/,
   "The printer appears offline","Your computer can’t reach the selected printer. The printer may still be switched on.","Check its screen for an error. Check the cable or make sure both devices use the same network.","/fix-printer/#offline","Get the printer online"],
  [/print queue|print job|error printing|printing paused/,
   "The print queue","This is the list of documents waiting to print. One stuck job can hold up the rest.","Check the first job for an error before pressing Print again.","/fix-printer/#queue","Check the print queue"],
  [/no internet|err internet disconnected|you re offline|you are offline|connected without internet/,
   "Unable to get online","A computer can connect to a router even when the router can’t reach the internet.","Try another website. Then try the same Wi-Fi on a second device to see whether the connection is the problem.","/fix-wifi/#offline","Check the connection"],
  [/dns probe|err name not resolved|server ip address could not be found|site can t be reached|site can t be found|err connection (?:refused|reset|timed out)|can t reach this page/,
   "The browser can’t reach a website","The browser couldn’t find or connect to the site. A mistyped address or a temporary connection problem can cause this.","Check the spelling of the address. If other sites work, try this one again later.","/fix-browser/#site","Troubleshoot one website"],
  [/\b(?:http |error |status code )?404 (?:not found|page not found)|\b(?:error|http|http error) 404\b|^404$|page (?:was )?not found/,
   "The page wasn’t found","The website answered, but it couldn’t find that page. The link might be old.","Go to the site’s homepage using a trusted address and search for the page there."],
  [/\b403 forbidden\b|\b(?:error|http) 403\b|^403$/,
   "The website refused access","The website is reachable but won’t show this page to you.","Check that you’re signed into the right account on the official website. Ask the page owner if you need access."],
  [/too many requests|\b(?:http|error) 429\b|^429$/,
   "Too many requests","The service is temporarily limiting how often it can be used.","Wait for the time shown before trying again. Repeatedly refreshing can prolong the wait."],
  [/\b(?:error|http) (?:500|502|503|504)\b|^(?:500|502|503|504)$|bad gateway|service unavailable|internal server error|gateway timeout/,
   "The website is having trouble","A server couldn’t finish your request. This is often a problem at the website’s end.","Try later. If you were paying, check for a receipt or order confirmation before trying again."],
  [/file (?:is )?too large|attachment (?:is )?too (?:large|big)|exceeds (?:the )?(?:maximum |allowed )?(?:file |size )?limit|maximum file size|413 payload too large/,
   "There’s a file size limit","The service limits the size of a file you can attach or send.","Look for a limit in KB or MB. Keep your original and make a smaller copy to fit.","/email-large-files/","Ways to send large files"],
  [/file (?:is )?in use|open in another (?:program|app)|being used by another process|locked for editing/,
   "Another program has the file open","A program or another person may be using the file, so it can’t be changed just now.","Save your work, close the file in other apps and try again. For a shared document, check with the other person."],
  [/file not found|cannot find the file|could not find (?:this |the )?file|can t find the file/,
   "The file wasn’t found","An app or shortcut is looking for a file that may have moved or been renamed.","Search for the file by name in File Explorer. Check that any external drive containing it is connected."],
  [/unsupported file (?:type|format)|file format (?:is )?not supported|can t open this file|choose an app to open|how do you want to open this file/,
   "An app needs to recognise this file","The app may not support this type of file, or Windows may need you to choose an app.","Check the letters after the final dot in the filename. If you don’t recognise the sender, leave it closed.","/fix-windows/#extensions","Show file types"],
  [/not responding|program has stopped working|app has stopped working/,
   "An app has stopped responding","The program is busy or stuck. Closing it could lose unsaved work.","Wait a minute first. If you can, save work in your other programs.","/fix-windows/#frozen","Help with a frozen app"],
  [/windows update.{0,80}(?:failed|error|retry)|updates failed|couldn t complete the updates|install error 0x/,
   "An update didn’t finish","Windows couldn’t complete an update. The error code may help explain why.","Note the code, check your connection and free space, then use Windows Update to retry when available.","/fix-windows/#updates","Check Windows Update"],
  [/restart required|restart pending|working on updates|updates are underway|windows update/,
   "Windows updates","Windows uses this screen to show available updates, progress and any restart needed.","If an update is installing, keep the device plugged in and let it finish. Save your work before an offered restart.","/fix-windows/#updates","Understand Windows Update"],
  [/no audio (?:output )?device|no output devices found|audio services not responding|no sound device/,
   "No sound output detected","Windows can’t find a speaker or headphones it can use.","Check the cable or Bluetooth connection and choose the correct output under Settings → System → Sound.","/fix-sound/#silent","Check sound output"],
  [/microphone access|camera access|use your (?:camera|microphone)|(?:camera|microphone) (?:is )?(?:blocked|disabled|in use)|allow apps to access your (?:camera|microphone)/,
   "Camera or microphone access","These permissions decide whether a site or app may see or hear you.","If the request is unexpected, decline it. For a call you started, check the site name and allow only the device you need.","/check/","Test the camera or microphone"],
  [/send (?:you )?notifications|show notifications|notification permissions|allow notifications/,
   "Website notifications","A site wants to show alerts on your device, even when you’re looking at something else.","Choose Block if you don’t want updates. You can change the decision later.","/fix-browser/#notifications","Stop unwanted notifications"],
  [/display resolution|scale and layout|multiple displays|night light|extend these displays|duplicate these displays/,
   "Display settings","Scale changes how big words and icons look. Resolution controls the amount of detail. Duplicate shows the same screen twice and Extend gives you more space.","For bigger words, try increasing Scale one step. Keep the recommended resolution unless you have a reason to change it.","/fix-windows/#text","Adjust the display"],
  [/storage sense|temporary files|storage settings|cleanup recommendations/,
   "Storage settings","This screen shows what takes up space. Storage Sense can automatically remove certain files.","Review the cleanup options carefully, especially Downloads and the Recycle Bin, before switching anything on.","/fix-windows/#storage","Check storage"],
  [/startup apps|startup impact|apps at startup/,
   "Apps that start automatically","These apps can open when you sign in. Turning off automatic start leaves the app installed.","Only change apps you recognise. Leave security and work software alone.","/fix-windows/#startup","Review startup apps"],
  [/default apps|set default|default browser/,
   "Default apps","A default app opens automatically when you follow a link or open a particular type of file.","Choose an app you recognise for the file type or link you want to open.","/fix-browser/#default","Choose a browser"],
  [/volume mixer|choose (?:your |a )?(?:sound )?(?:output|input) device|choose where to play sound/,
   "Sound settings","Output is where you hear sound. Input is the microphone. The mixer controls the volume for individual apps.","Pick the speakers or headphones you are using. Start at a low volume and test them.","/check/#speakers","Test the speakers"],
  [/bluetooth (?:and )?devices|pair a device|bluetooth pairing|add a bluetooth device/,
   "Bluetooth pairing","Pairing links a nearby wireless device to your computer.","Only accept a pairing request you started. Check the device name and compare any numbers shown on both devices.","/fix-sound/#bluetooth","Connect Bluetooth headphones"]
];

const examples=["Printer status: Offline","Your connection is not private. NET::ERR_CERT_DATE_INVALID","System > Display. Scale and layout. Display resolution (Recommended)"];
const $=id=>document.getElementById(id);
function helpLink(href,label){
  const link=document.createElement("a");
  link.className="fixEntry";
  link.href=href;
  link.textContent=label+" →";
  if($("findings").closest("dialog")){
    link.target="_blank";
    link.rel="noopener";
    link.textContent+=" (new tab)";
  }
  return link;
}
function showStep(topic,container){
  const [,title,meaning,action,href,label]=topic;
  $("outcome").textContent=title;
  $("meaning").textContent=meaning;
  const heading=document.createElement("h3"),step=document.createElement("p");
  heading.textContent="What to try";
  step.textContent=action;
  container.replaceChildren(heading,step);
  if(href) container.append(helpLink(href,label));
}
startReader(examples,raw=>{
  const text=raw.normalize("NFKC").toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
  const matches=topics.filter(([pattern])=>pattern.test(text));
  const container=$("signs");
  if(!matches.length){
    $("outcome").textContent="I’m not sure what this means yet";
    $("meaning").textContent="Try just the error heading and code, or crop the screenshot to the message. Check the letters and numbers before trying again.";
    container.append(helpLink("/help/","Choose a problem instead"));
    return;
  }
  const steps=document.createElement("div");
  container.append(steps);
  showStep(matches[0],steps);
  if(matches.length>1){
    const choices=document.createElement("div");
    choices.className="otherTopics";
    choices.textContent="I also found these topics. Choose the one you need.";
    for(const topic of matches){
      const button=document.createElement("button");
      button.textContent=topic[1];
      button.setAttribute("aria-pressed",String(topic===matches[0]));
      button.onclick=()=>{
        showStep(topic,steps);
        for(const b of choices.querySelectorAll("button")) b.setAttribute("aria-pressed",String(b===button));
        $("outcome").focus();
      };
      choices.append(button);
    }
    container.append(choices);
  }
});
