# Big Yellow Button

83 free browser utilities. Files are held in memory for the current page. No file upload endpoint. See the AdSense section below for third-party requests.

## v3.1 — The Great Wardrobe Expansion

Open `/#style` for 12 editable outfits and 168 choices across 14 layers, including default and empty options. Ears, brows, pupils and facial hair are independent. Presets take the highest task threshold of their parts. Existing thresholds are unchanged and the local task counter now stops at 50. Additional milestones are 15, 20, 30 and 50. No paid items or account required.

The build combines wardrobe-art.js with button-face.svg. For new items, keep the catalogue in button-style.js in sync with the art. Update return.js, site-start.js and the privacy notice if the counter changes. Run qa/layers.py, qa/button.py and qa/rewards.py after building.

## v3.0 — Character engine

Open `/#style` for the wardrobe. Ten independent categories offer 72 choices including original and empty options. Existing styles retain their unlock thresholds. Saved v2 crowns move to Hats, and Extras become glasses, clips or headphones. Choosing a dye on a bare head adds a quiff. Changes stay in the preview until Save. Undo and redo keep up to 50 changes during the current edit.

The catalogue and task thresholds live in button-style.js. Keep stored item names stable. Add matching artwork to button-face.svg in paint order, using the shared 300 × 240 coordinates and the anchors in button-preview.css. New categories also need adding to the migration allowlist in site-start.js. Test with qa/layers.py, qa/rewards.py and qa/button.py on port 8077 after building.

## Optional biscuit tips

Public one-off checkout links are stored in biscuit-links.json in £1, £3, £5 order followed by a custom £1–£100 tip with no preset. To override them, set the build variable `BISCUIT_LINKS` to a JSON array of three public Stripe Payment Links in £1, £3, £5 order with an optional fourth custom link using the same range, or one public Buy Me a Coffee profile URL. Confirm the recipient, currency and one-off amounts in the provider dashboard. No secret keys are needed. Set the variable to `[]` and rebuild to switch it off.

The footer offers tips on every page, including after the prompt is dismissed. Link directly to /#biscuits-support to open the amounts. After an eligible download or copy, the card appears at most every 30 days per browser. It skips the first task, reward milestones and offline sessions. Clicking through pauses invitations for 180 days without assuming payment. Dismissal lasts until local storage is cleared.

Run `qa/biscuits.py` on port 8077 with the same environment as the build. It intercepts all external requests and never processes a payment.

## v2.9.1 — Domain migration

Online visitors opening old Render bookmarks are forwarded by site-start.js to the same path, query and fragment on bigyellowbutton.com. This is a browser redirect. Keep the old hostname available. Preferences travel in a temporary fragment and can only be imported once with the old origin as referrer. Blocked storage or referrers may prevent import. Offline installations stay on their original origin.

Run `python qa/brand.py` after building. The three feedback routes under /contact/ forward to the existing GitHub Issues project and are excluded from indexing.

## v2.9 — Search and discovery

Each task in the five guide collections has a permanent reading page under /guides/ and a separate guided link. Maintain titles and short answers in guide-topics.js. Instructions, examples and rescue tips use the same source for both views. The original fragment links still open walkthroughs.

After building, run `python qa/crawl.py` for static navigation and `python qa/discovery.py` against the local server on port 8077 for canonical URLs, structured data, previews and tool checks. The sitemap lists 180 pages. Search Console reports how many Google has actually indexed.

## v2.8 — Rescue Me

Every walkthrough step has an “I’m stuck” tip in both views. The optional message reader explains supported English errors in a dialog. It reads text locally and does not locate controls in a screenshot. Closing it clears the reader and leaves the current step in place. Follow-up links open separately.

Run `python qa/rescue.py` against the site served on port 8077 to check all 116 tips, keyboard use, narrow screens, topic switching, local screenshot reading and returning to the same step.

## v2.7 — Show Me How

Opening any of the 45 everyday guides gives one step at a time with an illustrative menu, shortcut or spreadsheet example. Switch to all steps and back without losing your place. Progress lasts while this page is open. Shared links open the first step for a new visitor. Without JavaScript the full instructions remain readable.

Run `python qa/show_me.py` against the built site on port 8077 to check all steps, keyboard navigation, back, restart, full instructions and plain HTML.

## v2.6 — Everyday help

The guide index links to 45 short tasks across email and sharing, Word and PowerPoint, Excel, PDFs and computer problems. Search on the homepage, help page and extension uses the same fixed links. Each guide has its own shareable anchor. Some tasks need a desktop app or a paid feature.

Run `python qa/everyday.py` on port 8077 to test the 48 previously unmatched questions on both search pages and check every guide link at 320 pixels. `qa/ease.py` reports overall routing for the 200-question sample. A route does not demonstrate that a visitor completed the task. The legacy labels in `qa/search.py` describe the original tool catalogue only.

## v2.5 — Make It Effortless

The homepage offers problem search alongside file selection. Ambiguous requests get a choice of next steps. Unmatched searches offer help, message explanations, scam checks and guides. A single PNG, JPEG or WebP up to 15 MB can go straight from the homepage into either screenshot reader. Reading starts only after the visitor chooses it.

Run `python qa/ease.py` against the built site on port 8077 to check small screens, search destinations, fallback choices and both screenshot routes.

## v2.4 — Help my family

/family/ builds shareable guides from the same 30 walkthroughs as /help/. Links use versioned fragments with a topic, problem, preset reminder, text size and optional name visible to anyone with the link. No recipient accounts or server-side records are created. Run qa/family.py to test the sender and recipient flows, copy fallback and offline access.

## v2.3 — Explain this to me

/explain/ matches 32 common English settings, prompts and error types locally. Multiple matches offer a choice. Unknown messages invite a closer crop or a manual search. The screenshot reader and offline OCR files are shared with the scam checker. Run qa/explain.py against a local build for all topics and the offline screenshot flow.

## v2.2 — Screenshot scam checks

Choose, paste or drop a PNG, JPEG or WebP screenshot on /scam-check/. English OCR runs locally with the existing Tesseract assets. Review extracted text before checking. Image selection is limited to 15 MB and 32 megapixels. The offline pack includes the reader. Run qa/scam_screenshot.py against a local build for real OCR, offline and network checks.

## v2.1 — Is this a scam?

/scam-check/ checks English text and address patterns locally, without following pasted links or saving the input. It cannot establish authenticity. UK reporting and recovery guidance links to GOV.UK and NCSC. Run qa/scam.py against the built site to test privacy, navigation and offline use.

## v2.0 — Computer help desk

The homepage and /help/ match questions locally and ask for clarification on ambiguous requests. The /check/ dashboard offers eight opt-in checks. Its connection test requests /robots.txt from this site. Camera and microphone checks use temporary local streams. Results last only for the page session. Update the saved offline kit and the unpacked extension to pick up the new features. Test with qa/desk.py using synthetic devices.

## v1.9 — Help! Something’s wrong

[Guided help](/help/) covers 30 problems with printers, Wi-Fi, sound, browsers and Windows. The guides walk you through each check and leave changes to you. Save or refresh the offline kit at /offline/ before losing your connection. For extension search, update the unpacked extension using the latest ZIP. Run qa/troubleshoot.py against the local build to check the walkthroughs.

## Development

Use Node 22.13+, run `npm ci && npm run build`, then `python -m http.server 8077 --directory dist`. Open http://localhost:8077/. Render builds main using the same npm commands and publishes dist.

- build.js generates one HTML document per tool and the home page. Tool order is used as an ID in app.js and art.js, so append new tools.
- app.js contains the local file picker, routing and processors. ZIP and PDF libraries load only when needed.
- art.js contains the original SVG illustrations. style.css includes mobile and reduced motion styles.
- Third-party notices are included in the build at /licences.txt.

## Limits

100 MB and 200 files per selection, 32 megapixel working canvas. Use trusted archives only. Large ZIP operations run on the main thread and may pause the UI. Images are rendered as single frames. The crusher exports JPEG and may reduce resolution. PDF tools target unlocked documents and may not retain forms, links or signatures.

## Verification

With the local server running, install Python packages playwright, pymupdf and pillow, then install Chromium with playwright install chromium. Run python smoke.py. Set ROOT to a deployed URL ending in a slash to test that build instead. Use a disposable test directory.

## v0.2.0

The Popular fixes filter covers six tasks from twelve original searches. catalogue.js is the additional tool and guide list. features.js handles browser devices, QR codes, image extraction and conversions. documents.js handles local PDF reading, annotations, flattening and plain-text DOCX export. Six preset routes reuse the image crusher.

Use modern Chromium for full functionality. Camera, microphone and screen capture need user permission and HTTPS or localhost. Recording is silent, with a five-minute cap. The background remover works on connected colours. OCR uses an English model on this origin. The IP button contacts ipify only on request and the speed button fetches a small test file from this site.

Run tests.py with python-docx and pillow-heif installed in addition to the smoke dependencies. It uses simulated media devices and a stubbed IP response. Include the ending slash if setting ROOT.

## v0.3.0

Search now ranks names, aliases and descriptions, normalises spelling, recognises conversion direction and opens matching image size presets. The New tools filter covers IDs 41–51. PDF to PNG/JPG supports selected pages (50 pages and 100 MB of output per batch). Use a photo or screenshot for QR and barcode decoding. Speaker Test plays the bundled knock sample on demand. The FPS test measures browser callbacks over five seconds.

The 200 phrases in qa/queries.txt are a regression set, not a search-volume ranking. A number identifies the intended tool, a question mark flags incomplete support, and a dash indicates a missing solution. With the local server running on port 8077, run python qa/search.py and python qa/release.py in addition to the original suites. The latter needs reportlab. The v0.3 baseline was 89 full matches in first place, with 14 partial and 97 missing. Media tests exercise browser controls, not physical speakers.

## v0.4.0

The Creative Playground at /creative/ links to eight editors (IDs 52–59). The drawing routines in playground.js are shared between the live preview and the export. scenes.js contains original vector sample artwork. gif-worker.js quantises one frame at a time and assembles the GIF off the UI thread. No uploads, tracking or hosted conversion service. Only favourites and recent tool IDs persist in this browser.

Creative inputs are limited to 100 MB per selection. Single still images are scaled to a maximum long edge of 4096 px, collage sources to 1800 px, and GIF sources to 960 px. Animated exports use a maximum long edge of 640 px. Short video clips need a browser-supported codec, finite duration and a selection up to eight seconds long. Projects, undo history and file hand-offs last only for the current page.

Run python qa/creative.py with FFmpeg installed. The suite checks all eight exports, changes between frames, real WebM trimming, saved tools, undo/redo and moving an image between tools. The 200-phrase regression suite now expects 95 full matches, with 14 partial and 91 missing.

## v0.4.1

- Search respects conversion direction, preselects image output formats and improves JPG resizing and QR scanning results.
- Rejected files clear single-file selections. Batch users can confirm their previous selection.
- Image Crusher returns the original unchanged when it fits, including any embedded metadata. PDF image export accepts All. ZIP downloads show folder paths.
- Run python qa/polish.py alongside the existing tests against the local server on port 8077.

## v0.4.2

- Image Crusher updates the target without reloading. Preset links still support direct visits and sharing.
- Resize Image includes six width presets with proportional height feedback. Original thumbnails stay visible across settings changes. Downloads can go straight to Resize Image.
- Run python qa/selection.py against the local build to check source retention, preset links, downloads and image handoff.

## v0.5.0

Image Crusher and Resize Image accept up to 50 images and 100 MB total. The preview shows the first image. A batch downloads as one ZIP with numbered filenames and a 150 MB limit on the combined output before packing. Percentages compare image bytes, excluding ZIP overhead. Files that already meet the compression target retain their original bytes and metadata.

Image settings update previews locally. Compression, resize and conversion have a comparison slider when processing changes the file. Use Undo for recent field changes, Reset settings to keep the selection, or Start again to clear it. Changes to the selected files or leaving the page can discard edits.

Open Merge PDFs and select Arrange pages to reorder up to 150 pages across one or more PDFs. Drag or use the arrow buttons. Changing the selected files resets page order. Larger documents still support file-level merging.

Run python qa/effortless.py against the local build. The suite checks comparison input, undo, reset, duplicate filenames, both batch formats and page order across PDF files. The 200-query set now expects 97 first-place matches, 14 partial and 89 missing.

## v0.6.0

There are 80 indexable pages across 60 tools, seven file-size presets, eleven task shortcuts and two hubs. targets.js defines the additional task pages and search intents. discovery.js builds page-specific metadata and 1200 × 630 PNG cards. The web app manifest supplies home-screen icons. A network connection is required.

Run python qa/discovery.py from the repository root with the built site served on port 8077. It checks sitemap paths, links, titles, descriptions, structured data, sharing images, search destinations and exported image sizes and formats.

The canonical origin is https://bigyellowbutton.com. Search Console preparation uses an optional GOOGLE_SITE_VERIFICATION build variable containing only the HTML verification token. After deploying that value, verify the URL-prefix property in the owner's account and submit https://bigyellowbutton.com/sitemap.xml. The previous Render address remains available for existing bookmarks and device-local data. Saved preferences and installed apps are separate for each origin.

Visitor analytics are off. Leave UNFAFF_COUNTS_URL unset. A future explicitly approved HTTPS collector can accept text/plain JSON with a numeric tool ID string and an open or download event. The browser sends no referrer, cookies, file contents, names, query text or visitor ID in those counts. An endpoint can still receive network metadata. Review its logging and disclosures before enabling it. The hidden sponsor container follows the main content and has no network integration.

## v0.7a (0.7.0)

64 tools and 84 sitemap pages. IDs 60–63 are Word to PDF, Protect PDF, Unlock PDF and PDF to Excel. All document processing runs in the browser. The new modules and fonts load on demand.

- Word to PDF reads DOCX text, basic formatting, simple tables and embedded PNG/JPEG pictures. It reflows onto A4 using Roboto. The result may differ from Word for complex layouts, unsupported scripts, lists, tracked changes, headers and footers. Legacy DOC files need conversion to DOCX first.
- Protect PDF and Unlock PDF run qpdf in a short-lived worker. Password fields are excluded from the settings history. Opening a protected document requires the existing password. Keep the original and check any signatures after changes.
- PDF to Excel uses selectable text positions on up to 100 pages, with one sheet per page. Check columns, missing rows and totals before relying on a conversion. It does not perform OCR or recover spreadsheet formulas.

Run python qa/office.py with python-docx and openpyxl in addition to the normal test dependencies. The regression set expects 98 full matches, 15 partial and 87 missing. The Google verification file remains part of the static build.

## v0.7b (0.7.1)

68 tools and 90 sitemap pages. Use the Media filter for Video Compressor, GIF to MP4, Video to GIF, Audio Converter and Audio Trimmer. MP4 to MP3 and MP4 to GIF have dedicated links.

Video compression outputs H.264 MP4 with optional AAC sound. GIF to MP4 plays one to three cycles. Video to GIF has a movable eight-second selection, export profiles, playback speed, reverse and bounce modes. It requires a browser-decodable clip. Audio conversion reads the first audio stream and exports stereo MP3, WAV, M4A or FLAC at 44.1 kHz. Audio trimming accepts decimal seconds.

The four new tools accept one local file up to 100 MB. On export a short-lived worker downloads the single-threaded FFmpeg WebAssembly core from four same-origin binary parts, approximately 31 MiB total. Cancel terminates the worker. No media is sent to a server. Long recordings and high-resolution clips may exceed mobile memory. WAV export is limited to 15 minutes. Keep the original if the exported file is larger.

Use python qa/media.py with FFmpeg and FFprobe installed. The fixtures use a test pattern and digital silence. Run the other ten suites too. The 200 search cases expect 102 first-place matches, 15 partial and 83 missing.

## v0.7c (0.7.2)

72 tools and 94 sitemap pages. The four new image tools accept one still JPG, PNG or WebP up to 32 megapixels and 16,384 pixels per side. Changing options keeps the original in memory.

- AI Background Remover runs U2NetP via ONNX Runtime Web in a disposable worker. Model and runtime load from the site on first use. Review edges before saving. For solid backgrounds the manual tool remains available.
- Image Upscaler uses smooth or nearest-neighbour scaling at 2×, 3× or 4× within the same output limits.
- Passport Photo Maker checks UK digital file size and dimensions without editing. Print mode places two pre-framed images at 35 × 45 mm on a 6 × 4 inch PDF. Print at 100%. Follow https://www.gov.uk/photos-for-passports for application rules.
- Remove Image Metadata re-encodes the visible pixels as a newly named PNG or JPEG. Check for visible sensitive information.

The build uses curl to fetch the pinned model and verifies its SHA-256. For an offline build set UNFAFF_MODEL to the path of the matching u2netp.onnx. Run python qa/photos.py with a local server on port 8077 alongside the existing eleven suites. The search fixture now has 105 first-place matches, 14 partial and 81 missing.

## v0.8a (0.8.0) — Smart Drop

The homepage checks files locally and passes the original selection directly to the chosen tool. Image suggestions depend on dimensions, orientation, byte size and batch count. The optional metadata hint only checks common markers in the first 128 KiB. Absence of the hint does not mean a file is free of metadata.

Single PDFs up to 15 MB get a local page count and encryption check when readable. Larger documents keep manual options. Other formats use file type, size and batch rules. Clear or replace the selection to discard pending recommendations. No files are persisted across a reload.

Run python qa/smart.py alongside the 12 existing suites. It covers the 500 KB export, email preset, social canvas pixels, protected and multi-page documents, batches and drag-and-drop.

## v0.8b (0.8.1) — Just fix it

Open Just fix it on the homepage or drop files for matching workflows. Processing stays on the device. Batch workflows accept up to 50 inputs totalling 100 MB. Add, remove or reorder files to regenerate the result from the originals.

- Email photos creates JPGs with a 2048 px maximum edge and a 5 MB combined budget, zipped for multiple files.
- Prepare eBay photos fits each picture inside a white 1600 px square. Review small sources for softness.
- Photos to one PDF places each picture on a portrait or landscape A4 sheet.
- Prepare a job application combines DOCX, unlocked PDF and images into a single PDF with up to 200 pages. Review Word layout and embedded pictures. Keep original signed or interactive documents.
- Video for WhatsApp starts the small MP4 preset with sound when available. Check output size before sharing.
- Hide screenshot details requires manual selection and a solid cover before export. Inspect the final PNG for missed details.

Run python qa/workflows.py alongside the other 13 suites to verify outputs and batch edits.

## v0.8c (0.8.2) — Discovery and mobile layout

The sitemap contains 102 URLs including six dedicated workflow pages and the About and Privacy pages. Each new workflow page accepts files directly. Search terms are based on the tasks people can perform here, not measured search volume. Inspect the property in Search Console for actual impressions, clicks, queries and indexing. The Google HTML verification file is still published at the root.

At this release the homepage and five step-by-step guides had one hidden, labelled placement below the page content. File tools, workflow pages and download panels have no placement. No ad provider, client ID, ad script, cookies, consent system or ads.txt entry has been added. Before enabling ads, review the live provider terms, configure consent for the intended markets, update the privacy disclosures with the actual operator and contact information, and check the filled placement on phones. Keep the placement away from tool controls. Review the site and apply separately. This release does not signify AdSense approval.

Run python qa/growth.py for mobile width checks, search destinations and mock placement checks. Run python qa/workflows.py normally and with DIRECT=1 for the dedicated pages, plus the existing suites.

## v0.9a (0.9.0) — AI Image Upscaler

The existing /upscale-image/ route defaults to on-device AI. Each scale (2×, 3× or 4×) uses its own UpscalerJS ESRGAN Slim RDN weights from the pinned MIT-licensed npm package. upscale-model.js translates the model graphs and kernel layouts into ONNX at build time. No external AI service, key or additional build download is needed for upscaling. The browser fetches the selected model and the same local ONNX runtime used for cutouts on demand.

The worker processes 128 px tiles with 12 px of overlap on each side, crops the margins and transfers RGB patches. The main thread preserves a smoothly scaled alpha channel. Cancel stops the worker. Output above 8 megapixels or a model failure gets a clearly labelled smooth copy. The existing 32 MP and 16,384 px per-side export limits still apply. Pixel art keeps nearest-neighbour scaling. The slider, direct dragging and centre view compare the result against the original. AI detail may be inaccurate, particularly for small text and faces.

Run python qa/upscale.py in addition to the other 15 suites. It compares exported PNG pixels against the three package references and checks seams, alpha, cancellation, fallback, retry and mobile interaction.

## v0.9b (0.9.1) — PDF editor

Edit a PDF and Sign a PDF share the same local editor. Selecting an unlocked document opens it automatically. The editor accepts up to 200 pages and 100 MB. Use Text for new lines, Pen for handwriting, Signature to draw once and stamp multiple pages, Highlight for emphasis and Redact for solid rectangles. The signature is a visual mark only. There is no identity certification or editing of existing PDF text.

Use Manage pages to rotate, move or delete the current page. Undo and redo cover page operations and marks. Zoom with Pan to navigate on a phone. A new edit removes the previous download link.

Ordinary exports copy the selected pages and add transparent overlays. Keep the original and check forms, links and digital signatures. If any saved page contains a redaction, the entire export uses a fresh PDF containing only PNG renders, 1600 pixels on the long edge. Black rectangles are drawn last. Searchable text, active fields, links and original metadata are discarded along with the source objects. Review the output visually for missed content and legibility. The user selects every redaction.

Run python qa/editor.py alongside the other 16 suites. It checks marks, zoom, pan, page order, rotation, deletion, undo/redo, download invalidation, and the content and rendered pixels of a redacted PDF.

## v0.9c (0.9.2) — Document Scanner

Open /scan-document/ or choose Scan to PDF after dropping photos on the homepage. Take or select up to 20 photos (100 MB total). A dark, contrasting surface helps edge detection. Check the handles on each sheet, select a finish and preview. Rotate or reorder pages before making an A4 PDF. The local worker corrects perspective and exports image pages up to 2,200 pixels on the longest side. There is no OCR. Camera availability depends on the device and browser.

Run qa/scanner.py against the built site to test capture selection, corner adjustment, cleanup, page order, PDF contents and editor handoff.

## AdSense

One manual banner slot sits below the homepage grid and five help guides. Keep Auto ads off. Publish a European regulations message in Google Privacy & messaging with consent, refusal and preference controls. Use https://bigyellowbutton.com/privacy/ as the privacy URL. Confirm site status is Ready. The build publishes the publisher meta tag and ads.txt independently of banner availability.

The Google script loads as the footer approaches. The manual slot waits for the Google consent API and an applicable TCF decision. Missing signals, blocked scripts and declined storage consent leave the slot empty. Google determines eligibility and fill. Selecting files removes the placement and cancels pending display. A Google script already loaded on that document can remain until a full navigation. Direct tool pages have no ad loader.

Run qa/banner.py and qa/growth.py against the local build. They mock or block ad requests. Verify account settings and consent separately in AdSense.

## v1.0.0

73 utilities, 110 sitemap URLs. Four practical guides live at /guides/ and link to existing tools. /contact/ directs users to public GitHub issues. No file or diagnostic data is attached. Share link sends only the title and page URL without queries or fragments.

Image Crusher, Resize Image and Convert Image save their last valid size or format in local storage. Direct preset URLs take precedence. Reset settings restores the default for the current route.

The /offline/ page offers installation instructions, an install prompt where supported and an optional download for 12 tools. The build hashes the public asset list into a cache name. The offline worker uses the network first and falls back to saved assets, redirecting unsupported offline navigations to the offline catalogue. It never caches visitor files, ad resources or generated outputs. PDF rendering uses the PDF.js compatibility build for browsers without Uint8Array.toHex.

Run qa/launch.py on localhost to exercise offline use, sharing, preferences and cache removal. Run qa/selection.py for reset and handoff, qa/banner.py for consent and qa/discovery.py for sitemap and metadata. Full QA additionally needs ffmpeg, ffprobe, python-docx, openpyxl and pillow-heif.

## v1.1 search and v1.2 spreadsheets

83 tools and 120 sitemap URLs. The homepage recognises requests for application photos, attachments, PDF limits, image conversion and device troubleshooting. Relevant guide links appear above tool matches. Enter opens the highlighted guide when present. The original 200-request audit now has 110 full, 17 partial and 73 missing. qa/intents.py separately checks the 100 requests in qa/phrases.txt with three phrasings each, plus Enter navigation. They test routing and do not measure demand.

Spreadsheets use tool IDs 73–82. Drop a CSV or an XLSX on the homepage to choose a fix, or two files to compare. A dedicated worker loads local copies of ExcelJS and Papa Parse on demand. It creates a new XLSX from the selected sheet’s values, including hidden rows and columns. The source is unchanged. CSV imports use UTF-8 text fields. Keep the original for other sheets, formatting, formulas, charts and workbook features. Formulas need saved results. The comparison is positional and compares displayed text, not formatting. Blank keys are ignored when looking for duplicates. The percentage tool accepts decimal numbers and percentages and leaves invalid calculations blank.

Limits per file are 10 MB, 30,000 rows, 256 columns and 150,000 cells per selected sheet. Spreadsheet tools require an internet connection to load the software. qa/tables.py verifies all ten exported workbooks with openpyxl, switching sheets and tools, preserved leading zeroes and literal formula-like CSV strings.

## v1.3 — Anyone Can Do It

Open **Help me through it** on the home page or a tool. The guide follows file selection, settings and downloads. Tools without a file picker use their own getting-started instructions. The guide stays open when the page carries a file into another tool. Download help opens in a new tab so the result stays available.

Run `python qa/guide.py` against the local build on port 8077. The test covers keyboard opening, a 320px screen, preserving a photo after an invalid replacement, downloading the result and checking the suggested width.

## v1.4 — Just Fix It

Choose one supported photo on the homepage to see six actions. Just fix it uses a 2 MB target, email uses 1 MB and forms accept common limits or a custom limit in KB. Files already within the chosen limit stay byte-for-byte unchanged, including any metadata. Make it smaller targets half the input size and leaves tiny files under 2 KB alone. Re-encoded copies are JPGs with white behind transparent areas. Social posts fit a 1080 px square and printing produces a one-page A4 PDF.

Use **More tools and manual settings** for the full set of original controls. Run `python qa/quick.py` against the local build to check the six outputs and selection changes.

## v1.5 — See the Difference

The homepage photo flow and the compression, resizing and format tools show the original and actual output in a shared comparison frame. Drag, tap a view, use arrow keys or zoom into the centre. The green bar indicates the retained linear picture scale. It cannot predict perceived quality. For square social posts the comparison accounts for padding. Unchanged files and print PDFs keep their simpler previews.

The homepage remembers the last fix for this selection only. Undo recreates it from the original file. For a batch the manual preview covers the first photo. Run `python qa/compare.py` with the local build on port 8077 to test comparison and undo.

## v1.8 — Browser extension (manual test release)

The site build also publishes `/big-yellow-button.zip`. See `/offline/#extension` for desktop Chrome and Edge instructions. The Manifest V3 toolbar popup searches the same 83-tool catalogue locally, remembers starred shortcuts in extension local storage and opens selected online tools in a new tab. The bundled photo page works offline. It has its own file picker and uses the same six photo workflows as the homepage. Stars and mascot rewards on the website stay separate. No host permissions, page scripts injected into other sites, remote scripts or analytics are included.

Run `python qa/extension.py` with a full Playwright Chromium installation or set EXT_CHROME to its executable. Where persistent Chromium profiles are unavailable, `EXT_PAGES_ONLY=1 python qa/extension.py` runs the unpacked popup and photo page against local assets with external requests blocked. This second check does not verify browser installation.
