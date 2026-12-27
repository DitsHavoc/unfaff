// Editorial titles and short answers for the full guides. Keep each URL stable
// independently of the wording in the interactive topic picker.
export const topics = {
  "email-help":{
    "undo-gmail":["unsend-email-gmail","How to unsend an email in Gmail","Click Undo beside Message sent straight away. If it has disappeared, you can’t recall that email. You can extend the time limit for future messages."],
    "recall-outlook":["recall-email-outlook","How to recall an email in Outlook","Open the message from Sent Items and look for Recall Message. It needs an eligible work or school account and a recipient in the same organisation."],
    away:["out-of-office-reply","Set an out-of-office reply in Outlook or Gmail","Look for Automatic replies in Outlook or the vacation responder in Gmail. Set an end date so your reply stops when you return."],
    signature:["change-email-signature","Change your email signature in Outlook or Gmail","Choose the signature for the address you send from. New messages and replies can have different defaults, so check both."],
    later:["schedule-email","Schedule an email in Outlook or Gmail","Use the arrow beside Send to choose a delivery time. In classic Outlook for Windows, look for Delay Delivery instead."],
    rules:["email-rules-and-filters","Create an Outlook rule or Gmail filter","Start with one message from the sender. Use its address to send future messages to a folder in Outlook or apply a label in Gmail."],
    deleted:["recover-deleted-email","Recover a deleted email in Outlook or Gmail","Check Deleted Items in Outlook or Bin in Gmail first. If the email is missing, search archived mail and check your recovery options."],
    block:["block-email-sender","Block a sender in Outlook or Gmail","Open the menu for the individual message and choose Block. Check the sender’s address first, especially if several people share a display name."],
    attach:["attach-file-to-email","How to attach a file to an email","Choose the paperclip in your draft and select the file from your device. Check whether you’ve attached a copy or shared a cloud link."],
    onedrive:["share-onedrive-folder","Share a OneDrive folder with specific people","Select the folder, choose Share and restrict the link to the people you choose. Use Can view if they only need to read the files."],
    storage:["free-up-gmail-storage","How to free up Gmail storage","Search Gmail for larger:10M to find messages over 10 MB. Check attachments before deleting mail and see whether Drive or Photos uses more space."]
  },
  "office-help":{
    numbers:["add-page-numbers-word","How to add page numbers in Word","Use Insert → Page Number to number the document automatically. Turn on Different First Page if the cover should have no number."],
    landscape:["one-landscape-page-word","Make just one page landscape in Word","Select the content that needs more width. In desktop Word, use Page Setup to apply landscape orientation to the selection."],
    section:["remove-section-break-word","Remove a section break in Word","Show hidden formatting marks to find the section break. Save a copy first because removing a break can change headers, margins and page layout."],
    signature:["insert-signature-word","Insert a handwritten signature in Word","Insert a picture of your signature, crop the edges and resize it to fit. Check whether the recipient requires a digital signature instead."],
    contents:["table-of-contents-word","Make a table of contents in Word","Apply Heading 1 and Heading 2 to your titles, then insert an automatic table. Update the whole table after you change the headings."],
    shrink:["reduce-powerpoint-file-size","How to reduce a PowerPoint file size","Compress pictures across your presentation, then check for large embedded videos. Work on a copy so the originals keep their quality."],
    slides:["print-multiple-slides","Print multiple PowerPoint slides per page","In the Print menu, change Full Page Slides to a Handouts layout. Choose three slides per sheet for space to write notes."]
  },
  "excel-help":{
    mean:["average-in-excel","Calculate the mean in Excel with AVERAGE","Enter =AVERAGE(A2:A10) in an empty cell to find the mean of those values. Blank cells are ignored and zeros are included."],
    freeze:["freeze-rows-excel","Freeze the top row or several rows in Excel","Use View → Freeze Panes to keep headings visible. For more than one row, select the first cell below all the rows you want to keep."],
    wrap:["wrap-text-excel","How to wrap text in an Excel cell","Choose Wrap Text on the Home tab. If you can still see only part of the sentence, adjust the row height as well."],
    print:["print-excel-one-page","Print an Excel spreadsheet on one page","Select Fit Sheet on One Page in the print settings. If the result is too small, fit just the columns and allow more pages vertically."],
    xlookup:["xlookup-example","How to use XLOOKUP in Excel","Find a product code in one column and return its price from another. This example includes a message for codes that aren’t in your list."],
    vlookup:["vlookup-example","How to use VLOOKUP in Excel","Use FALSE for an exact match. This example finds a product code in the first column of a table and returns the price from the second."],
    strip:["remove-characters-excel","Remove unwanted characters in Excel","Use SUBSTITUTE to remove a dash or another character from each cell. Put the result in a spare column so you can check it against the original."],
    list:["drop-down-list-excel","Create a drop-down list in Excel","Write your choices in spare cells and select List in Data Validation. Try a two-option menu with Yes and No before adding more choices."]
  },
  "pdf-help":{
    excel:["save-excel-as-pdf","How to save Excel as a PDF","Check the page breaks in print preview, then save as PDF. Choose whether to include the active sheets or the entire workbook."],
    slides:["save-powerpoint-as-pdf","Save PowerPoint slides as a PDF","Export the presentation as a PDF in desktop PowerPoint. Choose slides for one per page or handouts for several slides on each sheet."],
    presentation:["pdf-to-powerpoint","How to put a PDF into PowerPoint","For a slide that looks like the page, turn the PDF into images. If you need to edit the text, use an export tool or ask for the original slides."],
    searchable:["make-pdf-searchable","Make a scanned PDF searchable with OCR","Text recognition adds searchable words to a scan. Try finding a word in the PDF first, then check names and numbers after recognition."],
    ebook:["epub-to-pdf","How to convert an EPUB to PDF in Calibre","For a book you have permission to convert, use Calibre’s Convert books option. Check the page size and line breaks in the finished PDF."],
    resize:["resize-pdf-to-a4","Resize a PDF to A4 or a smaller file size","For A4, change the paper size when saving a print copy. For an upload limit in MB, use PDF compression. Keep the original if it contains form fields."],
    numbers:["number-pdf-pages","How to add page numbers to a PDF","Number the original document before exporting, add individual numbers to a few PDF pages or use a footer for automatic numbering in Acrobat Pro."],
    compare:["compare-pdf-files","How to compare two PDF files","For wording changes, compare the text from both files. For images, signatures or layout, check the pages side by side or use a visual report."]
  },
  "computer-help":{
    mac:["force-quit-mac","How to force quit a frozen Mac app","Press Option + Command + Esc to open Force Quit. Select only the app that has stopped responding. Unsaved changes may be lost."],
    site:["is-a-website-down","Is a website down or is it my connection?","Try another site, then the same public page in a private window and on mobile data. Compare the results before changing your network settings."],
    bookmarks:["restore-chrome-bookmarks","How to find missing Chrome bookmarks","Check your Chrome profile and Bookmark Manager first. If only the bookmarks bar is missing, you may just need to show it again."],
    chrome:["stop-chrome-at-startup","Stop Chrome opening when Windows starts","Check Startup apps in Windows. If Chrome only brings back old tabs when you open it yourself, check the browser’s On startup setting."],
    reset:["before-resetting-windows","What to check before resetting Windows 11","Back up your files and check you can open them. Even Keep my files removes apps and settings. Check whether you need a BitLocker recovery key."],
    lines:["lines-on-screen","Vertical lines on a computer screen","Check when the lines appear and view a screenshot on another display. These checks can help narrow down whether the screen or cable is involved."],
    large:["find-large-files-windows","Find large files taking up space in Windows","Sort Downloads by size in File Explorer. Use Windows storage settings for a wider view before deciding what you can safely move."],
    restore:["recover-deleted-files","How to recover a deleted file on Windows or Mac","Look in Recycle Bin or Trash first. If the file was synced, check the cloud service’s own bin before looking for an older backup."],
    duplex:["print-double-sided","How to print double-sided","Look for Two-sided or Duplex in the printer settings. For a portrait document that turns like a book, choose long-edge binding."],
    archive:["open-rar-and-7z","Open RAR and 7z files on Windows","Try Extract All on a recent version of Windows 11. If the option is missing or the archive needs a password, check the alternatives below."],
    duplicates:["find-duplicate-files","How to spot duplicate files safely","Sort files by name, then compare their contents before moving anything. A similar name or matching file size alone doesn’t prove two files are identical."]
  }
};

export const guidePath=(group,id)=>"guides/"+topics[group][id][0];

// Only recommend reading that directly supports the tool in use.
const reading={
  "zip-files":["open-rar-and-7z","attach-file-to-email"],
  "unzip-files":["open-rar-and-7z"],
  "find-downloads":["recover-deleted-files","find-large-files-windows","find-duplicate-files"],
  "delete-page-in-word":["remove-section-break-word","add-page-numbers-word","one-landscape-page-word"],
  "word-to-pdf":["number-pdf-pages","table-of-contents-word"],
  "pdf-to-word":["make-pdf-searchable","compare-pdf-files"],
  "compare-text":["compare-pdf-files"],
  "edit-pdf":["number-pdf-pages","resize-pdf-to-a4"],
  "pdf-to-png":["pdf-to-powerpoint"],
  "compress-pdf":["resize-pdf-to-a4","make-pdf-searchable"],
  "scan-document":["make-pdf-searchable","print-double-sided"],
  "extract-text":["make-pdf-searchable"],
  "compress-image":["attach-file-to-email","reduce-powerpoint-file-size"],
  "csv-to-excel":["save-excel-as-pdf","freeze-rows-excel","wrap-text-excel"],
  "compare-spreadsheets":["vlookup-example","xlookup-example"],
  "clean-spaces":["remove-characters-excel"],
  "remove-duplicate-rows":["find-duplicate-files"],
  "screen-test":["lines-on-screen"],
  "clear-cache":["is-a-website-down","restore-chrome-bookmarks"]
};
export const toolReading=Object.fromEntries(Object.entries(reading).map(([tool,slugs])=>[
  tool,slugs.map(slug=>["guides/"+slug,Object.values(topics).flatMap(Object.values).find(t=>t[0]===slug)[1]])
]));
