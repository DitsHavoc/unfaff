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
  const text=input.toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
  if(!text || /cached?|speed test|test (my )?(internet|wi ?fi)|qr code|print (a )?(photo|pdf)|pop up card/.test(text)) return;
  if(/^(help|help me|something s wrong|troubleshoot|troubleshooting|computer help)$/.test(text))
    return {href:"/help/",label:"Help! Something’s wrong"};
  for(const [key,label,,pattern,paths] of helpTopics){
    if(!pattern.test(text)) continue;
    const path=paths.find(([, ,re])=>re?.test(text));
    return {href:"/fix-"+key+"/"+(path?"#"+path[0]:""),label:path?.[1]||label};
  }
}
