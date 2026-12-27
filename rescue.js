// One alternative for each published instruction, keyed by collection and task.
// Render as plain HTML disclosures so every step also has help in the full list.
const tips = {
  "email-help":{
    "undo-gmail":[
      "Check the bottom of the Gmail window straight away. If the little message has already disappeared, the undo window has closed. Continue to the next step.",
      "Open Sent, find the message and choose Reply. Check the address again before sending a correction. Deleting your sent copy won’t remove theirs.",
      "The Gmail phone app may not show the time setting. Use Gmail in a computer browser, select the cog, then See all settings. Look on the General tab."],
    "recall-outlook":[
      "Open the folder list on the left. Choose Sent Items in the account you used. Open the message in a separate window instead of just highlighting it.",
      "Expand the toolbar or look under the three dots on the message. If Recall is missing, check the account limits in the next step. Deleting your copy won’t recall it.",
      "If a recall report never arrives, assume the person may still see the message. For a sensitive work email, tell your organisation’s IT team promptly."],
    away:[
      "Try typing automatic replies into the search box in Outlook settings. In Gmail search the General settings page for vacation or out of office.",
      "If the date boxes are grey, enable automatic replies first, then select the option for a time range. Check the end date and time together.",
      "Can’t find Save? Scroll to the bottom of the settings panel. Reopen it afterwards to check the switch stayed on."],
    signature:[
      "Start a new email and look on the Insert tab for Signature. In Gmail, look for the pen icon at the bottom of the draft.",
      "If there’s nothing to edit, create a new signature first. Give it a short name, then type the text in the larger box below.",
      "Try inserting the signature manually in a new draft. If that works, check which signature is set as the default for that address."],
    later:[
      "Use the small arrow next to Send, or the three dots on a phone. Leave the draft unsent if you can’t see a scheduling option.",
      "Choose the custom date and time option if none of the suggestions suit you. Double-check morning or afternoon before confirming.",
      "Expand the folder list for the sending account. Check Sent as well as the scheduled folder before trying again to avoid sending twice."],
    rules:[
      "In new Outlook, try Settings → Mail → Rules. In Gmail on a computer, use the sliders icon at the right of the search box.",
      "Create the destination folder or label first. If you can’t see it in the list, cancel and reopen the rule editor.",
      "If nothing moves, compare the actual email address with the rule. A display name can hide a different address. Check that the rule is enabled."],
    deleted:[
      "In Gmail, try typing in:anywhere followed by a space and the sender’s name in the search bar. In Outlook, widen the search to all folders.",
      "On a small screen, select the message first to reveal the folder icon or the three dots. Look for Move or Move to.",
      "Check the web version of your mailbox if recovery is missing in the app. Permanently deleted mail may be unavailable. Ask the sender for another copy."],
    block:[
      "Use the three dots on the individual message, beside Reply. The three dots at the top of the browser open a different menu.",
      "If a message still gets through, check the address after the @ sign. The same display name can be used by several senders.",
      "If Report is hidden, check the message menu or Junk menu. Leave links and attachments closed while you check with someone you trust."],
    attach:[
      "On a computer, try dragging the file from its folder into the open draft. On a phone, look for a plus sign or paperclip in the draft toolbar.",
      "Try Recent in the file picker. If you only see photos, go back and choose Files or Browse instead.",
      "Check for an attachment name below the subject or at the bottom of the draft. If there’s only a cloud link, check that the recipient can open it."],
    onedrive:[
      "Use OneDrive in a browser. Select the circle beside the folder name, then look for Share in the top bar or the three-dot menu.",
      "Look for the cog beside Copy link. If your organisation has disabled the option you need, ask the folder owner for help before sending anything.",
      "Right-click the folder in OneDrive and look for Manage access. Check both the people and the links listed there."],
    storage:[
      "Try has:attachment in the Gmail search box to find messages with files. Add a sender’s name to narrow down the list.",
      "Expand More in the folder list. Bin may be called Trash. If you’re unsure about a message, leave it there until you’ve checked your saved copy.",
      "Check the account picture on the storage page. If you have more than one Google account, make sure it’s the one with the warning."]
  },
  "office-help":{
    numbers:[
      "In Word for Windows, press Alt + Q and type page number. Choose the command to insert one. If you’re reading a preview, open the document for editing first.",
      "Double-click the top or bottom margin of the first page. The Header & Footer tab appears while you’re editing that area."],
    landscape:[
      "Highlight the words or table first. In desktop Word for Windows, look at the bottom right of the Page Setup group for a tiny diagonal arrow.",
      "If Selected text is missing, cancel and reselect the content. The Orientation button on its own can change the entire document."],
    section:[
      "In Word for Windows, Ctrl + Shift + 8 shows or hides formatting marks. Check that the dotted line says Section Break rather than Page Break.",
      "Try putting the cursor immediately after the break and pressing Backspace once. Undo straight away if the wrong text or layout changes."],
    signature:[
      "Find the picture in File Explorer and drag it into your Word document. If it’s on your phone, save a copy to the computer first.",
      "Click the picture once to show Picture Format. If it moves unexpectedly, choose Layout Options → In Line with Text."],
    contents:[
      "If Heading 1 is hidden, expand the Styles gallery on Home. Making text large or bold by hand doesn’t mark it as a heading.",
      "In desktop Word, search for Table of Contents using Alt + Q. If the list is empty, check the chapter titles use heading styles.",
      "Right-click inside the contents list and look for Update Field. If there’s no update option, check that the list was created automatically."],
    shrink:[
      "Click a photo on a slide, rather than the slide background. If you see Shape Format, select a photograph instead.",
      "If the resolution you want is unavailable, try one of the offered lower resolutions on the copy. Higher detail cannot be restored by increasing it later.",
      "Compress Media may be absent outside PowerPoint for Windows or when no media is embedded. Check the saved file size before changing anything else."],
    slides:[
      "Press Ctrl + P in desktop PowerPoint for Windows. Look under Settings for the menu containing the current slide layout.",
      "Look for a grid of miniature slides labelled Handouts. If only browser print options appear, open the presentation in desktop PowerPoint."]
  },
  "excel-help":{
    mean:[
      "Click the first empty cell under your numbers. On Home, open the arrow beside AutoSum and choose Average. Check the highlighted cells before pressing Enter.",
      "If the formula appears as text, set the result cell to General and re-enter it. Check that the range includes the numbers and excludes the result cell."],
    freeze:[
      "If the menu says Unfreeze Panes, choose it first. Scroll back to the very top of the sheet and try Freeze Top Row again.",
      "For rows 1 and 2, click A3. Choose Freeze Panes from the menu, rather than the option that freezes only the top row."],
    wrap:[
      "On Windows, select the cell and press Ctrl + 1. Open Alignment, tick Wrap text and choose OK.",
      "Move the pointer to the line below the row number on the left. When it becomes a double arrow, drag down until the whole sentence appears."],
    print:[
      "Try Page Layout → Scale to Fit in Excel for Windows. Set Width and Height to one page, then inspect the print preview.",
      "If it’s unreadable, leave Width at one page and change Height to Automatic. More pages are often easier to read."],
    xlookup:[
      "Try a practice sheet first. Put P01 in A2, 5 in B2 and P01 in D2. Click E2 before entering the formula.",
      "If Excel rejects the formula, your regional settings may use semicolons between arguments. Try the Insert Function button marked fx to fill in the boxes.",
      "A #NAME? error can mean this Excel version lacks XLOOKUP. The VLOOKUP example works when the code is in the left column."],
    vlookup:[
      "Test with just one row first. Put P01 in A2 and D2, and 5 in B2. Leave E2 empty for the answer.",
      "If the formula won’t enter, click fx beside the formula bar and search for VLOOKUP. Enter D2, A2:B20, 2 and FALSE in the four boxes.",
      "Copy a known code from column A directly into D2. If this works, check your original entry for spaces or missing leading zeros."],
    strip:[
      "In B2 use the fx button beside the formula bar and choose SUBSTITUTE. Set Text to A2, Old_text to the unwanted character and New_text to two double quotes for an empty string.",
      "If the little square is hard to drag, copy B2, select the cells below it and paste. Check the final row before replacing any values."],
    list:[
      "Use two spare cells on the same sheet. Type Yes in F1 and No in F2. Leave the cell where you want the menu empty.",
      "Open Data → Data Validation and select List first. Click inside Source and drag over F1 and F2 instead of typing the range.",
      "The arrow usually appears only when you select the cell. If it’s missing, reopen Data Validation and check In-cell dropdown."]
  },
  "pdf-help":{
    excel:[
      "Press Ctrl + P in Excel for Windows to see the preview. Use the page arrows below it to check for blank pages or columns on their own.",
      "If Save As is missing, look for Save a Copy or File → Export → Create PDF/XPS. Check which sheets are selected before exporting."],
    slides:[
      "Try File → Save As or Save a Copy and open the file type list. Choose PDF. Don’t simply rename the presentation.",
      "If you want several slides per sheet, try File → Print → Handouts, then choose Microsoft Print to PDF on Windows."],
    presentation:[
      "Check Downloads for a ZIP file. Extract it before inserting pictures. If the PDF is protected, ask its owner for the slides or an editable copy.",
      "Drag the first extracted image from its folder onto a blank slide. Use a corner handle to keep the proportions.",
      "If export asks for a subscription, you can still use the image method. For editable slides, ask the author for the original presentation."],
    searchable:[
      "Look for a magnifying glass in the PDF viewer. Search for a clear, short word you can see. If you can’t select any letters, the page may be a picture.",
      "Search Acrobat’s tools for OCR or Recognize Text. The free reader may not offer this. Check whether your scanner has a Searchable PDF option instead.",
      "Close and reopen the saved copy to test it. For poor results, check the language and whether the scanned pages are straight and legible."],
    ebook:[
      "Check that the file actually ends in .epub. If it’s only a shortcut or a library loan, ask the provider whether a PDF is available.",
      "If the pages look cramped, check the paper size in the PDF output settings before converting a fresh copy. Keep the EPUB for adjustable reading."],
    resize:[
      "Look at the upload instructions. KB or MB refers to file size. A4, inches or millimetres refers to the physical page.",
      "If you see only a printer name, open the destination menu first. Choose Save as PDF and expand More settings to reveal the paper choices.",
      "Compare the first and last pages with the original. If a signature or form field is missing, keep the original and ask the recipient which version they need."],
    numbers:[
      "If the original is missing and you only have a few pages, add a small text box near the bottom of each page. Check for existing footers first.",
      "Search Acrobat’s tools for header and footer. If it requires a paid feature, use the manual method on the previous step for short documents."],
    compare:[
      "On Windows, open the PDFs in separate windows. Press Windows key + Left Arrow in one window and Windows key + Right Arrow in the other.",
      "Try selecting a single word first. If the whole page behaves like a photo, compare it visually or use text recognition on a copy.",
      "If Compare Files isn’t available, compare one pair of pages at a time. Check dates, amounts and any added or missing pages separately."]
  },
  "computer-help":{
    mac:[
      "Open the Apple menu at the top left of the screen and choose Force Quit. On some keyboards the Option key is labelled Alt.",
      "Look for the app labelled Not Responding. If the app has recovered, cancel and save your work normally. Finder uses Relaunch instead."],
    site:[
      "Open a private window with Ctrl + Shift + N in Chrome or Edge on Windows. Type the familiar address yourself to rule out an old bookmark.",
      "If you have no mobile data, try another device or check again later. Don’t enter private links or sign-in details into a third-party status checker."],
    bookmarks:[
      "In Chrome open the three dots, then Bookmarks and lists → Bookmark manager. Check Other bookmarks and Mobile bookmarks too.",
      "Look for the three dots inside Bookmark Manager, separate from the browser menu. Import needs a previously saved bookmarks file.",
      "Before changing profiles or sync settings, export any bookmarks you can still see. Check another browser or device for a surviving copy."],
    chrome:[
      "Press the Windows key, type startup apps and open the matching setting. If Chrome isn’t listed, see whether it opens only after a restart.",
      "In Chrome settings, use the search box to find On startup. If a setting is controlled by your organisation, ask your IT team."],
    reset:[
      "If you only need to restart, choose Start → Power → Restart after saving work. Reset this PC is a different operation that removes apps.",
      "Open several files directly from your backup. If you can’t access the backup or the recovery key you need, stop here. Never paste a recovery key into a help box.",
      "Search Windows settings for Recovery. If the choices differ from the guide, cancel before confirming anything. Ask IT or a trusted technician to check the options."],
    lines:[
      "If it’s a laptop with no external display, skip the cable check. Note whether the lines also appear during startup.",
      "If you can’t use another monitor, open the screenshot on another device you own. A photo taken with a camera will include the screen defect too.",
      "Note whether the lines stay in one place, change colour or appear only in one app. A photo of a blank desktop can help support see the fault without showing personal files."],
    large:[
      "Press Windows key + E. Open Downloads, right-click a blank area and look for Sort by → Size. Folders may have no size shown.",
      "Press the Windows key and type storage settings. Allow time for the categories to finish calculating before deciding what to review."],
    restore:[
      "If the Recycle Bin icon is missing, type Recycle Bin into the File Explorer address bar. On Mac, look at the end of the Dock for the Bin.",
      "Check the cloud service in a browser using the same account. If Previous Versions is empty, a backup may never have been set up.",
      "Try another copy before attempting recovery. Check email attachments, a separate backup or a copy shared with someone else."],
    duplex:[
      "If you see Save as PDF, select your actual printer first. Look under Properties, Preferences or More settings for a two-sided option.",
      "If duplex is missing, check the printer model’s manual for manual double-sided printing. Test with two numbered pages before printing the whole document."],
    archive:[
      "Check the download has finished. If right-click shows only a short menu in Windows 11, choose Show more options.",
      "If the file is password-protected, ask the sender for the password through a trusted channel. On a managed computer, ask IT before installing software.",
      "If extraction fails partway through, check for a missing part of a multi-file archive. Ask the sender to resend a complete copy if needed."],
    duplicates:[
      "Try searching the folder for part of the file name without the number in brackets. Change to Details or List view to compare results.",
      "On Windows right-click each file and choose Properties. On Mac use Get Info. If the versions differ, keep both until you’ve opened them.",
      "If the files are in a shared or synced folder, moving them may affect other people. Leave them in place until you know who needs them."]
  }
};

export function rescueSteps(slug,id,count){
  const rows=tips[slug][id];
  if(rows?.length!==count || rows.some(tip=>!tip)) throw Error("Missing rescue tip for "+slug+"/"+id);
  return rows.map(tip=>`<details class="rescue">
    <summary>I’m stuck</summary>
    <div class="rescueTip"><strong>Try this</strong><div>${tip}</div>
      <button type="button" class="readProblem" hidden aria-haspopup="dialog">Explain a screenshot or message</button>
      <a class="readerLink" href="/explain/" target="_blank" rel="noopener">Explain a message in a new tab</a>
    </div>
  </details>`);
}
