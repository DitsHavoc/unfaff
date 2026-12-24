# Unfaff

52 free browser utilities. Files are held in memory for the current page. No upload endpoint, external assets, advertising or tracking.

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

The 200 phrases in qa/queries.txt are a regression set, not a search-volume ranking. A number identifies the intended tool, a question mark flags incomplete support, and a dash indicates a missing solution. With the local server running on port 8077, run python qa/search.py and python qa/release.py in addition to the original suites. The latter needs reportlab. The tests verify 89 full matches in first place, with 14 partial and 97 missing. Media tests exercise browser controls, not physical speakers.
