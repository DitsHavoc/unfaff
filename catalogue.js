export const additions = [
  [
    "clear-cache",
    "Clear My Cache",
    "Computer",
    "Refresh a stubborn site without losing your logins.",
    "Choose your browser. Clear cached files only. Cookies and saved passwords are separate settings.",
  ],
  [
    "delete-page-in-word",
    "Delete a Page in Word",
    "Computer",
    "Remove a blank page, a page break or a whole page.",
    "Save a copy first. Pick your version of Microsoft Word, then choose what you can see.",
  ],
  [
    "screen-recorder",
    "Screen Recorder",
    "Computer",
    "Record your screen on Mac or Windows.",
    "Pick a tab, window or screen. Hide private notifications first. Video only, up to five minutes. On a Mac you can also press Shift + Command + 5, choose a recording area and click Record.",
  ],
  [
    "pdf-to-word",
    "PDF to Word",
    "PDFs",
    "Turn selectable PDF text into an editable Word document.",
    "Exports text in reading order as DOCX. Images, tables and page layout are omitted. For a scan, use Extract Text on a screenshot.",
  ],
  [
    "edit-pdf",
    "Edit a PDF",
    "PDFs",
    "Add text, highlights and handwritten notes to a PDF.",
    "Choose a page, then tap to add text or drag to draw. Marks are added over the original. They cannot replace underlying text or securely redact it.",
  ],
  [
    "compress-pdf",
    "Compress PDF",
    "PDFs",
    "Make a scan or photo PDF smaller.",
    "Creates a flat image of each page. Searchable text, form fields, links and signatures will be lost. Keep your original. Up to 50 pages.",
  ],
  [
    "sign-pdf",
    "Sign a PDF",
    "PDFs",
    "Draw your signature directly onto a page.",
    "Draw with a finger or mouse, then save a copy. This adds a visible mark only and does not certify identity.",
  ],
  [
    "remove-background",
    "Remove Background",
    "Images",
    "Make a solid background transparent.",
    "Tap a background colour to remove similar pixels connected to that point. Adjust tolerance for shadows. Best for logos and plain backgrounds.",
  ],
  [
    "jpg-to-png",
    "JPG to PNG",
    "Images",
    "Save a JPEG as a lossless PNG copy.",
    "PNG prevents further JPEG compression on save but cannot recover lost detail. The file may grow.",
  ],
  [
    "png-to-jpg",
    "PNG to JPG",
    "Images",
    "Turn a PNG into a shareable JPEG.",
    "Transparent areas turn white. Choose PNG instead if you need to preserve transparency.",
  ],
  [
    "qr-code",
    "QR Code Maker",
    "Text",
    "Turn a link or text into a printable QR code.",
    "Include https:// for web addresses. Scan the finished code before printing. The content is visible to anyone who scans it.",
  ],
  [
    "microphone-test",
    "Microphone Test",
    "Computer",
    "Watch a live meter while you speak.",
    "Allow microphone access, then speak at your usual volume. Nothing is recorded. Stop the test to release your microphone.",
  ],
  [
    "webcam-test",
    "Webcam Test",
    "Computer",
    "Check your camera and framing.",
    "Allow camera access to see your live local preview. Nothing is recorded. Stop to release the camera.",
  ],
  [
    "mouse-test",
    "Mouse Tester",
    "Computer",
    "Check left, middle, right and scroll wheel inputs.",
    "Click inside the test area. Roll the wheel in both directions and watch the counters.",
  ],
  [
    "speed-test",
    "Speed Test",
    "Computer",
    "Estimate download speed to this site.",
    "Downloads up to 12 MiB from Unfaff. This short test includes connection delays and may underestimate fast lines. It does not measure upload speed.",
  ],
  [
    "my-ip",
    "Find My IP Address",
    "Computer",
    "Look up the public address of your connection.",
    "Only when you click, your browser contacts ipify.org, which sees your public IP. A VPN may show its own address. No files are shared.",
  ],
  [
    "reopen-closed-tabs",
    "Reopen a Tab",
    "Computer",
    "Bring back a closed browser tab.",
    "Choose your device. Repeat the shortcut to step backwards through recently closed tabs. Private tabs normally cannot be restored.",
  ],
  [
    "split-screen",
    "Split My Screen",
    "Computer",
    "Put two windows side by side.",
    "Open both windows first. Choose your operating system and follow the steps.",
  ],
  [
    "find-downloads",
    "Find My Downloads",
    "Computer",
    "Track down a missing downloaded file.",
    "Choose your device. A browser’s download history can show where a file was saved, even if you changed the default folder.",
  ],
  [
    "heic-to-jpg",
    "HEIC to JPG",
    "Images",
    "Open an iPhone photo as a JPEG.",
    "Converts a single HEIC or HEIF photo to a still JPG. Motion and some metadata are lost.",
  ],
  [
    "extract-text",
    "Extract Text",
    "Images",
    "Copy English words from a screenshot or photo with OCR.",
    "Use a clear, upright image. The first run loads the English recognition files. Check names and numbers before using the text.",
  ],
];
export const guides = {
  20: {
    "Chrome & Edge": [
      "Open the browser menu and select Delete browsing data or Clear browsing data. On Windows, try Ctrl + Shift + Delete.",
      "Choose All time. Untick everything except Cached images and files.",
      "Select Delete data or Clear now, then reload the page.",
    ],
    Firefox: [
      "Open Settings → Privacy & Security → Cookies and Site Data.",
      "Choose Clear Data. Select only temporary cached files and pages or cached web content.",
      "Confirm, then reload the problem page.",
    ],
    "Safari on Mac": [
      "Open Safari → Settings → Advanced and enable features for web developers.",
      "Choose Develop → Empty Caches in the menu bar.",
      "Reload the page. Leave website data alone to keep your logins.",
    ],
    "Chrome on Android": [
      "Tap ⋮ → Delete browsing data → More options.",
      "Select only Cached images and files. Check the time range.",
      "Tap Delete data and revisit the page.",
    ],
  },
  21: {
    "Blank page": [
      "In desktop Word, press Ctrl + Shift + 8 on Windows or Command + 8 on Mac to show paragraph marks.",
      "Select spare ¶ marks or a manual Page Break on the blank page and press Delete. Avoid removing section breaks unless you intend to change formatting.",
      "If a final ¶ after a table cannot be deleted, select it and set its font size to 1 pt. Toggle the marks off again.",
    ],
    Windows: [
      "Click inside the unwanted page. Press Ctrl + G.",
      "Type \\page in the page number box. Press Enter and close the dialogue.",
      "Check that only the intended page is highlighted. Press Delete. Undo with Ctrl + Z if needed.",
    ],
    Mac: [
      "Click inside the page and press Option + Command + G.",
      "Type \\page in the page number box. Press Return and close the dialogue.",
      "Check the selection before pressing Delete. Use Command + Z to undo.",
    ],
    "Word for the web": [
      "Switch to Editing view.",
      "Select the unwanted text or a visible manual page break, then press Delete.",
      "For a stubborn last page, open the document in desktop Word and follow Blank page.",
    ],
  },
  36: {
    "Windows & ChromeOS": [
      "In the browser, press Ctrl + Shift + T.",
      "If the tab is missing, open the History menu and check Recently closed.",
    ],
    Mac: [
      "Press Command + Shift + T.",
      "In Safari, check History → Recently Closed.",
    ],
    "Mobile Chrome": [
      "Open the three-dot menu.",
      "Tap Recent tabs or History, then select the missing page.",
    ],
  },
  37: {
    Windows: [
      "Select the first window and press Windows + Left Arrow.",
      "Choose the second window from the previews or select it and press Windows + Right Arrow.",
      "Drag the divider to resize.",
    ],
    Mac: [
      "Hover over the green window button.",
      "Pick a left or right tiling option under Move & Resize or Full Screen.",
      "Choose the second window for the opposite side.",
    ],
    Chromebook: [
      "Select one window and press Alt + [ to snap it left.",
      "Select the next window and press Alt + ] to snap it right.",
    ],
  },
  38: {
    Windows: [
      "Press Ctrl + J in Chrome, Edge or Firefox.",
      "Select the folder icon beside your file. You can also press Windows + E and open Downloads.",
    ],
    Mac: [
      "Open Finder and press Option + Command + L for Downloads.",
      "In Safari you can also open the downloads list and click the magnifying glass.",
    ],
    Android: [
      "Open Files or My Files.",
      "Open Downloads and sort by date. In Chrome, try ⋮ → Downloads.",
    ],
    iPhone: [
      "Open Files → Browse.",
      "Check Downloads under iCloud Drive and On My iPhone. Pictures saved to your library appear in Photos.",
    ],
  },
};
