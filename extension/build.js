import fs from "node:fs";
import {zipSync} from "fflate";
import {Resvg} from "@resvg/resvg-js";
import {logo} from "../art.js";

export function packageExtension(tools,base) {
  const read=path=>new Uint8Array(fs.readFileSync(path));
  const bytes=text=>new TextEncoder().encode(text);
  const version=JSON.parse(fs.readFileSync("package.json")).version;
  const files={}, icons={};
  for(const width of [16,32,48,128]){
    icons[width]="button-"+width+".png";
    files[icons[width]]=new Resvg(logo,{fitTo:{mode:"width",value:width}}).render().asPng();
  }
  files["manifest.json"]=bytes(JSON.stringify({
    manifest_version:3,name:"Big Yellow Button",version,icons,
    description:"Fix photos offline, save favourite shortcuts and search Big Yellow Button’s everyday tools.",
    action:{default_title:"Big Yellow Button",default_popup:"popup.html",default_icon:icons}
  },null,2));
  files["catalogue.js"]=bytes("export const base="+JSON.stringify(base)+", tools="+JSON.stringify(tools)+";");
  for(const name of ["button-eyes.js","help-search.js","everyday.js","search.js","targets.js","quick.js","workflows.js","smart.js","photo-compare.js","pdf.js","style.css","fredoka.woff2","nunito.woff2","icon.svg"])
    files[name]=read("dist/"+name);
  for(const name of ["popup.js","photo.js","toolbar.css"]) files[name]=read("extension/"+name);
  for(const name of ["popup.html","photo.html"]) files[name]=bytes(fs.readFileSync("extension/"+name,"utf8")
    .replace("<!--face-->",fs.readFileSync("button-face.svg","utf8"))
    .replaceAll("{{base}}",base).replaceAll("{{count}}",tools.length));
  for(const font of ["fredoka","nunito"]) files[font+"-license.txt"]=read("node_modules/@fontsource-variable/"+font+"/LICENSE");
  files["pdf-lib-license.txt"]=read("node_modules/pdf-lib/LICENSE.md");
  fs.writeFileSync("dist/big-yellow-button.zip",zipSync(files,{level:6,mtime:new Date(2020,0,1)}));
}
