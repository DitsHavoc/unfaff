# Unfaff

Twenty free browser utilities. Files are held in memory for the current page. No upload endpoint, external assets, advertising or tracking.

## Development

Use Node 22+, run `npm ci && npm run build`, then `python -m http.server 8077 --directory dist`. Open http://localhost:8077/. Render builds main using the same npm commands and publishes dist.

- build.js generates one HTML document per tool and the home page. Tool order is used as an ID in app.js and art.js, so append new tools.
- app.js contains the local file picker, routing and processors. ZIP and PDF libraries load only when needed.
- art.js contains the original SVG illustrations. style.css includes mobile and reduced motion styles.
- Third-party notices are included in the build at /licences.txt.

## Limits

100 MB and 200 files per selection, 32 megapixel working canvas. Use trusted archives only. Large ZIP operations run on the main thread and may pause the UI. Images are rendered as single frames. The crusher exports JPEG and may reduce resolution. PDF tools target unlocked documents and may not retain forms, links or signatures.

## Verification

With the local server running, install Python packages playwright, pymupdf and pillow, then install Chromium with playwright install chromium. Run python smoke.py. Set ROOT to a deployed URL ending in a slash to test that build instead. Use a disposable test directory.
