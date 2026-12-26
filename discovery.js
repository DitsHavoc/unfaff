import fs from "node:fs";
import opentype from "opentype.js";
import { Resvg } from "@resvg/resvg-js";
import { art, logo } from "./art.js";

const font = opentype.loadSync("node_modules/@fontsource/nunito/files/nunito-latin-900-normal.woff");
const ink = "#201e20";
const esc = value => value.replaceAll("&","&amp;").replaceAll('"',"&quot;").replaceAll("<","&lt;");
const draw = (text, x,y,sz,max) => {
  const scale = Math.min(sz, max*sz/font.getAdvanceWidth(text,sz));
  return '<path fill="'+ink+'" d="'+font.getPath(text,x,y,scale).toPathData(1)+'"/>';
};
function place(svg,x,y,w,h) {
  return svg.replace("<svg ",`<svg x="${x}" y="${y}" width="${w}" height="${h}" `)
    .replace(/<text (.*?)>(.*?)<\/text>/g,(_,attr,str) => {
      const get = key => attr.match(new RegExp(key+'="([^"]+)"'))?.[1];
      const label = Array.from(str).every(c=>font.hasChar(c)) ? str : "•";
      const sz = +get("font-size");
      const width = font.getAdvanceWidth(label,sz);
      return draw(label,+get("x")-width/2,+get("y"),sz,width).replace(ink,get("fill")||ink);
    });
}
function png(path,w,h,body) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${body}</svg>`;
  fs.writeFileSync("dist/"+path,new Resvg(svg).render().asPng());
}
function social(path,title,id) {
  const colours = ["#ffda59","#bdaaff","#86d5ff","#ffac95","#93e4bc"];
  const accent = colours[Math.abs(id)%colours.length];
  const lines = [""];
  for (const word of title.split(" ")) {
    if (lines.at(-1) && font.getAdvanceWidth(lines.at(-1)+" "+word,78)>660 && lines.length<3) lines.push("");
    lines[lines.length-1] = (lines.at(-1)+" "+word).trim();
  }
  png(path,1200,630,`
    <rect width="1200" height="630" fill="#fffcf5"/>
    <circle cx="1030" cy="310" r="358" fill="${accent}" stroke="${ink}" stroke-width="6"/>
    ${place(logo,56,48,78,78)}${draw("Big Yellow Button",148,106,51,490)}
    ${lines.map((line,n)=>draw(line,58,345+(n-(lines.length-1)/2)*85,78,592)).join("")}
    ${draw("Free tools in your browser",62,560,36,610)}
    ${id === -1 ? place(logo,728,80,448,448) : place(art(id===-2?53:id).replace(">JPG</text>",">"+(path==="webp-to-png"?"PNG":path==="png-to-webp"?"WebP":"JPG")+"</text>"),649,92,566,446)}`);
}
const names = {
  0:"Compress images to a file size limit", 1:"Merge PDFs and rearrange pages",
  2:"Create a ZIP file", 4:"Resize images by width in pixels", 5:"Change text case to uppercase or lowercase",
  6:"Split a PDF and extract pages",7:"Dead pixel and monitor test",9:"Convert images to JPG, PNG or WebP",
  10:"Flip an image horizontally or vertically",11:"Convert a photo to black and white",
  12:"Delete pages from a PDF",14:"Convert photos to PDF",15:"Open a ZIP and extract files",
  16:"Rename multiple files at once",17:"Clean text and remove duplicate lines",
  19:"How to take a screenshot",20:"How to clear your browser cache",
  23:"Convert PDF text to Word",25:"Compress a scanned PDF",27:"Remove a solid image background",
  30:"Create a QR code for a link or text",40:"Extract text from an image with OCR",
  43:"Pick a colour from an image",44:"Create a colour palette from a photo",
  46:"Blur or pixelate part of a photo",48:"Read a QR code from an image",
  52:"Make a meme with captions and stickers",58:"Resize images for social media"
};
export function publish(base, pages) {
  const token = process.env.GOOGLE_SITE_VERIFICATION?.trim();
  const owners = new Set(["ewlpsl-_fiXYwtuGDz4oTTSWJ4Mirgb9E0YgeO6P4u0", token].filter(Boolean));
  const endpoint = process.env.UNFAFF_COUNTS_URL;
  let counters = "";
  if (endpoint) {
    if (new URL(endpoint).protocol !== "https:") throw Error("Counts require HTTPS");
    fs.copyFileSync("metrics.js","dist/metrics.js");
    counters = `<meta name="unfaff-counts" content="${esc(endpoint)}"><script type="module" src="/metrics.js"></script>`;
  } else fs.rmSync("dist/metrics.js",{force:true});
  if (token && !/^[\w-]+$/.test(token)) throw Error("Use the Google verification token only");
  fs.mkdirSync("dist/share",{recursive:true});
  for (const [path,title,cat,description,help,id,custom] of pages) {
    const filename = "dist/"+(path?path+"/":"")+"index.html";
    const url = base+"/"+(path?path+"/":"");
    const image = "share/"+(path||"home")+".png";
    const name = custom ? title : names[id] || title;
    const fullTitle = !path ? "Big Yellow Button | Free image, PDF and everyday tools" : name.endsWith("Big Yellow Button") ? name : name+" | Big Yellow Button";
    const hint = (help||"").split(/(?<=\.) /)[0];
    const summary = description+(hint && description.length+hint.length<156 ? " "+hint : "");
    social(image,title,id);
    const schema = {
      "@context":"https://schema.org", "@type":!path || path==="creative" || path==="guides"?"CollectionPage":path==="contact"?"ContactPage":path==="about"?"AboutPage":"WebPage",
      name, description:summary, url, inLanguage:"en-GB", image:base+"/"+image,
      isPartOf:{"@type":"WebSite",name:"Big Yellow Button",url:base+"/"}
    };
    const head = `${!path ? [...owners].map(value => '<meta name="google-site-verification" content="'+value+'" />').join("\n") : ""}
${counters}<title>${esc(fullTitle)}</title>
<meta name="description" content="${esc(summary)}">
<link rel="canonical" href="${url}">
<link rel="manifest" href="/site.webmanifest">
<link rel="apple-touch-icon" href="/app-180.png">
<meta name="theme-color" content="#ffda59">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Big Yellow Button">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(fullTitle)}">
<meta property="og:description" content="${esc(summary)}">
<meta property="og:image" content="${base}/${image}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(title)} on Big Yellow Button">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(fullTitle)}">
<meta name="twitter:description" content="${esc(summary)}">
<meta name="twitter:image" content="${base}/${image}">
<script type="application/ld+json">${JSON.stringify(schema).replaceAll("<","\\u003c")}</script>`;
    const html = fs.readFileSync(filename,"utf8")
      .replace('<meta charset="utf-8">','<head><meta charset="utf-8">')
      .replace("<body","</head><body")
      .replace(/<meta name="description"[^>]*>|<link rel="canonical"[^>]*>/g,"")
      .replace(/<title>.*?<\/title>/,()=>head);
    fs.writeFileSync(filename, endpoint ? html.replaceAll("We don’t use visitor analytics.", "Tool numbers and open or download events are sent to "+esc(new URL(endpoint).hostname)+". This service receives network information such as your IP address.") : html);
  }
  const icons = [180,192,512].map(n=>{
    const src = "/app-"+n+".png";
    png(src.slice(1),n,n,`<rect width="100%" height="100%" fill="#fffcf5"/>`+place(logo,n*.1,n*.1,n*.8,n*.8));
    return {src,sizes:n+"x"+n,type:"image/png"};
  });
  fs.writeFileSync("dist/site.webmanifest",JSON.stringify({
    name:"Big Yellow Button",short_name:"Big Yellow Button",start_url:"/",display:"standalone",
    background_color:"#fffcf5",theme_color:"#ffda59",icons
  }));
}
