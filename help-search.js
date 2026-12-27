import {everydayHelp} from "./everyday.js";
// First matching symptom wins. A broad question opens the topic chooser.
export const helpTopics=[
  ["printer","Printer","printer",/\b(printer|printers|print queue|print job|not printing|printing problems|won t print|can t print)\b/,[
    ["offline","My printer says offline",/offline/],
    ["queue","Nothing prints or a job is stuck",/queue|stuck|nothing|not printing|won t print|can t print/],
    ["connect","I can’t connect my printer",/connect|add|set up|not found|wi ?fi/],
    ["quality","The print looks wrong",/quality|faded|streak|lines|blurr|ink|colour|color/],
    ["unsure","I’m not sure what’s wrong"]
  ]],
  ["wifi","Wi-Fi and internet","wifi",/\b(wi ?fi|internet|broadband|wireless network|router)\b/,[
    ["slow","My internet is slow",/slow|speed up|faster/],
    ["drops","My connection keeps dropping",/drop|disconnect|cuts? out|intermittent/],
    ["missing","I can’t see my network",/missing|disappear|can t (see|find)|not showing/],
    ["offline","I can’t get online",/no internet|not working|offline|won t|can t|not connect/]
  ]],
  ["sound","Sound and headphones","volume-2",/headphones?|earbuds?|no (sound|audio)|(?:sound|audio|speaker|volume).*(?:low|quiet|problem|not working|isn t working|muted)|can t hear|microphone.*(?:not working|isn t working|won t work)|\bmic not working/,[
    ["bluetooth","My Bluetooth headphones won’t connect",/bluetooth|pair|wireless/],
    ["mic","People can’t hear me",/microphone|\bmic\b|hear me/],
    ["app","Only one app or tab is silent",/app|tab|browser|youtube/],
    ["silent","There’s no sound or it’s too quiet",/sound|audio|speaker|quiet|hear|volume|headphone/]
  ]],
  ["browser","Browser and pop-ups","app-window",/pop ?ups?|notifications?|virus (warning|alert)|fake virus|support scam|default browser|cookies|zoom (out|in)|website (won t|not) load|page (is )?too (big|small)/,[
    ["warning","A scary warning says I have a virus",/virus|scam|fake|support|scary/],
    ["notifications","Stop unwanted website notifications",/notification/],
    ["allow","Allow a pop-up on one trusted site",/allow|enable|blocked|unblock/],
    ["popups","Stop unwanted pop-ups",/pop ?up/],
    ["cookies","Clear cookies for one site",/cookie/],
    ["default","Change my default browser",/default browser/],
    ["zoom","A web page looks too big or small",/zoom|too big|too small/],
    ["site","One website won’t load",/website|page/]
  ]],
  ["windows","Windows and devices","monitor",/windows update|update windows|(?:computer|pc|laptop|windows).*(?:slow|freez|frozen|storage|space|startup)|speed up (?:my )?(?:laptop|pc|computer)|(?:disk|drive|storage) space|apps.*startup|second (?:monitor|screen)|screen resolution|text (?:bigger|larger)|(?:keyboard|mouse).*(?:not working|isn t working|won t work)|frozen (?:program|app)|file extensions/,[
    ["startup","Stop apps opening at startup",/startup/],
    ["storage","I’m running out of space",/space|storage/],
    ["updates","Windows Update is stuck or needs checking",/update/],
    ["display","Connect a second screen",/second/],
    ["text","Change text size or screen resolution",/resolution|text/],
    ["input","My keyboard or mouse isn’t working",/keyboard|mouse/],
    ["extensions","Show file extensions",/file extensions/],
    ["frozen","One program has frozen",/frozen|freez/],
    ["slow","My computer is slow",/slow|speed up/]
  ]]
];

export function helpMatch(input){
  const next=followUp(input);
  if(next) return next;
  const text=input.toLowerCase().replace(/[’']/g,"").replace(/[^a-z0-9]+/g," ").trim()
    .replace(/\b(?:cant|cannot)\b/g,"can t").replace(/\bwont\b/g,"won t")
    .replace(/\b(?:isnt|doesnt|does not|is not)\b/g,"not").replace(/\bnot work\b/g,"not working")
    .replace(/\bprinter not working\b/g,"printer not printing").replace(/\bprinter won t work\b/g,"printer won t print");
  if(!text || /cached?|speed test|test (my )?(internet|wi ?fi)|qr code|print (a )?(photo|pdf)|pop up card/.test(text)) return;
  if(/^(help|help me|something s wrong|troubleshoot|troubleshooting|computer help)$/.test(text))
    return {href:"/help/",label:"Help! Something’s wrong"};
  for(const [key,label,,pattern,paths] of helpTopics){
    if(!pattern.test(text)) continue;
    const path=paths.find(([, ,re])=>re?.test(text));
    return {href:"/fix-"+key+"/"+(path?"#"+path[0]:""),label:path?.[1]||label};
  }
}

// Use only fixed destinations. The question never becomes part of a URL.
export function followUp(input){
  const text=input.toLowerCase().replace(/['’]/g,"").replace(/[^a-z0-9]+/g," ").trim();
  if(/\b(scams?|scammed|suspicious screenshot|(?:check|scan) (?:this |my |a )?screenshot for fraud|phishing|smishing|fraud|fraudulent|suspicious (?:link|message|email|text|website)|fake (?:link|message|email|text|website)|(?:link|email|text|message|website) (?:safe|real|genuine|legit))\b/.test(text) && !/support scam|virus warning/.test(text))
    return {label:"Is this a scam?",href:"/scam-check/"};
  if(/\b(explain (?:this|my|an|a|the)|what does (?:this|that|my|the) .{0,45}mean|error (?:code|message|0x[0-9a-f]+)|understand (?:this|an) (?:error|warning)|read (?:my|this) error|what does this mean|connection is not private|blue screen|0x800700(?:05|70)|err cert|dns probe)\b/.test(text))
    return {label:"Explain this to me",href:"/explain/"};
  if(/\b(help (?:my )?(?:family|mum|mom|dad|gran|grandad|parents|friend|someone)|family help|send (?:a |my )?(?:guide|instructions|help)|share a guide)\b/.test(text))
    return {label:"Help my family",href:"/family/"};
  const everyday=everydayHelp(text);
  if(everyday) return everyday;
  const checks="/check/";
  if(/^(check|test|diagnose) (my |this )?(computer|pc|device|laptop|browser)$|device checks|diagnostic/.test(text))
    return {label:"Check my device",href:checks};
  if(/\b(camera|webcam|video)\b.*(not working|wont work|isnt working|black screen)|cant see me/.test(text))
    return {label:"Check my camera",href:checks+"#camera"};
  if(/(cant|cannot|can t|unable to) hear me|nobody (can )?hear[s]? me/.test(text))
    return {label:"People can’t hear me",href:"/fix-sound/#mic"};
  const call=/\b(teams|zoom|meet|video call|video chat|facetime)\b/.test(text) && !/zoom (in|out)/.test(text);
  if(call && /cant hear|can t hear|cannot hear|no (sound|audio)/.test(text))
    return {label:"Only one app or tab is silent",href:"/fix-sound/#app"};
  const ask=(question,choices)=>({question,choices,label:question,href:"/help/"});
  if(/\b(forgot|forgotten|reset|lost|cant remember)\b.*\bpassword\b|\bpassword (reset|recovery)\b/.test(text) && !/pdf|wi fi|wifi/.test(text))
    return ask("Don’t enter your password here. Which account do you need to recover?",[
      ["Google or Gmail · Google Support","https://support.google.com/accounts/answer/7682439"],
      ["Microsoft or Outlook · Microsoft Support","https://support.microsoft.com/en-gb/accounts-billing/manage/reset-a-forgotten-microsoft-account-password"],
      ["Another provider · UK account recovery advice","https://www.ncsc.gov.uk/section/respond-recover/hacked-accounts"]]);
  if(/\bhacked\b|account (?:was |has been )?(?:stolen|taken over)/.test(text))
    return ask("What happened? Don’t share passwords or codes here.",[
      ["Someone got into my account · UK recovery advice","https://www.ncsc.gov.uk/section/respond-recover/hacked-accounts"],
      ["A warning says I was hacked","/fix-browser/#warning"],["I clicked a suspicious message","/scam-check/#recovery"]]);
  if(/\b(computer|laptop|pc)\b.*\b(wont turn on|wont start|doesnt start|not starting|no power)|black screen|blank screen/.test(text))
    return ask("Do any lights come on? If there’s no power, check the charger, plug and socket first.",[
      ["Lights on but screen blank · Microsoft Support","https://support.microsoft.com/en-us/windows/hardware/display-graphics/troubleshooting-blank-screens-in-windows"],
      ["I see an error message","/explain/"]]);
  if(/^(?:i need help|need help|help please|please help|can you help me|i need some help)$/.test(text))
    return {href:"/help/",label:"Choose a problem"};
  if(/\b(?:no noise|no volume|cant hear|cannot hear|sound (?:has )?gone|speakers? (?:dont|wont) work)\b/.test(text))
    return {href:"/fix-sound/#silent",label:"Get sound working"};
  if(/\b(?:mouse|cursor|pointer)\b.*(?:wont move|stuck|frozen|not moving)/.test(text))
    return {href:"/fix-windows/#input",label:"Check the mouse"};
  if(/(?:screen|everything|text|writing|icons).*(?:huge|tiny|too (?:big|small)|zoomed)/.test(text))
    return ask("Where does the size look wrong?",[["Just a web page","/fix-browser/#zoom"],["Everything on my computer","/fix-windows/#text"]]);
  if(/where (?:did|has|is).*(?:file|document|download)|cant find (?:my|a|the) (?:file|download)|lost my download/.test(text))
    return ask("Was it a download? For a saved file, search for the name in Documents or Recent files.",[["Find something I downloaded","/find-downloads/"],["Explain a missing file message","/explain/"]]);
  if(/(?:funny|strange|weird|odd|confusing) (?:message|email|text|warning|pop up)/.test(text))
    return ask("What would you like to check?",[["Could this be a scam?","/scam-check/"],["Explain a message on screen","/explain/"]]);
  if(/(?:text|email|message|link).{0,48}\b(?:real|legit|genuine|safe)\b/.test(text))
    return {href:"/scam-check/",label:"Check a suspicious message"};
  if(/(?:photo|image|picture)s? (?:wont|will not|doesnt|cant) (?:send|upload)|(?:cant|cannot) (?:send|upload) (?:a |my )?(?:picture|photo|image)/.test(text))
    return ask("Is the file too big? Where are you sending it?",[["Attach to an email","/make-photo-smaller-for-email/"],["Upload to a form","/compress-image/"],["Check my connection","/check/#internet"]]);
  if(/(?:name|signature|write|fill|type).{0,30}\bform\b/.test(text))
    return ask("What do you want to add?",[["Type my name on a PDF","/edit-pdf/"],["Draw my signature","/sign-pdf/"],["Scan a paper form first","/scan-document/"]]);
  if(/scan (?:a |this |my |the )?(?:letter|receipt|page|paper|form)\b/.test(text))
    return {href:"/scan-document/",label:"Scan a document"};
  if(/^(?:how (?:can|do) i |how to )?print(?: this| a page| a document)?$/.test(text))
    return ask("Open your document and press Ctrl + P on Windows or Command + P on Mac. Choose your printer and check the preview.",[["My printer won’t print","/fix-printer/"],["Put photos on A4 paper","/photos-to-a4-pdf/"]]);
  if(/\b(?:split|separate)\b.*\bpdfs?\b|\bpdf (?:splitter|split)\b/.test(text))
    return ask("Save one group of pages at a time. Repeat for each separate PDF.",[["Choose which pages to keep","/extract-pdf/"],["Remove unwanted pages","/remove-pdf-pages/"]]);
  if(/^(?:(?:free|online) )?(?:video converter|convert (?:a |my )?video|video editor)$/.test(text))
    return ask("Which result do you need? These are the video options available here.",[["Smaller MP4 video","/compress-video/"],["MP3 sound only","/mp4-to-mp3/"],["Animated GIF","/video-to-gif/"]]);
  if(call || /^(sound|audio|headphones|my sound|sound problems|audio problems)$/.test(text))
    return ask("What happens when you try?",[
      ["I can’t hear anyone","/fix-sound/#silent"],["They can’t hear me","/fix-sound/#mic"],
      ["They can’t see me",checks+"#camera"],["My headphones won’t connect","/fix-sound/#bluetooth"],
      ["I want to test before a call",checks]]);
  if(/\b(slow|sluggish|keeps freezing)\b/.test(text) && !/computer|laptop|pc|windows|internet|network|wi fi|wifi|router|video|motion|printer|speed test/.test(text))
    return ask("What feels slow?",[["The whole computer","/fix-windows/#slow"],["The internet","/fix-wifi/#slow"],["One program is stuck","/fix-windows/#frozen"]]);
  if(/(too (big|large)|wont (send|upload|fit)|cant (send|upload)|make (it|something) smaller)/.test(text) && !/image|photo|picture|jpeg|jpg|png|pdf|video|page|screen|text|font/.test(text))
    return ask("What are you trying to make smaller?",[["A photo","/compress-image/"],["Several photos","/compress-photos-for-email/"],["A PDF","/compress-pdf/"],["A video","/compress-video/"]]);
  if(/\bsign (something|a document|a form|this|it)\b/.test(text))
    return ask("What are you signing?",[["A PDF","/sign-pdf/"],["A photo of a form — make a PDF first","/images-to-pdf/"]]);
  if(/^(help|help me|something s wrong|somethings wrong|it doesnt work|its broken|i dont know|im stuck|not working)$/.test(text))
    return ask("Where shall we start?",[["Check this device",checks],["Choose a problem","/help/#topics"],["Find a tool","/#finder"]]);
}

export function showQuestion(panel,match){
  const prompt=document.createElement("div");
  prompt.className="fixIntro";
  prompt.innerHTML='<img src="/icon.svg" width="48" height="48" alt=""><strong></strong>';
  prompt.lastChild.textContent=match.question;
  panel.replaceChildren(prompt);
  for(const [title,url] of match.choices){
    const link=document.createElement("a");
    link.href=url;
    if(url.startsWith("https://")) link.rel="noreferrer";
    link.textContent=title+" →";
    panel.append(link);
  }
}
