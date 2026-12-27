import {topics,guidePath} from "./guide-topics.js";
import {rescueSteps} from "./rescue.js";
import {explainReader} from "./explain-page.js";
import {examplePanels} from "./examples.js";
import {collections} from "./everyday.js";
import {art} from "./art.js";
// Each guide links directly to existing tools. IDs also put the guide on those tools.
export const guidesV1 = [
  ["pdf-under-1mb","How to get a PDF under 1 MB","Reduce a scanned PDF for an upload form and check that small text stays readable.",[25,12,6],
   "reduce-pdf-size-for-upload","Shrink a PDF",
   `<h2>Start with the original</h2>
   <p>If you have the Word document, reduce large pictures there and save a fresh PDF. That keeps text selectable. If you only have a scan, try the steps below. Keep a copy of the original, especially if the document has signatures or form fields.</p>
   <ol><li>Check which pages the recipient needs. If a scanner added blank backs, use <a href="/remove-pdf-pages/">Remove PDF Pages</a> first.</li>
   <li>Open <a href="/reduce-pdf-size-for-upload/">Reduce PDF size</a>. The smaller file setting turns each page into a compressed image. This can remove searchable text, links and working form fields.</li>
   <li>Check the downloaded file’s exact size in its properties. For a strict decimal limit, aim below 1,000,000 bytes. A rounded display of 1 MB can still be too large.</li></ol>
   <h2>Still too big?</h2><p>A 12-page scan has only about 83 KB per page at that limit. If the form allows separate uploads, <a href="/extract-pdf/">split it into page ranges</a>. If it requires one file, try scanning again with the paper filling the frame. Check dates, reference numbers and small print at full size before submitting.</p>`],
  ["job-application-photo","Resize a photo for a job application","Match the dimensions, format and file size on an application form without stretching a face.",[4,0,45],
   "resize-image","Resize a photo",
   `<h2>Read the three limits separately</h2><p>Imagine a form asks for a JPG, 600 × 800 pixels, under 500 KB. JPG describes the format, pixels describe the shape and dimensions, and KB measures how much space the file takes up.</p>
   <ol><li>Start with the clearest original. For this example, <a href="/crop-image/">crop the photo</a> to a portrait rectangle three units wide and four tall. A 1,200 × 1,600 crop works well.</li>
   <li>Set <a href="/resize-image/">Resize Image</a> to 600 pixels wide. Check that the output height is 800. If it differs, adjust the crop first.</li>
   <li>If necessary, <a href="/convert-image/">convert to JPG</a>. Check the file size and use <a href="/compress-image-to-500kb/">the 500 KB preset</a> only if needed.</li></ol>
   <h2>Check the final copy</h2><p>Compression can change the dimensions. Recheck the downloaded image against the actual form. If the form gives only a file size, skip the crop and start with compression. Only include a photo if the application asks for one.</p>`],
  ["iphone-photo-to-jpg","Turn an iPhone photo into a JPG","Convert a HEIC photo for a website that accepts JPEG images and check your copy before sending.",[39,9,71],
   "heic-to-jpg","Convert HEIC to JPG",
   `<h2>Check the file ending</h2><p>A photo called IMG_2048.HEIC needs conversion if the upload form only accepts JPG. Renaming it changes the label and leaves the picture data in the same format. If the file already ends in .jpeg, it is already a JPEG.</p>
   <ol><li>Open <a href="/heic-to-jpg/">HEIC to JPG</a> and choose the original photo. If the picker offers a converted copy, try selecting the saved original from Files.</li>
   <li>Convert one photo and download the JPG. Open the downloaded copy and check that it is the right way up and the colours look right.</li>
   <li>Return to the form and choose the new file from your downloads. Keep the original if you need the motion from a Live Photo. The JPG is a still image.</li></ol>
   <h2>If the website still refuses it</h2><p>Check the maximum size. A JPEG copy can take up more space than the HEIC original. Use <a href="/compress-image/">Image Crusher</a> for a byte limit or <a href="/resize-image/">Resize Image</a> for a pixel limit.</p>`],
  ["email-large-files","Send large files by email","Work out a sensible attachment budget for photos, PDFs and videos, or choose a restricted sharing link.",[0,25,64,2],
   "compress-photos-for-email","Prepare photos for email",
   `<h2>Allow room for the message</h2><p>Check the attachment limit with your email service and the recipient. If the limit covers the whole encoded message, leave room for encoding. For example, with a 20 MB message limit, aim for about 14 MB of files. For seven photos that gives you roughly 2 MB per picture.</p>
   <ul><li><b>Photos</b> — <a href="/compress-photos-for-email/">use the 5 MB batch preset</a> and download the batch. Check a detailed photo before sending all of them.</li>
   <li><b>Documents</b> — <a href="/compress-pdf/">compress a scanned PDF</a> if a flat image copy is acceptable. Keep the original for editable forms.</li>
   <li><b>Video</b> — <a href="/compress-video/">make a smaller video</a> and check the sound and picture. A ZIP often saves very little on compressed video.</li></ul>
   <h2>When the originals matter</h2><p>If the recipient needs full quality, use a storage service you trust. Restrict the link to the intended recipients and check their access before emailing it. Big Yellow Button prepares files on your device. It does not host the link or send the email.</p>`]
];

export const offlineIds = [0,4,8,9,10,11,2,15,5,17,18,47];
// Full text is available on first load, even when scripts are blocked.
// These pages reuse the walkthrough instructions, illustrations and alternatives.
function readingPages(){
  return collections.flatMap(([slug,group,,items])=>items.map(([id,,, ...steps])=>{
    const [,title,answer]=topics[slug][id];
    const panels=examplePanels(slug,id,steps.length);
    const rescues=rescueSteps(slug,id,steps.length);
    const body=steps.map((step,i)=>{
      const links=step.replace(/href='#([a-z-]+)'/g,(_,key)=>`href="/${guidePath(slug,key)}/"`);
      return `<li>${links}${panels[i]}${rescues[i]}</li>`;
    }).join("");
    return [guidePath(slug,id),title,answer,
      `<p class="shortAnswer">${answer}</p>
       <a class="guidedStart" href="/${slug}/#${id}">Walk me through it one step at a time →</a>
       <h2>Step-by-step instructions</h2><ol class="articleSteps">${body}</ol>
       <p><a href="/${slug}/">More in ${group}</a> · <a href="/guides/">All guides</a></p>`];
  }));
}

export function extraPages(tools) {
  const link = ([slug,title,desc,ids])=>`<a href="/${slug}/"><b>${title}</b>${art(ids[0])}<span>${desc}</span></a>`;
  const cards = guidesV1.map(link).join("");
  const issues = "https://github.com/DitsHavoc/unfaff/issues";
  return [
    ["guides","Step-by-step guides","Practical help for email, Excel, Word, PowerPoint, PDFs, computer problems and file uploads.",
      `<p>Start with the problem you’re trying to solve. For problems with your computer, <a href="/help/">start troubleshooting</a>.</p><div class="taskLinks">${collections.map(([slug,title])=>`<a href="/${slug}/">${title} →</a>`).join("")}</div><h2>Photos and upload limits</h2><div class="guideCards">${cards}</div>`],
    ...readingPages(),
    ...collections.map(([slug,title,description,items])=>[slug,title,description,
      `<p>${description}</p>
       <div id="topics" class="taskLinks">${items.map(([id,,name])=>`<div class="topicRow"><a href="/${guidePath(slug,id)}/">${name}</a><a href="#${id}" aria-label="Walk me through it, ${name}">Walk me through it →</a></div>`).join("")}</div>
       <dialog id="rescueReader" aria-labelledby="rescueTitle">
         <div class="rescueBar"><button type="button" autofocus>← Back to my step</button></div>
         <div id="explain">
           <h2 id="rescueTitle">What does it say?</h2>
           <p>Crop out private details first. I can read common English warnings and errors, but I can’t see your live screen or locate buttons in a picture.</p>
           <p>Going back clears the screenshot and words. Your guide stays on this step.</p>
           ${explainReader()}
         </div>
       </dialog>
       <script type="module" src="/show-me.js"></script>
       ${items.map(([id,,name,...steps])=>{
         const panels=examplePanels(slug,id,steps.length);
         const rescues=rescueSteps(slug,id,steps.length);
         return `<section class="taskSteps" id="${id}" tabindex="-1">
         <h2>${name}</h2>
         <div class="stepHead" hidden>
           <div><h3 class="stepStatus" tabindex="-1"></h3><button type="button" class="stepMode">Show all steps</button></div>
           <progress aria-label="Guide progress"></progress>
         </div>
         <ol>${steps.map((step,i)=>`<li>${step}${panels[i]}${rescues[i]}</li>`).join("")}</ol>
         <div class="stepFinish" hidden><img src="/icon.svg" alt="" width="70" height="70"><strong>You’ve reached the end!</strong>
           <span>Still stuck? <a href="/explain/">Show me the message you see</a> or <a href="/help/">try another fix</a>.</span></div>
         <div class="stepControls" hidden><button type="button" class="stepBack">← Back</button><button type="button" class="stepNext"></button></div>
         <button type="button" class="shareTask" data-share>Share this guide</button><p><a href="#topics">More in ${title}</a> · <a href="/guides/">All guides</a></p>
       </section>`;}).join("")}`]),
    ...guidesV1.map(([slug,title,desc,ids,target,label,body])=>[slug,title,desc,
      `<p>${desc}</p><a class="launchAction" href="/${target}/">${label} →</a>${body}<p><a href="/guides/">Browse all guides</a></p>`]),
    ["contact","Contact and feedback","Report a problem, request a tool or share an idea for improving Big Yellow Button through GitHub.",
     `<p>Found a problem or got an idea? You can reach the Big Yellow Button maintainer through <a href="${issues}">GitHub Issues</a>. You’ll need a GitHub account to post.</p>
     <p class="notice"><b>Reports are public.</b> Leave out names, contact details, private links, screenshots of personal information and original files.</p>
     <h2>Report a bug</h2><p>Include the tool name, browser, device and the steps that led to the problem. For example, “In Resize Image on Android Chrome, I chose 800 px and the preview stayed at 1,200 px.”</p>
     <a class="launchAction" href="${issues}/new?title=Bug%20report%20-%20">Report a bug ↗</a>
     <h2>Suggest a change</h2><p>What were you trying to do? Tell us which step took too long or which tool you wish you had.</p>
     <a class="launchAction" href="${issues}/new?title=Suggestion%20-%20">Give feedback ↗</a>
     <p>GitHub opens a draft for you to review. Big Yellow Button attaches nothing and sends no report automatically.</p>`],
    ["offline","Install Big Yellow Button","Add Big Yellow Button to your home screen and save twelve everyday tools for use without an internet connection.",
     `<p>Keep Big Yellow Button handy without signing up. You can install the shortcut and save offline tools independently.</p>
     <button id="installApp" class="launchAction" hidden>Install Big Yellow Button</button>
     <p>On iPhone, open this page in Safari and choose Share, then Add to Home Screen. On Android or desktop, look for Install or Add to Home screen in your browser menu.</p>
     <section id="extension" class="notice">
     <h2>Put the yellow button on your toolbar</h2>
     <p>Desktop Chrome and Edge · Manual installation</p>
     <p>Fix a photo offline or search all 83 online tools. Star your favourites to find them quickly. The extension stores your stars in this browser and has no access to the pages you visit.</p>
     <a class="launchAction" download href="/big-yellow-button.zip">Download extension (.zip)</a>
     <details><summary>How to install the extension</summary>
     <ol><li>Unzip the download into a folder you’ll keep.</li>
     <li>Type <strong>chrome://extensions</strong> or <strong>edge://extensions</strong> in the address bar and press Enter.</li>
     <li>Turn on Developer mode. Choose <strong>Load unpacked</strong> and select the folder containing manifest.json.</li>
     <li>Open the Extensions menu and pin Big Yellow Button to your toolbar.</li></ol>
     <p>This test version updates manually. Replace the files in that folder and choose Reload on the extensions page. To uninstall, choose Remove. If your device blocks developer mode, use the website shortcut above.</p></details></section>
     <h2>Keep 12 tools offline</h2><p>The offline pack also includes <a href="/help/">all five troubleshooting guides</a>, <a href="/explain/">Explain this to me</a> and the <a href="/scam-check/">screenshot scam checker</a> with its English text reader (about 7 MB). External support links and online tests need a connection.</p><p>Save the pages and software for the tools below. No personal files are included. Open this page in the installed app to save them there. Clearing site data removes offline access.</p>
     <button class="launchAction" id="saveOffline" disabled>Save offline tools</button> <button id="removeOffline" hidden>Remove offline tools</button>
     <p id="offlineStatus" role="status"></p><div class="guideCards">${offlineIds.map(i=>link([tools[i][0],tools[i][1],tools[i][3],[i]])).join("")}</div>`]
  ];
}
