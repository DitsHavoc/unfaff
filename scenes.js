// Original sample artwork, drawn at export resolution.
export function sheet(w, h) {
  const a = document.createElement("canvas");
  a.width = w;
  a.height = h;
  return a;
}
export function scene(n = 0, time = 0) {
  const a = sheet(960, 720),
    g = a.getContext("2d"),
    tau = Math.PI * 2,
    T = tau * time;
  const [top, bottom, sun, back, front, fur] = [
    ["#5080de", "#ffd8be", "#ffdf79", "#9778bc", "#453974", "#ff9542"],
    ["#392582", "#ff8a8f", "#ffe3b3", "#9a4ba2", "#382568", "#ece6ff"],
    ["#0ca9be", "#efeb99", "#fff1cb", "#40b298", "#145567", "#fed452"],
    ["#161956", "#7876ce", "#ffc6ab", "#5b3d98", "#20244f", "#f9afab"],
  ][n % 4];
  function fill(c) {
    g.fillStyle = c;
    g.fill();
  }
  function circle(x, y, r, c) {
    g.beginPath();
    g.arc(x, y, r, 0, tau);
    fill(c);
  }
  function oval(x, y, w, h, c, angle = 0) {
    g.beginPath();
    g.ellipse(x, y, w, h, angle, 0, tau);
    fill(c);
  }
  function path(d, c) {
    g.fillStyle = c;
    g.fill(new Path2D(d));
  }
  const sky = g.createLinearGradient(0, 0, 0, 620);
  sky.addColorStop(0, top);
  sky.addColorStop(1, bottom);
  g.fillStyle = sky;
  g.fillRect(0, 0, 960, 720);
  circle(727 - 135 * (n % 4), 238, 122, sun);
  for (let k = 0; k < 36; k++) {
    const x = (k * 319 + Math.sin(k) * 112 + 1033) % 960,
      y = 30 + ((k * 73) % 310),
      r = 2.8 + 1.8 * Math.cos(T + k);
    oval(x, y, r, r * 1.8, "#fff9dd");
    oval(x, y, r * 1.8, r, "#fff9dd");
  }
  for (let j = 0; j < 3; j++) {
    g.save();
    g.translate([110, 770, 410][j] + 28 * Math.cos(T + j), [207, 324, 115][j]);
    g.globalAlpha = 0.62;
    for (let k = 0; k < 4; k++)
      circle(k * 31, 0, [24, 45, 29, 16][k], "#fff4e7");
    g.fillStyle = "#fff4e7";
    g.fillRect(-30, 0, 170, 14);
    g.restore();
  }
  path("M0 465L160 292L335 466L492 359L610 443L793 299L960 422V720H0Z", back);
  path(
    "M92 365L160 292L230 362L176 335L146 354L136 338Z M735 345L793 299L863 350L806 337L779 356L767 335Z",
    "#ffe8df",
  );
  path("M0 420Q177 503 416 497T960 403V720H0Z", front);
  for (let k = 0; k < 21; k++) {
    g.save();
    g.translate(k * 51, 480 + 34 * Math.sin(k * 0.3));
    g.scale(1, 0.7 + 0.34 * Math.cos(k * 7));
    path("M0 -124L-36 -53H-17L-49 4H49L18 -53H34Z", front);
    g.restore();
  }
  for (let k = 0; k < 35; k++)
    oval((k * 79) % 960, 529 + ((k * 37) % 175), 9, 3, back);
  const ink = "#30213a",
    cream = "#fff4d9";
  g.save();
  g.translate(478, 407 + 25 * Math.sin(T));
  g.rotate(0.06 * Math.cos(T) + [0, -0.17, 0.1, 0.19][n % 4]);
  // Fox explorer in a glass helmet
  circle(0, 0, 211, ink);
  circle(0, 0, 200, "#ecfcff");
  circle(0, 0, 181, "#99dce1");
  path("M-114 170Q-124 80 0 81Q124 80 114 170L161 313H-161Z", ink);
  path("M-102 174Q-110 108 0 102Q110 108 102 174L147 313H-147Z", cream);
  path("M-113 120L-81 194H81L113 120Z", ink);
  path("M-98 128L-75 182H75L98 128Z", "#ff6750");
  path(
    "M-135 -50L-148 -175Q-142 -195 -53 -102Q0 -119 53 -102Q142 -195 148 -175L135 -50Q198 77 0 141Q-198 77 -135 -50Z",
    ink,
  );
  path(
    "M-125 -50L-138 -165L-56 -91Q0 -108 56 -91L138 -165L125 -50Q188 73 0 130Q-188 73 -125 -50Z",
    fur,
  );
  path("M-118 -80L-124 -132L-79 -91ZM118 -80L124 -132L79 -91Z", "#b75250");
  path(
    "M-130 18Q-94 -3 0 64Q94 -3 130 18Q126 87 0 130Q-126 87 -130 18Z",
    cream,
  );
  for (const x of [-65, 65]) {
    oval(
      x,
      -9,
      12,
      Math.max(2, 20 - 35 * Math.max(0, Math.cos(T + 2) * 3.2 - 2.7)),
      ink,
    );
    oval(x * 1.35, 25, 18, 8, "#fa8b82");
  }
  oval(0, 49, 21, 14, ink);
  g.strokeStyle = ink;
  g.lineCap = "round";
  g.lineWidth = 7;
  g.stroke(new Path2D("M-29 72Q-12 94 0 66Q12 94 29 72"));
  oval(-146, -75, 13, 39, "#ffffffaf", 0.4);
  circle(-160, -29, 8, "white");
  for (let j = -1; j <= 1; j++) circle(j * 27, 232, 8, [back, ink, fur][j + 1]);
  g.restore();
  return a;
}
export function sampleScreen() {
  const a = sheet(1200, 720),
    g = a.getContext("2d");
  g.fillStyle = "#fffaf0";
  g.fillRect(0, 0, 1200, 720);
  g.fillStyle = "#251935";
  g.font = "bold 38px sans-serif";
  g.fillText("Field notes      /      Week 03", 64, 86);
  g.drawImage(scene(2), 64, 135, 634, 475);
  g.font = "bold 44px sans-serif";
  g.fillText("The little explorer", 738, 220);
  g.font = "28px sans-serif";
  [
    "First day on the new planet.",
    "The mountains are pink,",
    "the stars are out, and my",
    "helmet is full of crumbs.",
  ].forEach((s, j) => g.fillText(s, 738, 298 + j * 44));
  g.fillStyle = "#fed452";
  g.fillRect(740, 500, 245, 78);
  g.fillStyle = "#251935";
  g.fillText("Read more  →", 769, 550);
  return a;
}
