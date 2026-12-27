// Extra artwork is composed once at build time. Coordinates use Button's 300 × 240 viewBox.
const ink = "#201e20";
const line = 'stroke="'+ink+'" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"';
const path = (d,fill="none",attrs=line)=>`<path d="${d}" fill="${fill}" ${attrs}/>`;
const pair = art=>art+'<g transform="translate(300 0) scale(-1 1)">'+art+'</g>';
const group = (slot,name,art,attrs="")=>`<g data-${slot}="${name}" style="display:none" ${attrs}>${art}</g>`;
const set = (slot,items,attrs)=>Object.entries(items).map(([name,art])=>group(slot,name,art,attrs)).join("\n");
const disc = (x,y,r,colour)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${colour}"/>`;
const shine = 'stroke="white" stroke-linecap="round" stroke-width="5"';
const star = "M0 -24L7 -8L24 -7L11 5L15 22L0 13L-15 22L-11 5L-24 -7L-7 -8Z";
const ears = {
  Cat:path("M-2 42Q-19 -55 0 -65L81 -15Z","#655575")+path("M12 13L7 -40L52 -12Z","#ffacbc",""),
  Bunny:path("M29 11C-65 -113 4 -151 68 -16Z","#fffaf2")+path("M34 -10C-29 -108 4 -113 53 -19Z","#ffb1be",""),
  Bear:disc(25,-12,47,"#925139")+disc(25,-12,28,"#f7bf93"),
  Pup:path("M62 -23C-2 -57 -46 13 -35 97C-27 139 7 112 12 74L32 17Z","#9a5832")+path("M-6 17Q-18 34 -17 64","none",shine),
  Fox:path("M-9 47L-32 -71Q37 -62 76 -16Z","#f68137")+path("M6 11L-11 -44L47 -13Z","#fff5d8","")+path("M-26 -34L-32 -71L4 -60Z",ink),
  Elf:path("M12 105Q-28 75 -56 -10Q-2 18 44 19Z","#96da83")+path("M7 71L-21 27L18 40"),
  Panda:disc(30,-10,48,ink)+path("M1 -23Q10 -44 31 -43","none",shine),
  Koala:disc(20,0,57,"#9095ae")+disc(20,0,38,"#f0e4e8")+path("M-13 0Q-7 -31 21 -30","none",shine),
  Dragon:path("M25 47L-35 28L-13 12L-51 -25L-5 -21L-17 -69L58 -12Z","#54bca3")+path("M-6 -11L30 4L0 14","#ffdd71"),
  Ram:path("M55 8C-17 -92 -86 36 -17 62Q6 64 0 39Q-20 23 -5 11Q10 4 24 32Z","#e8c58a")+path("M-18 -25L-11 4M-49 13L-24 17"),
  Alien:path("M41 6L-9 -62","none",'stroke="#201e20" stroke-width="12"')+disc(-9,-62,24,"#81ef7b")+disc(-16,-69,6,"white")
};
const brows = {
  Bold:"M57 34Q85 4 127 20L122 34Q83 21 60 47Z",
  Calm:"M60 28Q92 15 128 25Q91 24 60 35Z",
  Fierce:"M51 3L135 26L127 40Q77 27 51 3Z",
  Worried:"M48 44Q96 32 121 0L127 10Q97 43 48 44Z",
  Arch:"M53 35Q84 -26 130 21Q83 -4 53 35Z",
  Dash:"M69 21H112V30H69Z",
  Split:"M49 35L79 16L84 24L53 42ZM89 12L125 17V26L93 21Z",
  Pixel:"M50 38V24H67V13H114V25H78V35H63V42H50Z",
  Fluffy:"M44 34L58 14L71 17L87 5L103 13L114 8L133 27Q91 20 44 44Z",
  Curl:"M123 25Q98 2 69 14C35 29 69 52 79 29Q61 37 67 24Q82 14 123 25Z"
};
const pupils = {
  Star:path(star,"#fff29e",'stroke="#201e20" stroke-width="4"'),
  Love:path("M0 20C-48 -13 -9 -32 0 -12C10 -32 45 -12 0 20Z","#ff6688",'stroke="#201e20" stroke-width="4"'),
  Feline:path("M0 -28Q-21 0 0 28Q21 0 0 -28Z",ink,"")+disc(-4,-9,4,"white"),
  Pixel:path("M-18 -19H18V19H-18Z",ink,"")+path("M-12 -13H0V-2H-12Z","white",""),
  Spark:path("M0 -27Q5 -5 23 0Q5 5 0 27Q-5 5 -23 0Q-5 -5 0 -27Z","white",'stroke="#201e20" stroke-width="4"'),
  Swirl:path("M-23 4C-22 -32 24 -30 21 3C17 34 -21 24 -12 0Q-6 -11 4 -6Q11 0 3 5"),
  Moon:disc(0,0,24,ink)+path("M7 -18Q-10 -4 11 14C-14 22 -24 -15 7 -18Z","#fff4a6",""),
  Robot:disc(0,0,24,ink)+disc(0,0,15,"#67fff9")+disc(0,0,8,ink)+disc(7,-8,4,"white"),
  Bolt:path("M0 -24L-17 4H-2L-8 24L19 -7H6L14 -24Z","#ffea42",'stroke="#201e20" stroke-width="4"'),
  Bloom:Array.from({length:6},(_,i)=>`<g transform="rotate(${i*60})">${disc(0,-14,10,"#fffafa")}</g>`).join("")+disc(0,0,10,ink),
  Diamond:path("M0 -24L20 0L0 24L-20 0Z","#7af8ff",'stroke="#201e20" stroke-width="5"')+path("M-8 0L0 -10","none",shine)
};
const fur = "var(--dye,#754432)";
const beard = {
  Curly:pair(path("M150 153C120 134 99 179 63 148Q56 136 76 139C38 109 35 192 103 179Q143 171 150 153Z",fur)),
  Tache:pair(path("M150 155Q123 133 86 175L122 164Q143 171 150 155Z",fur)),
  Tuft:path("M115 218L136 225L146 220L174 226L194 214L170 245L154 236L142 251Z",fur),
  Stubble:pair([[-1,0],[12,15],[22,3],[30,28],[41,17],[51,36],[62,24]].map(([x,y])=>disc(68+x,191+y,3.5,ink)).join("")),
  Whisker:pair(path("M77 180L40 168M69 192L27 196M86 202L48 223")),
  Chops:pair(path("M7 100L29 111Q28 169 82 180L67 203L47 186L38 195Q5 156 7 100Z",fur)),
  Viking:path("M55 175Q146 262 244 171L224 212L216 200L187 242L177 234L148 259L121 235L109 242L79 203L71 212Z",fur),
  Wizard:path("M48 159Q151 263 251 159Q229 228 189 230L197 239L147 258L107 228L109 241Q62 216 48 159Z","#fffdf8"),
  Royale:pair(path("M149 153Q105 137 81 181Q101 166 129 167Z",fur))+path("M127 219L148 245L173 218Z",fur),
  Walrus:pair(path("M150 148Q88 127 81 199L101 183L109 188L130 168L150 171Z",fur)),
  Poirot:pair(path("M149 153Q125 142 100 157Q80 164 73 137Q66 174 108 166L146 160Z",ink))
};
const hair = {
  Sweep:"M48 38Q75 -32 178 -22L158 -8Q203 -26 246 26Q181 3 142 21L150 9Q113 32 48 38Z",
  Spikes:"M54 29L31 -10L96 6L82 -34L133 2L169 -43L173 0L237 -27L219 7L265 2L237 33Q150 14 54 29Z",
  Bob:"M38 54C8 -58 284 -72 263 54L226 19L212 33L191 12L161 31L127 7L90 27L81 16Z",
  Swirl:"M103 28C62 -26 168 -57 190 -19Q219 24 139 4Q192 -3 163 -14Q118 -22 135 12L178 34Z"
};
const hats = {
  Pirate:path("M44 21L15 -36Q59 -15 85 -38Q150 -106 213 -38Q239 -12 284 -36L252 22Q147 3 44 21Z","#393052")+disc(150,-29,20,"white")+disc(142,-30,5,ink)+disc(158,-30,5,ink)+path("M121 -7L177 4M178 -7L121 4","none",shine),
  Chef:path("M80 24V-10C8 -44 67 -94 106 -59C125 -110 188 -99 196 -59C252 -86 278 -14 219 -7V24Z","white")+path("M81 3H219M117 2L111 -29M179 1L187 -24"),
  Witch:path("M30 18L93 -10L140 -89L217 -72L168 -61L218 -7L272 22Z","#7050bd")+path("M96 -15L199 -32L214 -9L81 4Z","#ffa440")+disc(151,-14,11,"#fbea54"),
  Viking:path("M62 19Q65 -73 148 -57Q233 -68 237 19Z","#8994a2")+pair(path("M69 12Q2 -10 18 -77Q33 -33 83 -29Z","#fff3cd"))+path("M52 1H247V25H52Z","#ffbe36")+disc(151,11,8,ink)
};
const glasses = {
  Patch:path("M7 106L284 16")+path("M146 61L238 40Q259 139 193 145Q146 145 146 61Z","#393447")+path("M180 77L209 110M209 77L180 110","none",shine),
  Neon:pair(path("M17 60L143 68Q150 151 76 138Q44 134 17 60Z","#45385e",'stroke="#ef3286" stroke-width="10"')+path("M53 77L72 107M77 78L85 91","none",shine))+path("M143 74H157"),
  Square:pair(path("M39 40H141V139H39Z","none",'stroke="#19758c" stroke-width="11"')+path("M8 64L37 78"))+path("M140 76H160"),
  Space:path("M10 69Q112 6 287 73L270 126Q194 169 146 127Q68 160 29 116Z","#263952")+path("M43 81Q148 51 253 83L246 106Q150 85 54 106Z","#59f6ff")
};
const pins = {
  Leaf:path("M226 74Q206 12 292 8Q287 81 226 74Z","#83e285")+path("M219 81L269 31"),
  Cherry:disc(234,59,17,"#ff364a")+disc(274,62,17,"#e43364")+path("M234 41L259 9L274 44"),
  Moon:path("M269 6C178 8 224 122 292 64Q232 70 269 6Z","#fff6ba"),
  Heart:path("M252 83C178 38 237 -3 252 30C270 -4 323 40 252 83Z","#ff6087"),
  Bolt:path("M246 8L221 58H247L236 89L291 36H263L278 8Z","#ffda21"),
  Gem:path("M216 35L236 13H270L290 35L253 81Z","#70e4fb")+path("M216 35H290M236 14L253 80L270 14"),
  Bone:path("M220 48C188 58 195 12 222 24C227 -4 257 13 240 32L272 54C299 41 311 79 285 76C279 107 240 88 255 68Z","white"),
  Biscuit:disc(252,46,36,"#e29a50")+[[238,28],[265,34],[246,59],[271,59],[228,47]].map(([x,y])=>disc(x,y,5,"#633823")).join("")
};
const cheeks = {
  Freckles:pair([[23,137],[52,152],[31,160],[42,140],[61,136]].map(([x,y])=>disc(x,y,4,"#ab5429")).join("")),
  Sparkle:pair('<g transform="translate(34 145) scale(.78)">'+path(star,"white",'stroke="#da6b31" stroke-width="4"')+'</g>'),
  Paint:pair(path("M13 130L58 145M12 144L49 157","none",'stroke="#6b49b3" stroke-width="9" stroke-linecap="round"')),
  Rosy:pair(disc(36,144,22,"#ff657f")+disc(29,136,5,"#ffe9dd"))
};
const mouth = {
  Fang:path("M84 166Q153 177 215 157Q158 280 84 166Z",ink)+path("M100 169L115 197L130 172M170 168L187 194L201 165","white",""),
  Wow:disc(150,194,30,ink)+disc(150,206,12,"#ff7088"),
  Smirk:path("M94 184Q151 211 207 162M194 161L213 164"),
  Bunny:path("M88 172Q158 196 213 169")+path("M128 183L130 217H171L173 182Z","white")+path("M150 184V217")
};
const nose = {
  Clown:disc(150,142,21,"#fa3b41")+disc(144,134,6,"white"),
  Pup:path("M126 136Q149 124 174 136Q152 175 126 136Z",ink)+disc(143,137,4,"white"),
  Pig:path("M121 144C121 119 178 119 178 144C178 168 121 168 121 144Z","#ff95b0")+disc(140,143,4,ink)+disc(160,143,4,ink),
  Carrot:path("M136 129L202 146L135 155Z","#fe9026")
};
export function wardrobeArt(svg) {
  const insert=(marker,art)=>{
    if (!svg.includes(marker)) throw Error("Missing wardrobe anchor "+marker);
    svg=svg.replace(marker,()=>art+"\n"+marker);
  };
  insert('<g data-cheeks="Sunny">',set("ears",Object.fromEntries(Object.entries(ears).map(([name,art])=>[name,pair(art)])),line)+set("cheeks",cheeks));
  insert('<path class="brow"',set("brows",Object.fromEntries(Object.entries(brows).map(([name,d])=>[name,pair(path(d,ink,""))]))));
  let index=0;
  svg=svg.replace(/<g class="pupil">(<ellipse [^>]+\/>)(.*?)<\/g>/g,(_,iris,normal)=>{
    const pos=index++ ? "translate(190 101) scale(.88)" : "translate(105 93)";
    return '<g class="pupil">'+iris+'<g class="normal-pupil">'+normal+'</g>'+set("pupils",pupils,'transform="'+pos+'"')+'</g>';
  });
  if(index!==2) throw Error("Expected two pupils");
  insert('<g data-mouth="Bean"',set("mouth",mouth));
  insert('<g data-audio="Phones"',set("beard",beard));
  insert('<g data-hair="Tuft"',set("hair",Object.fromEntries(Object.entries(hair).map(([n,d])=>[n,`<path d="${d}"/>`])),'fill="#713f35"'));
  insert('<g data-hat="Royal"',set("hat",hats));
  insert('<g data-glasses="Round"',set("glasses",glasses));
  insert('<path class="pin"',set("pin",pins,'class="pin"'));
  insert('<ellipse data-nose="Berry"',set("nose",nose));
  return svg;
}
