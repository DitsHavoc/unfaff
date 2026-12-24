// Each page maps to an existing tool, a working preset and task-specific guidance.
export const targets = [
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
  if (has(/\b1920x1080\b|\bfull hd\b/)) slug = "resize-image-to-1920x1080";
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
