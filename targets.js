// Each page maps to an existing tool, a working preset and task-specific guidance.
export const targets = [
  [0,"compress-photos-for-email","Compress photos for email in one batch","Fit up to 50 photos into a 5 MB budget. Get one JPG or a ZIP of numbered JPGs.","Each picture gets an equal share of the budget and a maximum long edge of 2048 px. Transparent areas turn white. For a sharper copy, split a large batch into two smaller groups. Check your email provider’s attachment limit before sending.","flow:email"],
  [60,"combine-cv-and-cover-letter","Combine a CV and cover letter into one PDF","Put a cover letter, CV and supporting images in the order you want. Use DOCX, unlocked PDF or photos.","Move the cover letter above the CV with the arrows. Open the PDF and check page breaks, fonts and contact details. Word layouts can change. To preserve a complex layout, export it to PDF in Word first. Keep your original documents.","flow:job"],
  [14,"photos-to-a4-pdf","Put photos on A4 pages in one PDF","Create a printable PDF with one picture per page and a white margin. No cropping required.","Landscape photos get landscape pages. Portrait photos get portrait pages. Check the page order before printing. For a receipt or a form, zoom in on the smallest text and check that all four corners are visible.","flow:pages"],
  [58,"resize-photos-for-ebay","Resize photos for eBay listings","Turn product photos into 1600 × 1600 JPGs with white padding and consistent square framing.","The longest side fills the square. A wide photo gains white space above and below. The original background remains visible. Remove it first if needed, then check that any labels and signs of wear are clear. Small photos may look soft when enlarged.","flow:ebay"],
  [64,"compress-video-for-whatsapp","Compress a video for WhatsApp","Make a compact MP4 copy with sound when available. Start with one video up to 100 MB.","The small preset caps the longest edge at 854 px. The first conversion loads about 31 MB of software. File size depends on duration and motion. Play the result and check its size before sharing. A shorter clip may work better for long videos.","whatsapp"],
  [46,"redact-screenshot","Redact a screenshot before sharing","Cover names, addresses and other private details with solid blocks. Save a fresh PNG.","Drag across the whole detail, including the edges of letters, then choose Cover selection. Repeat for each area. Look at notifications, tabs, profile pictures and QR codes. Open the saved PNG to check it and share that copy only.","redact"],
  [66,"mp4-to-mp3","Convert MP4 to MP3","Save the audio track from a video as an MP3.","Choose a video with sound. Only the first audio track is exported. Use Audio Trimmer to keep a shorter section.","mp3"],
  [54,"mp4-to-gif","Convert MP4 to GIF","Turn a video highlight into a looping GIF.","Choose a video and select up to eight seconds. Use a smaller frame size for sharing or choose a smoother frame rate for movement.","clip"],
  [58,"resize-image-to-1920x1080","Resize an image to 1920 × 1080","Make a full HD image for a slide, desktop or video.","Choose Fit to keep the whole picture and pick a background for any borders. Choose Fill and drag the picture to crop it to 16:9.", "Full HD"],
  [58,"resize-image-for-instagram","Resize a photo for Instagram","Start with a 1080 × 1080 square post or switch to a portrait post or story.","Keep faces and captions inside the frame. Drag to adjust the crop, or choose Fit to show the whole image.", "Instagram square"],
  [58,"instagram-story-size","Make an Instagram story image","Frame a photo at 1080 × 1920 for a vertical story.","Leave space at the top and bottom for the app controls. Use Fit for a landscape photo and set a background colour.", "Story / TikTok"],
  [58,"youtube-thumbnail-size","Resize a YouTube thumbnail","Make a 1280 × 720 thumbnail with an adjustable crop.","Use Fill to cover the frame and drag to position the subject. Check the small preview to see whether any lettering is readable.", "YouTube thumbnail"],
  [9,"webp-to-png","Convert WebP to PNG","Save a WebP picture as a PNG while retaining transparent areas.","Select a WebP and check the preview before downloading. PNG can be larger than WebP. Animated images export as a single frame.", "png"],
  [9,"webp-to-jpg","Convert WebP to JPG","Make a WebP photo usable in a form that needs a JPEG.","Check the picture against white before saving. Any transparent parts become white. Choose PNG instead to keep transparency.", "jpg"],
  [9,"png-to-webp","Convert PNG to WebP","Prepare a WebP copy of a PNG for a website.","Compare the file sizes and check fine lines and lettering in the preview. Keep the original PNG if it looks sharper or takes less space.", "webp"],
  [0,"make-photo-smaller-for-email","Make a photo smaller for email","Start with a 1 MB limit per photo. Choose several photos to download them together.","Check your email attachment limit against the combined size. For a smaller attachment, pick 500 KB per photo. Your original files stay on your device.", "1"],
  [1,"combine-two-pdfs","Combine two PDFs","Put two documents together in the order you choose.","Select both files and check which is first. Move the second file up if needed. Use Arrange pages to move individual pages before merging.", "pair"],
  [1,"reorder-pdf-pages","Reorder PDF pages","Move PDF pages using thumbnails, even across several files.","Choose your document to see up to 150 pages. Drag a thumbnail or use its arrows. Check the order before saving a copy.", "arrange"],
  [25,"reduce-pdf-size-for-upload","Reduce PDF size for an upload","Start with the smaller file setting for a scan of up to 50 pages.","This makes a flattened copy. Text search, signatures, forms and links will be lost. Keep the original and check that the scan remains readable.", "small"],
];
export function intent(query) {
  const q = query.toLowerCase().replace(/(\d)\s*[×x]\s*(\d)/g,"$1x$2").replace(/[^a-z0-9]+/g," ").trim();
  const has = pattern => pattern.test(q);
  let slug;
  if (has(/ebay/)) slug="resize-photos-for-ebay";
  else if (has(/whatsapp|whats app/) && has(/video|mp4|movie/)) slug="compress-video-for-whatsapp";
  else if (has(/redact|black out|hide|cover/) && has(/screenshot|screen shot/)) slug="redact-screenshot";
  else if (has(/cover letter|job application|\bcv\b/) && has(/merge|combine|pdf|application/)) slug="combine-cv-and-cover-letter";
  else if (has(/a4/) && has(/jpg|jpeg|photo|image|picture/)) slug="photos-to-a4-pdf";
  else if (has(/e ?mail/) && has(/batch|multiple|several|zip/) && has(/photos|images|pictures/)) slug="compress-photos-for-email";
  else if (has(/\b1920x1080\b|\bfull hd\b/)) slug = "resize-image-to-1920x1080";
  else if (has(/\b(instagram|insta|ig)\b/) && has(/resize|image|picture|photo|size|post|story/))
    slug = has(/story/) ? "instagram-story-size" : "resize-image-for-instagram";
  else if (has(/youtube/) && has(/thumbnail/)) slug = "youtube-thumbnail-size";
  else if (has(/\bpdfs?\b/)) {
    if (has(/reorder|rearrange|\bmove pages|change.*order|sort pages/)) slug = "reorder-pdf-pages";
    else if (has(/merge|combine|join|put.*together/) && has(/\b(two|2)\b/)) slug = "combine-two-pdfs";
    else if (has(/upload|too (big|large)/) && has(/size|shrink|reduce|smaller|compress|too (big|large)/)) slug = "reduce-pdf-size-for-upload";
  } else if (has(/e ?mail/) && has(/photos?|images?|pictures?|jpe?g/) && !has(/\d+\s*(kb|mb)/)) slug = "make-photo-smaller-for-email";
  return targets.find(t => t[1] === slug);
}
