import {script} from "./features.js";
import {loadReader} from "./documents.js";
const $ = s => document.querySelector(s);
let fontsLoaded = false;
const pdfBlob = bytes => new Blob([bytes],{type:"application/pdf"});

export async function office(i,file,mode,api) {
  const {say,save,check} = api;
  if (i === 60) return word(file,api);
  if (i === 63) return excel(file,mode,api);
  const protect = i === 61;
  const password = $("#key").value;
  check(password.length, "Enter the PDF password.");
  if (protect) {
    check(password.trim().length >= 8, "Use at least eight characters.");
    check(password === $("#confirmKey").value, "The passwords don’t match. Check both entries.");
    check(new TextEncoder().encode(password).length <= 127, "Choose a shorter password.");
  }
  say(protect ? "Protecting your copy…" : "Checking the password…");
  const pdf = await import("/reader.mjs");
  pdf.GlobalWorkerOptions.workerSrc = "/pdf.worker.mjs";
  async function verify(blob,locked) {
    const task = pdf.getDocument({data:await blob.arrayBuffer(),isEvalSupported:false});
    let asked = false;
    let fail;
    const refused = new Promise((_,reject)=>{ fail=reject; });
    task.onPassword = (submit, reason) => {
      if (reason === pdf.PasswordResponses.NEED_PASSWORD && locked) {
        asked = true;
        submit(password);
      } else fail(new Error("password"));
    };
    try {
      const doc = await Promise.race([task.promise,refused]).catch(()=>{
        check(false, locked ? "Couldn’t open this PDF. Check the password and file." : "Choose an unlocked PDF.");
      });
      check(asked === locked,locked ? "This PDF has no opening password." : "Choose an unlocked PDF.");
      return doc.numPages;
    } finally { await task.destroy(); }
  }
  const originalPages = await verify(file,!protect);
  const bytes = await file.arrayBuffer();
  const output = await new Promise(resolve => {
    const worker = new Worker("/pdf-worker.js",{type:"module"});
    const timer = setTimeout(()=>finish(null),60000);
    function finish(data) {
      clearTimeout(timer);
      worker.terminate();
      resolve(data);
    }
    worker.onmessage = e => finish(e.data);
    worker.onerror = () => finish(null);
    worker.postMessage({bytes,password,protect},[bytes]);
  });
  check(output?.length, protect ? "Couldn’t protect this PDF. Choose an unlocked PDF." :
    "Couldn’t open this PDF. Check the password and file.");
  const result = pdfBlob(output);
  const pages = await verify(result,protect);
  check(originalPages === pages,"Couldn’t verify all pages. Keep the original file.");
  for (const el of document.querySelectorAll(".passwords input")) el.value = "";
  save(result,protect ? "protected.pdf" : "unlocked.pdf");
  say(protect ? "Password checked. Keep it safe and send it separately." : "Unlocked copy ready. Anyone with the copy can open it.");
}

// Read only document content and embedded raster images. Never load linked resources.
async function word(file,{check,say,save}) {
  say("Reading the Word document…");
  const {unzipSync,strFromU8} = await import("/zip.js");
  let size = 0;
  const parts = unzipSync(new Uint8Array(await file.arrayBuffer()),{filter(entry) {
    if (!/^word\/(document\.xml|_rels\/document\.xml\.rels|media\/[^/]+\.(png|jpe?g))$/i.test(entry.name)) return false;
    size += entry.originalSize;
    check(size <= 60000000,"Try a smaller DOCX with fewer pictures.");
    return true;
  }});
  check(parts["word/document.xml"],"Choose a Word DOCX file.");
  const parse = path => new DOMParser().parseFromString(strFromU8(parts[path]),"application/xml");
  const doc = parse("word/document.xml");
  const body = doc.getElementsByTagNameNS("*","body")[0];
  check(body,"Couldn’t read the document body.");
  const images = new Map();
  const rels = "word/_rels/document.xml.rels";
  if (parts[rels]) for (const link of parse(rels).documentElement.children) {
    const path = "word/"+link.getAttribute("Target");
    if (!parts[path] || !path.startsWith("word/media/") || link.getAttribute("TargetMode")==="External") continue;
    const type = /png$/i.test(path) ? "image/png" : "image/jpeg";
    const data = await new Promise((resolve,reject)=>{
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(new Blob([parts[path]],{type}));
    });
    images.set(link.getAttribute("Id"),data);
  }
  const first = (node,name) => node?.getElementsByTagNameNS("*",name)[0];
  const val = (node,name) => first(node,name)?.getAttribute("w:val");
  let skipped = 0;
  function paragraph(node) {
    const style = val(node,"pStyle") || "";
    const heading = /^(title|heading)/i.test(style);
    const align = val(node,"jc");
    const blocks = [];
    let runs = [];
    function flush() {
      if (!runs.length) return;
      blocks.push({text:runs, margin:[0,0,0,6], bold:heading,
        fontSize:heading ? (/2|3/.test(style) ? 15 : 19) : 11,
        alignment:["right","center"].includes(align) ? align : "left"});
      runs = [];
    }
    if (first(node,"numPr")) runs.push({text:"•  "});
    for (const el of node.getElementsByTagNameNS("*","r")) {
      if (el.parentNode.localName === "del") continue;
      const props = first(el,"rPr");
      const enabled = key => !!first(props,key) && !["0","false","none"].includes(val(props,key));
      const pt = Number(val(props,"sz"))/2;
      const color = val(props,"color");
      for (const item of el.children) {
        if (item.localName === "drawing") {
          flush();
          const src = images.get(first(item,"blip")?.getAttribute("r:embed"));
          const extent = first(item,"extent");
          if (src) blocks.push({image:src,fit:[Math.min(480,+extent?.getAttribute("cx")/12700||400),580],margin:[0,4,0,6]});
          else skipped++;
        } else if (item.localName === "br" && item.getAttribute("w:type")==="page") {
          flush();
          blocks.push({text:"",pageBreak:"after"});
        } else if (["t","br","tab","cr"].includes(item.localName)) {
          runs.push({text:item.localName==="t"?item.textContent:item.localName==="tab"?"    ":"\n",
            bold:heading || enabled("b"),italics:enabled("i"),
            ...(enabled("u")?{decoration:"underline"}:{}),
            ...(pt>=6 && pt<=72?{fontSize:pt}:{}),
            ...(/^[a-f0-9]{6}$/i.test(color)?{color:"#"+color}:{})});
        }
      }
    }
    flush();
    return blocks.length ? blocks : [{text:" ",margin:[0,0,0,4]}];
  }
  const content = [];
  for (const child of body.children) {
    if (child.localName==="p") content.push(...paragraph(child));
    if (child.localName==="tbl") {
      const rows = [...child.children].filter(r=>r.localName==="tr").map(row=>
        [...row.children].filter(c=>c.localName==="tc").map(cell=>
          ({stack:[...cell.children].filter(p=>p.localName==="p").flatMap(paragraph)})));
      const count = Math.max(0,...rows.map(row=>row.length));
      if (!count) continue;
      check(count<=24,"This table is too wide for a readable PDF.");
      for (const row of rows) while (row.length<count) row.push("");
      content.push({table:{widths:Array(count).fill("*"),body:rows},layout:"lightHorizontalLines",margin:[0,4,0,10]});
    }
  }
  check(content.length && (body.textContent.trim() || images.size),"This document has no supported content.");
  say("Creating a PDF with selectable text…");
  if (!window.pdfMake) await script("/pdfmake.min.js");
  if (!fontsLoaded) {
    await script("/vfs_fonts.js");
    fontsLoaded = true;
  }
  const blob = await new Promise((resolve,reject)=>{
    const timer = setTimeout(()=>reject(Error()),45000);
    window.pdfMake.createPdf({content,pageSize:"A4",pageMargins:[50,50,50,50]}).getBlob(data=>{
      clearTimeout(timer);
      resolve(data);
    });
  });
  save(blob,"document.pdf");
  say("PDF ready. Check the layout before sharing."+(skipped?" Some pictures were unsupported.":""));
}

function extractRows(page,items,mode) {
  const view = page.getViewport({scale:1});
  const sorted = items.filter(t=>t.str?.trim()).map(t=>{
    const [x,y] = view.convertToViewportPoint(t.transform[4],t.transform[5]);
    return {x,y,end:x+t.width,h:t.height||10,str:t.str.trim()};
  }).sort((a,b)=>a.y-b.y);
  const lines = [];
  for (const item of sorted) {
    let line = lines.at(-1);
    if (!line || Math.abs(line[0].y-item.y)>Math.max(2,item.h*.32))
      lines.push(line=[]);
    line.push(item);
  }
  const anchors = [];
  const rows = lines.map(line=>{
    const cells = [];
    for (const part of line.sort((a,b)=>a.x-b.x)) {
      const prev = cells.at(-1);
      const gap = part.x - (prev?.end||0);
      if (prev && (mode===2 || gap < part.h*(mode === 1 ? 0.45 : 1.15))) {
        prev.str += (gap>1?" ":"") + part.str;
        prev.end = part.end;
      } else cells.push(part);
    }
    return cells;
  });
  // Anchor columns to the fullest row and preserve obvious gaps on shorter rows.
  for (const row of rows) if (row.length>anchors.length)
    anchors.splice(0,anchors.length,...row.map(c=>c.x));
  return rows.map(row=>{
    const output = [];
    for (const [n,c] of row.entries()) {
      while (anchors.length-output.length>row.length-n &&
        c.x >= anchors[output.length+1]-3) output.push("");
      output.push(c.str);
    }
    return output;
  });
}

function column(n) {
  let result = "";
  for (++n;n>0;n=Math.floor((n-1)/26))
    result = String.fromCharCode(65+(n-1)%26)+result;
  return result;
}

async function excel(file,mode,{save,check,say,add}) {
  const {zipSync,strToU8} = await import("/zip.js");
  const doc = await loadReader(file);
  const ns = "http://schemas.openxmlformats.org/";
  const rel = ns+"officeDocument/2006/relationships";
  const main = ns+"spreadsheetml/2006/main";
  const mime = "application/vnd.openxmlformats-officedocument.spreadsheetml.";
  const files = {};
  let sheets = "", links = "", types = "", count = 0, preview, empty = 0;
  const xml = s => s.replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,"")
    .replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;");
  function cell(value,x,y) {
    const ref = column(x)+(y+1);
    check(value.length<=32767,"A cell is too long for Excel. Try splitting smaller gaps.");
    // Preserve IDs and formula-like text as literal inline strings.
    if (/^-?(0|[1-9]\d*)(\.\d+)?$/.test(value) && value.length<=15)
      return '<c r="'+ref+'"><v>'+value+'</v></c>';
    return '<c r="'+ref+'" t="inlineStr"><is><t xml:space="preserve">'+xml(value)+'</t></is></c>';
  }
  try {
    check(doc.numPages<=100,"Split the PDF into batches of 100 pages or fewer.");
    const rights = await doc.getPermissions();
    const {PermissionFlag} = await import("/reader.mjs");
    check(!rights || rights.includes(PermissionFlag.COPY),"Copying is restricted in this PDF.");
    for (let n=1;n<=doc.numPages;n++) {
      say("Reading page "+n+" of "+doc.numPages+"…");
      const page = await doc.getPage(n);
      const rows = extractRows(page,(await page.getTextContent()).items,mode);
      page.cleanup();
      if (!rows.length) empty++;
      else if (!preview) preview = {n,rows:rows.slice(0,6)};
      count += rows.length;
      check(count<100000,"Split this PDF into smaller sections first.");
      const widths = [];
      const data = rows.map((row,y)=>{
        const cells = row.map((v,x)=>{
          widths[x] = Math.max(widths[x]||10,Math.min(55,v.length+3));
          return cell(v,x,y);
        }).join("");
        return '<row r="'+(y+1)+'">'+cells+'</row>';
      }).join("");
      const cols = widths.map((width,x)=>`<col min="${x+1}" max="${x+1}" width="${width}" customWidth="1"/>`).join("");
      files["xl/worksheets/sheet"+n+".xml"] = strToU8(`<worksheet xmlns="${main}">${cols?"<cols>"+cols+"</cols>":""}<sheetData>${data}</sheetData></worksheet>`);
      sheets += `<sheet name="Page ${n}" sheetId="${n}" r:id="rId${n}"/>`;
      links += `<Relationship Id="rId${n}" Type="${rel}/worksheet" Target="worksheets/sheet${n}.xml"/>`;
      types += `<Override PartName="/xl/worksheets/sheet${n}.xml" ContentType="${mime}worksheet+xml"/>`;
    }
  } finally { await doc.destroy(); }
  check(count,"No selectable text found. Scanned pages need text recognition first.");
  const rels = entries => strToU8(`<Relationships xmlns="${ns}package/2006/relationships">${entries}</Relationships>`);
  files["_rels/.rels"] = rels(`<Relationship Id="rId1" Type="${rel}/officeDocument" Target="xl/workbook.xml"/>`);
  files["xl/_rels/workbook.xml.rels"] = rels(links);
  files["xl/workbook.xml"] = strToU8(`<workbook xmlns="${main}" xmlns:r="${rel}"><sheets>${sheets}</sheets></workbook>`);
  files["[Content_Types].xml"] = strToU8(`<Types xmlns="${ns}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${mime}sheet.main+xml"/>${types}</Types>`);
  save(new Blob([zipSync(files)],{type:mime+"sheet"}),"tables.xlsx");
  const box = add($("#result"),"div","");
  box.className = "workbook";
  const table = add(box,"table","");
  add(table,"caption","Preview · Page "+preview.n);
  for (const row of preview.rows) {
    const tr = add(table,"tr","");
    for (const v of row) add(tr,"td",v);
  }
  say(count+" rows. Check the columns and totals."+(empty?" Pages without text left blank · "+empty:""));
}
