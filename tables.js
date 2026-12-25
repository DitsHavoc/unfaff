export function tableTool(id,{add,say,clear,save,openTool,tools}){
  const $=s=>document.querySelector(s);
  const work=$("#work"),list=$("#list"),controls=$("#controls"),pick=$("#pick"),file=$("#file");
  work.classList.add("tableTool");
  const pair=id===81;
  file.accept=id===80?".csv":".xlsx,.csv";
  file.multiple=pair;
  pick.lastChild.textContent=pair?" Choose two files":id===80?" Choose CSV":" Choose spreadsheet";
  $("#hint").textContent=(pair?"Two files · ":"")+(id===80?"CSV":"XLSX or CSV")+" · 10 MB each · 150,000 cells per sheet";
  let worker,files=[],pending=[],timer,revision=0,options={},columns=[],sheets=[],delimiters=[];
  function dispose(){
    clearTimeout(timer);
    revision++;
    worker?.terminate();
    worker=null;
  }
  function receive(batch){
    clear();
    const selected=pair && pending.length && batch.length===1?[...pending,...batch]:batch;
    if(selected.length>(pair?2:1) || selected.some(f=>!f.size || f.size>1e7 ||
        !(id===80?/\.csv$/i:/\.(xlsx|csv)$/i).test(f.name))){
      say("Choose "+(pair?"two CSV or XLSX files":id===80?"one CSV file":"one CSV or XLSX file")+" up to 10 MB each.");
      return;
    }
    dispose();
    controls.replaceChildren();
    list.replaceChildren();
    pending=[];
    if(pair && selected.length===1){
      pending=selected;
      say(selected[0].name+" selected. Add the second file.");
      pick.lastChild.textContent=" Add second file";
      add(list,"button","Start again",()=>{pending=[];list.replaceChildren();clear();pick.lastChild.textContent=" Choose two files";});
      return;
    }
    files=selected;
    pick.lastChild.textContent=pair?" Change files":" Change file";
    say("Reading spreadsheet…");
    worker=new Worker("/table-worker.js");
    worker.onerror=()=>{dispose();work.inert=false;say("Couldn’t load the spreadsheet tools. Check your connection and try again.");};
    worker.postMessage({files});
    worker.onmessage=({data})=>{
      if(data.rev!==undefined && data.rev!==revision)return;
      if(data.error){work.inert=false;say(data.error);return;}
      if(data.names) setup(data.names);
      else if(data.data){
        work.inert=false;
        clear();
        save(new Blob([data.data],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"}),tools[id][0]+".xlsx");
        say("Your new workbook is ready.");
      } else if(data.rev===revision){
        if(data.columns){columns=data.columns;settings();}
        else preview(data);
      }
    };
  }
  function dropdown(parent,label,values){
    const field=add(parent,"label",label);
    const input=add(field,"select","");
    input.ariaLabel=label;
    for(const value of values)add(input,"option",value);
    return input;
  }
  function check(parent,label,checked){
    const field=add(parent,"label",label);
    const input=add(field,"input","");
    input.type="checkbox";
    input.checked=checked;
    field.prepend(input);
    return input;
  }
  function setup(names){
    const row=add(list,"div","");
    row.className="tableOptions";
    sheets=[];delimiters=[];options={};
    files.forEach((f,i)=>{
      const area=add(row,"div","");
      add(area,"strong",f.name);
      if(/\.csv$/i.test(f.name)){
        delimiters[i]=dropdown(area,"Separator",["Auto","Comma","Semicolon","Tab","Pipe"]);
      } else sheets[i]=dropdown(area,"Worksheet",names[i]);
    });
    if(!pair)options.header=check(row,"First row has headings",true);
    row.onchange=()=>refresh(true);
    refresh(true);
  }
  function settings(){
    controls.replaceChildren();
    const fields=add(controls,"div","");
    fields.className="tableOptions";
    options={header:options.header};
    const all=[73,74,79].includes(id);
    if([73,74,75,76,78,79,82].includes(id)){
      options.a=dropdown(fields,id===82?"Old amount":id===75?"First column":"Column",all?[id===79?"All columns":"Whole row",...columns]:columns);
      if([75,82].includes(id)){
        options.b=dropdown(fields,id===82?"New amount":"Second column",columns);
        options.b.selectedIndex=Math.min(columns.length-1,1);
      }
    }
    if([73,74].includes(id))options.ignoreCase=check(fields,"Ignore capitalisation",false);
    if([75,76].includes(id)){
      const label=add(fields,"label","Separator");
      const box=add(label,"input","");
      box.value=" ";
      box.maxLength=12;
      box.placeholder=id===75?"No separator":"Enter separator";
      options.separator=box;
      const choices=add(fields,"div","");
      choices.className="separators";
      for(const [name,value] of [["Space"," "],["Comma",","],["Dash","-"],["Slash","/"]]){
        add(choices,"button",name,()=>{box.value=value;refresh();});
      }
      if(id===76)options.first=check(fields,"Split at first separator only",true);
    }
    if(id===78)options.us=dropdown(fields,"Date order",["Day first (UK)","Month first (US)"]);
    fields.oninput=()=>refresh();
    refresh();
  }
  function refresh(inspect=false){
    clearTimeout(timer);
    clear();
    if(inspect)controls.replaceChildren();
    controls.querySelector(".tableOutput")?.remove();
    const rev=++revision;
    say("Checking rows…");
    timer=setTimeout(()=>{
      const o=options;
      worker.postMessage({id,rev,inspect,header:!!o.header?.checked,
        sheets:files.map((_,i)=>sheets[i]?.selectedIndex||0),
        delimiters:files.map((_,i)=>["",",",";","\t","|"][delimiters[i]?.selectedIndex||0]),
        a:o.a?.selectedIndex-([73,74,79].includes(id)?1:0),b:o.b?.selectedIndex,
        first:o.first?.checked,ignoreCase:o.ignoreCase?.checked,separator:o.separator?.value,us:o.us?.selectedIndex===1});
    },100);
  }
  function preview({sample,marked,note,count}){
    say("");
    const area=add(controls,"div","");
    area.className="tableOutput";
    add(area,"strong",note);
    add(area,"p","Preview · "+sample.length+" of "+count+" rows");
    const scroll=add(area,"div","");
    scroll.className="tableScroll";
    scroll.tabIndex=0;
    const table=add(scroll,"table","");
    sample.forEach((row,i)=>{
      const line=add(table,"tr","");
      if(marked.includes(i))line.className="duplicate";
      row.forEach(v=>add(line,!i && (pair || options.header.checked)?"th":"td",v));
    });
    if([75,76,82].includes(id))scroll.scrollLeft=scroll.scrollWidth;
    add(area,"p","New XLSX · Values only, including hidden rows and columns. Other sheets, formulas and original formatting are left out.");
    add(area,"button","Create Excel file",()=>{
      clear();
      work.inert=true;
      say("Building workbook…");
      worker.postMessage({save:true});
    }).className="makeTable";
    if(!pair){
      const links=add(area,"details","");
      add(links,"summary","Try another fix with this file");
      for(let n=73;n<=82;n++)if(n!==id && (n!==80 || /\.csv$/i.test(files[0].name)))
        add(links,"button",tools[n][1],()=>openTool(n,files));
    }
  }
  return {receive,dispose};
}
