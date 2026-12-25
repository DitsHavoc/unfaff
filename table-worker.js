// Read and write a fresh workbook locally. Do not copy macros, links or formulas.
importScripts("/exceljs.min.js","/papaparse.min.js");
let books=[], last;
const limit=150000;
function requireThat(ok,message){if(!ok) throw new Error(message);}
const blank=v=>v==null || String(v).trim()==="";
const show=v=>v instanceof Date?v.toISOString().slice(0,10):String(v??"");
const letters=n=>n<26?String.fromCharCode(n+65):letters(Math.floor(n/26)-1)+letters(n%26);
function shape(h,w){
  requireThat(h<=30000 && w<=256 && h*w<=limit,"Use up to 30,000 rows, 256 columns and 150,000 cells per sheet.");
  requireThat(h && w,"This sheet is empty. Choose another sheet.");
}
function value(cell){
  let v=cell.value;
  if(v && typeof v==="object" && ("formula" in v || "sharedFormula" in v)){
    requireThat(v.result!=null,"A formula has no saved value. Recalculate and save the workbook in Excel or use a CSV copy.");
    v=v.result;
  }
  if(v?.richText) return v.richText.map(x=>x.text).join("");
  if(v?.hyperlink) return v.text || "";
  if(v?.error) return v.error;
  if(typeof v==="number" && /^0{2,}$/.test(cell.numFmt) && Number.isInteger(v) && v>=0)
    return String(v).padStart(cell.numFmt.length,"0");
  return v??null;
}
async function read(file){
  if(/\.csv$/i.test(file.name)){
    let text;
    try { text=new TextDecoder("utf-8",{fatal:true}).decode(await file.arrayBuffer()); }
    catch {throw Error("Save your CSV as UTF-8 and try again.");}
    return {text,names:[file.name]};
  }
  const data=new Uint8Array(await file.arrayBuffer());
  const {unzipSync}=await import("/zip.js");
  let total=0,entries=0;
  // Inspect the ZIP directory without extracting files.
  unzipSync(data,{filter:entry=>{
    total+=entry.originalSize;
    requireThat(++entries<2000 && total<40000000,"Workbook too large when opened. Export a smaller sheet as CSV.");
    return false;
  }});
  const book=new ExcelJS.Workbook();
  await book.xlsx.load(data);
  const sheets=book.worksheets.filter(s=>s.state==="visible");
  requireThat(sheets.length,"No visible sheets found.");
  return {sheets,names:sheets.map(s=>s.name)};
}
function matrix(book,index,delimiter){
  if(book.cached?.index===index && book.cached.delimiter===delimiter)return book.cached.rows;
  const rows=readRows(book,index,delimiter);
  book.cached={index,delimiter,rows};
  return rows;
}
function readRows(book,index,delimiter){
  if(book.sheets){
    const sheet=book.sheets[index];
    const h=sheet.rowCount,w=sheet.columnCount;
    shape(h,w);
    return Array.from({length:h},(_,i)=>{
      const row=sheet.getRow(i+1);
      return Array.from({length:w},(_,j)=>value(row.getCell(j+1)));
    });
  }
  const rows=[];
  let width=0;
  Papa.parse(book.text,{delimiter,delimitersToGuess:[",",";","\t","|"],step:({data,errors})=>{
    requireThat(!errors.some(e=>e.type==="Quotes"),"Check the CSV quotation marks or choose another delimiter.");
    width=Math.max(width,data.length);
    shape(rows.length+1,width);
    rows.push(data);
  }});
  if(rows.at(-1)?.length===1 && rows.at(-1)[0]==="" && /[\r\n]$/.test(book.text)) rows.pop();
  shape(rows.length,width);
  return rows.map(r=>Array.from({length:width},(_,i)=>r[i]??""));
}
function date(v,us){
  if(v instanceof Date)return v;
  const s=String(v).trim();
  const m=s.match(/^(\d{1,4})[./-](\d{1,2})[./-](\d{1,4})$/);
  if(!m)return null;
  const [y,a,b]=m[1].length===4?[+m[1],+m[2],+m[3]]:m[3].length===4?[+m[3],+m[us?1:2],+m[us?2:1]]:[0,0,0];
  const d=new Date(Date.UTC(y,a-1,b));
  return y>=1900 && d.getUTCFullYear()===y && d.getUTCMonth()===a-1 && d.getUTCDate()===b?d:null;
}
function number(v){
  if(typeof v==="number") return v;
  const s=String(v).trim();
  return /^[+-]?(?:\d+(?:\.\d+)?|\.\d+)%?$/.test(s)?parseFloat(s)/(s.endsWith("%")?100:1):NaN;
}
function transform(inputs,o){
  const [source,right]=inputs;
  const {id,header,a,b,ignoreCase,separator,first,us}=o;
  const w=source[0].length;
  const start=header?1:0;
  let rows=source.map(r=>r.slice()), marked=new Set(),note="",skipped=0,changed=0;
  if(id===73 || id===74){
    const key=row=>{
      const cells=a<0?row:[row[a]];
      if(cells.every(blank)) return null;
      return JSON.stringify(cells.map(v=>typeof v==="string" && ignoreCase?v.toLowerCase():v));
    };
    const seen=new Map();
    rows=rows.filter((row,i)=>{
      const k=i<start?null:key(row);
      if(k==null)return true;
      if(!seen.has(k)){seen.set(k,i);return true;}
      marked.add(i);marked.add(seen.get(k));
      return id===74;
    });
    note=id===73?(source.length-rows.length)+" duplicate rows removed":marked.size+" rows highlighted";
    if(id===73)marked.clear();
  } else if(id===77){
    rows=rows.filter((r,i)=>i<start || !r.every(blank));
    note=(source.length-rows.length)+" blank rows removed";
  } else if(id===75 || id===82){
    requireThat(w>1 && a!==b,"Choose two different columns.");
    rows.forEach((r,i)=>{
      if(i<start) return r.push(id===75?"Combined":"Percentage change");
      if(id===75)return r.push([r[a],r[b]].filter(x=>!blank(x)).map(show).join(separator));
      const x=number(r[a]),y=number(r[b]),result=(y-x)/x;
      if(!Number.isFinite(result) || !Number.isFinite(x) || !Number.isFinite(y)){skipped++;r.push(null);}
      else r.push(result);
    });
    note=id===75?"Combined column added":"Percentage change added · "+skipped+" left blank";
  } else if(id===76){
    requireThat(separator.length,"Choose a separator.");
    let n=2;
    const parts=rows.map((r,i)=>{
      const text=show(r[a]);
      const split=separator===" "?text.trim().split(/\s+/):text.split(separator);
      if(!first)shape(rows.length,w+split.length);
      const pieces=first?[split[0],split.slice(1).join(separator)]:split;
      if(i>=start)n=Math.max(n,pieces.length);
      return pieces;
    });
    shape(rows.length,w+n);
    rows.forEach((r,i)=>{
      for(let j=0;j<n;j++)r.push(i<start?(r[a]||"Value")+" "+(j+1):parts[i][j]??"");
    });
    note=n+" columns added";
  } else if(id===78 || id===79){
    rows.forEach((r,i)=>r.forEach((v,j)=>{
      if(i<start || (a!==-1 && j!==a) || v==null || v==="")return;
      if(id===78){
        const d=date(v,us);
        if(d){r[j]=d;changed++;}else skipped++;
      } else if(typeof v==="string"){
        r[j]=v.trim().replace(/[ \t\u00a0]+/g," ");
        if(v!==r[j])changed++;
      }
    }));
    note=id===78?changed+" dates formatted · "+skipped+" unrecognised values kept":changed+" cells cleaned";
  } else if(id===81){
    rows=[["Cell","First sheet","Second sheet"]];
    for(let i=0;i<Math.max(source.length,right.length);i++)
      for(let j=0;j<Math.max(w,right[0].length);j++){
        const x=source[i]?.[j],y=right[i]?.[j];
        if(show(x)!==show(y)){
          requireThat(rows.length<30000,"Too many differences. Compare smaller ranges.");
          rows.push([letters(j)+(i+1),x??null,y??null]);
        }
      }
    note=(rows.length-1)+" cells differ";
  } else note="CSV fields kept as text";
  requireThat(rows.length>0,"No rows left to save.");
  shape(rows.length,rows[0].length);
  let chars=0;
  for(const row of rows) for(const v of row) if(typeof v==="string"){
    chars+=v.length;
    requireThat(v.length<=32767 && chars<=16000000,"Too much text for this export. Try fewer or shorter cells.");
  }
  return {rows,marked,note,header:header || id===81,percent:id===82};
}
async function exportBook({rows,marked,header,percent}){
  const out=new ExcelJS.Workbook(),s=out.addWorksheet("Result");
  if(header) s.views=[{state:"frozen",ySplit:1}];
  s.columns=rows[0].map((_,j)=>({width:Math.max(13,Math.min(45,3+Math.max(...rows.slice(0,100).map(r=>show(r[j]).length))))}));
  rows.forEach((r,i)=>{
    const row=s.addRow(r);
    row.eachCell(cell=>{
      if(cell.value instanceof Date) cell.numFmt="yyyy-mm-dd";
      if(percent && cell.col===r.length && typeof cell.value==="number")cell.numFmt="0.00%";
      if(header && !i || marked.has(i)){
        cell.fill={type:"pattern",pattern:"solid",fgColor:{argb:!i&&header?"FF96EFBC":"FFFFDA59"}};
        if(header && !i)cell.font={bold:true};
      }
    });
  });
  const data=await out.xlsx.writeBuffer();
  self.postMessage({data});
}
self.onmessage=async({data:o})=>{
  try{
    if(o.files){
      const next=[];
      for(const file of o.files)next.push(await read(file));
      books=next;
      self.postMessage({names:books.map(b=>b.names)});
    } else if(o.save) await exportBook(last);
    else{
      const input=books.map((b,i)=>matrix(b,o.sheets[i],o.delimiters[i]));
      const columns=input[0][0].map((v,i)=>letters(i)+(o.header && !blank(v)?" · "+show(v).slice(0,45):""));
      if(o.inspect)return self.postMessage({columns,rev:o.rev});
      last=transform(input,o);
      const {rows,note,percent,marked}=last;
      const sample=rows.slice(0,8).map(r=>r.map((v,i)=>percent && i===r.length-1 && typeof v==="number"?(v*100).toFixed(2)+"%":show(v).slice(0,120)));
      self.postMessage({rev:o.rev,sample,note,marked:[...marked].slice(0,8),count:rows.length});
    }
  } catch(error){
    self.postMessage({rev:o.rev,error:o.files?"Couldn’t open that workbook. Use an unlocked XLSX or UTF-8 CSV under 10 MB.":error.message});
  }
};
