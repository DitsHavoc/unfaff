// Build-time illustrations. Each entry follows the ordered steps in everyday.js.
// The last item in a trail is the control or result to look for.
const examples = {
  "email-help": {
    "undo-gmail":["Message sent | Undo","New message | Correction to my last email","Undo Send | 30 seconds"],
    "recall-outlook":["Sent Items | Open message","Message | Recall Message","Same organisation | Check recall report"],
    away:["Settings | Accounts | Automatic replies","Automatic replies | On ✓","External senders | Check before saving"],
    signature:["Accounts | Signatures","New messages | My signature","New message | Best wishes, Sam"],
    later:["New message | Send ▾","Schedule send | Monday, 9 am","Gmail | Scheduled"],
    rules:["Rules | Create rule","From school | School folder","Inbox | School (1)"],
    deleted:["Folders | Deleted Items","Move | Inbox","Deleted Items | Recover items"],
    block:["Outlook | Block | Block sender","Blocked sender | Junk","Suspicious message | Report phishing"],
    attach:["New message | Attach file","Downloads | Letter.pdf | Open","To Sam | Letter.pdf ✓"],
    onedrive:["Project folder | Share","Specific people | Can view","Shared folder | Manage access"],
    storage:["Search mail | larger:10M","Bin | Review messages","Storage | Gmail · Drive · Photos"]
  },
  "office-help": {
    numbers:["Insert | Page Number","Header & Footer | Different First Page ✓"],
    landscape:["Layout | Page Setup ↘","Landscape | Selected text"],
    section:["Home | ¶","Before Section Break | Delete"],
    signature:["Insert | Pictures | This Device","Picture Format | Crop"],
    contents:["Home | Heading 1","References | Table of Contents","Update Table | Update entire table"],
    shrink:["Picture Format | Compress Pictures","Resolution | 150 ppi","File | Info | Compress Media"],
    slides:["File | Print | Full Page Slides","Handouts | 3 Slides"]
  },
  "excel-help": {
    mean:["sheet:A2|A3|A4|2|4|6","sheet:Total|Count|Average|12|3|4"],
    freeze:["View | Freeze Panes | Freeze Top Row","Keep rows 1–2 | Select A3"],
    wrap:["Home | Wrap Text","Format | AutoFit Row Height"],
    print:["File | Print | Fit Sheet on One Page","Scaling | Fit All Columns on One Page"],
    xlookup:["sheet:A2|B2|D2|P01|£5|P01","sheet:D2|Match|E2|P01|A2|£5","Search A2–A20 | Return B2–B20"],
    vlookup:["sheet:A2|B2|D2|P01|£5|P01","sheet:D2|Column|E2|P01|2|£5","P01 ≠ P 01 | Check spaces"],
    strip:["sheet:A2|Remove|B2|AB-12|-|AB12","Paste Special | Values"],
    list:["sheet:Cell|F1|F2|Choice|Yes|No","Data Validation | List | =$F$1:$F$2","Choose ▾ | Yes | No"]
  },
  "pdf-help": {
    excel:["File | Print | Preview","Save As | PDF | Options"],
    slides:["File | Export | Create PDF/XPS","Options | Handouts | Publish"],
    presentation:["PDF | Page 1.png","Insert | Pictures | This Device","Acrobat | Convert | PowerPoint"],
    searchable:["keys:Ctrl + F","Scan & OCR | Recognize Text","Find “invoice” | 1 match"],
    ebook:["Calibre | Add books","Convert books | Output format | PDF"],
    resize:["Smaller file | Compress PDF","Save as PDF | Paper size | A4","Original.pdf | New A4 copy.pdf"],
    numbers:["Edit PDF | Add text | 1","Header and footer | Insert Page Number"],
    compare:["Version 1 · 100% | Version 2 · 100%","Old text | New text | Compare","Compare Files | Old → New"]
  },
  "computer-help": {
    mac:["keys:Option + Command + Esc","Frozen app | Force Quit"],
    site:["Another site | Does it load?","Phone | Mobile data"],
    bookmarks:["keys:Ctrl + Shift + O","Bookmark Manager | ⋮ | Import bookmarks","Backup | Bookmarks.html"],
    chrome:["Apps | Startup | Chrome off","On startup | Open the New Tab page"],
    reset:["Slow computer | Check first","Backup ✓ | Recovery key ✓","System | Recovery | Review options"],
    lines:["Restart | Check sign-in screen","Screenshot | Check another display","Support notes | Lines before sign-in"],
    large:["Downloads | Details | Size ↓","Settings | System | Storage"],
    restore:["Recycle Bin | Restore","Folder | Restore previous versions","Still missing? | Pause and get help"],
    duplex:["Print | Print on Both Sides","Portrait | Flip on long edge"],
    archive:["Archive.7z | Extract All","7-Zip | Extract files","Extracted folder | Check contents"],
    duplicates:["Photo.jpg | Photo (1).jpg","Compare | Size · Date · Contents","Unsure? | Move to review folder"]
  }
};

export function examplePanels(slug,id,count){
  const rows=examples[slug][id];
  if(rows?.length!==count) throw Error("Missing example for "+slug+"/"+id);
  return rows.map(row=>{
    const kind=/^(keys|sheet):/.exec(row)?.[1] || "trail";
    const content=kind==="trail"?row:row.slice(kind.length+1);
    const cells=content.split(kind==="keys"?" + ":"|").map(x=>x.trim());
    const body=kind==="keys"?cells.map(x=>`<kbd>${x}</kbd>`).join(" + "):
      kind==="sheet"?cells.map(x=>`<span>${x}</span>`).join(""):
      cells.map(x=>`<span>${x}</span>`).join('<i>›</i>');
    return `<div class="examplePanel" aria-hidden="true"><div>Example</div><div class="demo-${kind}">${body}</div></div>`;
  });
}
