const ink = "#201e20",
  yellow = "#ffcf38",
  red = "#ff644f",
  sky = "#83ccff",
  mint = "#66dbad",
  paper = "#fffdf4",
  lilac = "#b597ff";
const p = (d, c = "none") => '<path d="' + d + '" fill="' + c + '"/>';
const box = (x, y, w, h, c, r = 5) =>
  '<rect x="' +
  x +
  '" y="' +
  y +
  '" width="' +
  w +
  '" height="' +
  h +
  '" rx="' +
  r +
  '" fill="' +
  c +
  '"/>';
const dot = (x, y, r, c = ink) =>
  '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + c + '"/>';
const g = (t, b) => '<g transform="' + t + '">' + b + "</g>";
const svg = (v, b) =>
  '<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="' +
  v +
  '" stroke="' +
  ink +
  '" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round">' +
  b +
  "</svg>";
const face =
  '<g stroke-width="5"><path d="M-16 -10v8M16 -10v8M-9 7q9 12 18 0"/></g>';
const star = p("M0 -15Q1 -2 12 0Q1 1 0 15Q-2 1 -12 0Q-1 -2 0 -15", paper);
const sheet =
  p("M-34 -43H12L34 -21V43H-34Z", paper) + p("M12 -43V-21H34", yellow);
const photo =
  box(-49, -39, 98, 80, paper) +
  box(-40, -30, 80, 56, sky, 1) +
  dot(19, -15, 7, yellow) +
  p("M-40 15L-16 -13L6 10L17 1L40 21V26H-40Z", mint);
export const logo = svg(
  "-34 -34 68 68",
  p(
    "M-9 -24C-7 -37 10 -33 11 -23C22 -31 33 -17 23 -9C38 -6 33 12 23 11C31 25 14 31 9 23C6 37 -11 34 -11 23C-25 31 -31 15 -23 9C-38 5 -33 -12 -23 -11C-31 -24 -15 -31 -9 -24Z",
    yellow,
  ) + g("scale(.62)", face),
);
export const hero = svg(
  "0 0 430 262",
  '<ellipse cx="220" cy="239" rx="133" ry="9" fill="#e9ac23" stroke="none"/>' +
    g("translate(66 50)", star) +
    g("translate(350 173) scale(.76)", star) +
    p(
      "M104 70L89 59M110 55L104 39M365 130l17 5M367 117l14 -4M45 195l-13 9M52 205l-6 13",
    ) +
    '<g class="float">' +
    g("translate(340 60) rotate(17) scale(.93)", photo) +
    "</g>" +
    g(
      "translate(80 147) rotate(-19)",
      sheet + g("translate(0 9) scale(.74)", face),
    ) +
    g(
      "translate(214 130) rotate(-6)",
      p(
        "M-29 76Q-24 105 -58 96Q-73 91 -83 108H-15L-10 76M34 72Q33 98 61 94Q84 92 83 108H18L14 76",
        ink,
      ) +
        box(-91, -84, 191, 164, lilac, 21) +
        box(-91, -84, 173, 164, paper, 21) +
        box(-76, -69, 142, 110, ink, 20) +
        box(-70, -62, 134, 100, mint, 18) +
        g("translate(-6 -13) scale(1.6)", face) +
        p("M-54 -40l7 -7M-50 -29l16 -16") +
        dot(-61, 60, 6, red) +
        box(7, 56, 52, 7, ink, 3) +
        p("M-90 3Q-132 -2 -131 39M98 16Q131 22 129 -17"),
    ) +
    g(
      "translate(82 180) rotate(-30)",
      box(-21, -16, 42, 32, paper, 14) + p("M-11 -15v12M0 -15v12M11 -15v12"),
    ) +
    g(
      "translate(336 94) rotate(22)",
      box(-21, -16, 42, 32, paper, 14) + p("M-11 -15v12M0 -15v12M11 -15v12"),
    ),
);
const zip =
  p("M-56 -34H-14L-4 -23H56V39H-56Z", yellow) +
  box(-56, -17, 112, 56, "#ffac32") +
  box(-6, -33, 12, 72, paper, 0) +
  Array.from({ length: 8 }, (_, i) => p("M-5 " + (i * 8 - 27) + "h10")).join(
    "",
  ) +
  box(-10, -12, 20, 25, sky) +
  dot(0, 5, 2);
const monitor =
  box(-59, -42, 118, 76, paper, 9) +
  box(-51, -34, 102, 59, sky) +
  p("M-12 34l-4 12h32l-4 -12M-26 46h52");
const keys =
  box(-67, -26, 134, 64, ink, 9) +
  box(-67, -32, 134, 63, paper, 9) +
  Array.from({ length: 18 }, (_, j) =>
    box(
      -57 + (j % 6) * 20,
      -24 + Math.floor(j / 6) * 17,
      14,
      12,
      [yellow, lilac, mint, sky, paper, red][(j * 7 + Math.floor(j / 6)) % 6],
      2,
    ),
  ).join("");
const pdf =
  sheet +
  box(-42, -5, 63, 28, red) +
  '<text x="-11" y="16" font-family="sans-serif" font-size="19" font-weight="900" fill="white" stroke="none" text-anchor="middle">PDF</text>';
const tag = (s, c = paper) =>
  box(-52, -31, 104, 62, c, 10) +
  '<text x="0" y="13" font-family="sans-serif" font-size="36" font-weight="900" text-anchor="middle" fill="' +
  ink +
  '" stroke="none">' +
  s +
  "</text>";
const press =
  box(-47, -54, 94, 105, ink) +
  box(-36, -53, 72, 104, paper) +
  box(-10, -47, 20, 29, sky) +
  g("translate(0 16) scale(.74 .52)", photo) +
  '<g class="platen">' +
  box(-58, -24, 116, 19, yellow) +
  p("M-50 -6l12 -17M-27 -6l12 -17M-4 -6l12 -17M19 -6l12 -17M42 -6l12 -17") +
  "</g>" +
  box(-61, -57, 122, 17, red) +
  box(-61, 39, 122, 17, red) +
  dot(47, -49, 3, paper) +
  p("M-51 13l-12 -5M-50 22l-12 6M51 14l13 -6M51 24l11 5");
const images = [
  press,
  g("translate(-24 -8) rotate(-12)", pdf) +
    g("translate(22 6) rotate(12)", pdf),
  zip,
  keys,
  photo,
  tag("Aa", yellow),
  pdf,
  monitor,
  photo,
  photo,
  photo,
  photo,
  pdf,
  pdf,
  pdf,
  zip,
  zip,
  tag("abc"),
  tag("123"),
  monitor,
];
export function art(i) {
  if (i >= 68 && i < 72) images[i] = photo + g("translate(35 30) scale(.62)",tag(["AI","4x","ID","GPS"][i-68],yellow));
  if(i>=73) images[i]=box(-46,-43,92,86,paper)+box(-46,-43,92,22,mint)+p("M-16 -21v64M15 -21v64M-46 0h92M-46 21h92")+g("translate(28 24) scale(.8)",tag(["−","!","+","/","×","31","Aa","XL","=","%"][i-73],yellow));
  if (i === 72) images[i] = box(-30,-41,60,82,paper)+p("M-14 -21h28M-14 -9h20M-14 14h28M-14 26h20")+p("M-52 -26v-21h18M52 -26v-21h-18M-52 26v21h18M52 26v21h-18")+box(-49,-2,98,7,mint,3);
  if (i >= 64 && i < 68) {
    const film = box(-56,-39,112,78,lilac,10) + box(-45,-28,90,56,paper,6)
      + p("M-10 -17L19 0L-10 17Z",red);
    const sound = box(-55,-39,110,78,mint,12) +
      p("M-39 -3v6M-27 -12v24M-15 -23v46M-3 -9v18M9 -17v34M21 -23v46M33 -7v14");
    images[i] = (i<66 ? film : sound) + g("translate(35 31) scale(.62)",tag(["MP4","GIF","MP3","CUT"][i-64],yellow));
  }
  if (i >= 60 && i < 64) {
    const lock = p(i === 61 ? "M-18 0V-16a18 18 0 0 1 36 0V0" : "M-18 0V-16a18 18 0 0 1 36 0")
      + box(-27,-4,54,40,i === 61 ? yellow : mint,7) + dot(0,13,5,ink) + p("M0 17v9");
    images[i] = pdf + g("translate(36 20) scale(.72)", i === 60 ? tag("W", sky) : i === 63 ? tag("XLS", mint) : lock);
  }
  if (i >= 52 && i < 60) {
    const play =
      box(-51, -36, 102, 72, ink, 12) + p("M-13 -20L20 0L-13 20Z", yellow);
    const burst = p(
      "M0 -56L15 -32L44 -46L39 -15L68 0L37 12L42 43L12 32L0 58L-15 34L-48 45L-38 12L-67 0L-41 -14L-48 -45L-14 -30Z",
      yellow,
    );
    const stack =
      g("translate(-14 -6) rotate(-14)", photo) +
      g("translate(12 3) rotate(10)", photo);
    images[i] = [
      burst + g("scale(.85)", tag("LOL", paper)),
      stack + g("translate(20 22) scale(.62)", tag("GIF", yellow)),
      play + g("translate(38 24) scale(.52)", tag("GIF", red)),
      stack + g("translate(-27 25) scale(.48)", photo),
      burst + g("rotate(-9) scale(.83)", tag("Aa", lilac)),
      monitor + g("translate(0 -4) scale(.63)", photo),
      g("rotate(90)", photo) + g("translate(23 11) scale(.67)", photo),
      photo + g("translate(19 14) rotate(-17) scale(.65)", tag("©", mint)),
    ][i - 52];
  }
  if (i >= 41 && i < 52) {
    const paperIcon =
      g("translate(-14 -6) rotate(-10)", pdf) +
      g("translate(17 15) rotate(8) scale(.76)", photo);
    const dots = [red, yellow, mint, sky, lilac]
      .map((c, j) => box(-60 + j * 24, -34, 24, 68, c, 4))
      .join("");
    const speaker =
      box(-33, -45, 66, 90, lilac, 10) +
      dot(0, -23, 10, paper) +
      dot(0, 13, 22, ink) +
      dot(0, 13, 12, yellow) +
      p("M44 -16Q60 0 44 16M54 -27Q80 0 54 27");
    const code =
      box(-48, -43, 96, 86, paper) +
      Array.from({ length: 16 }, (_, n) =>
        box(-40 + 5 * n, -30, n % 3 ? 1 : 3, 56, ink, 0),
      ).join("");
    const qr =
      box(-43, -43, 86, 86, paper) +
      [-30, 5]
        .map((x) =>
          [-30, 5]
            .map(
              (y) =>
                box(x, y, 24, 24, paper, 0) + box(x + 8, y + 8, 8, 8, ink, 0),
            )
            .join(""),
        )
        .join("");
    images[i] = [
      paperIcon,
      paperIcon,
      photo + dot(24, 20, 22, red) + dot(24, 20, 6, paper),
      dots,
      photo + p("M-29 -48v73h85M27 43v-66h-83"),
      photo + g("translate(13 4) scale(.4)", qr),
      tag("±", mint),
      qr,
      code,
      speaker,
      monitor + g("translate(0 -5) scale(.7)", tag("FPS", mint)),
    ][i - 41];
    if (i === 41 || i === 42)
      images[i] += g(
        "translate(34 27) scale(.5)",
        tag(i === 41 ? "PNG" : "JPG", yellow),
      );
  }
  if (i >= 20 && i < 41) {
    const badges = [
      "↻",
      "W",
      "●",
      "W",
      "T",
      "↓",
      "✎",
      "✂",
      "PNG",
      "JPG",
      "QR",
      "♫",
      "●",
      "↕",
      "≫",
      "IP",
      "↶",
      "Ⅱ",
      "↓",
      "HEIC",
      "Aa",
    ];
    const item = [
      monitor,
      sheet,
      monitor,
      pdf,
      pdf,
      pdf,
      pdf,
      photo,
      photo,
      photo,
      tag("▦"),
      monitor,
      monitor,
      box(-27, -42, 54, 84, paper, 25) + box(-5, -32, 10, 19, sky),
      monitor,
      monitor,
      keys,
      monitor,
      zip,
      photo,
      photo,
    ][i - 20];
    images[i] =
      item +
      g(
        "translate(36 26) scale(.62)",
        tag(badges[i - 20], [yellow, sky, red, mint][i % 4]),
      );
  }
  let a = images[i],
    symbol = [
      "",
      "",
      "",
      "",
      "↔",
      "",
      "✂",
      "",
      "↻",
      "JPG",
      "◩",
      "◐",
      "−",
      "↻",
      "+",
      "↓",
      "Aa",
      "",
      "",
      "",
    ][i];
  if (i === 7) a += g("translate(0 -5) scale(.72)", face);
  if (i === 19)
    a += p(
      "M-20 -28V-14M-27 -21H-13M22 6v13M16 12h12M-9 -13h27v19H-9Z",
      yellow,
    );
  if (i === 15) a += p("M-27 -33l-18 -24M29 -34l16 -23");
  return svg(
    "-110 -72 220 144",
    '<ellipse cy="55" rx="67" ry="6" fill="' +
      ink +
      '" opacity=".14" stroke="none"/>' +
      g("translate(-83 -19) scale(.7)", star) +
      g("translate(78 28) scale(.6)", star) +
      p("M64 -35l9 -12M73 -27l14 -4M-75 19l-9 5") +
      g(
        "rotate(" + (i === 0 ? 0 : i % 2 ? 8 : -8) + ")",
        a +
          (symbol ? g("translate(32 23) scale(.56)", tag(symbol, yellow)) : ""),
      ),
  );
}
