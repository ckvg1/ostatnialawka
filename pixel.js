// Pixel art rysowany w kodzie: każdy znak to jeden piksel, "." to przezroczystość.
const COLORS = {
  k: "var(--ink)", w: "#fffaf0", y: "var(--mus)", r: "var(--red)",
  t: "var(--teal)", b: "var(--blue)", s: "#f0b98d", n: "#8a5a32", g: "#9a958a",
};

const SPRITES = {
  game: ["kkkkk....", "kwkwk....", "kkkkk....", "kwkwkkkkk", "kkkkkkyky", "....kkkkk", "....kykyk", "....kkkkk", "........."],
  hangman: ["kkkkkkk..", "k....k...", "k....k...", "k...kkk..", "k....k...", "k...kkk..", "k...k.k..", "k........", "kkkkk...."],
  wordle: [".........", "kkkkkkkkk", "kttkyykwk", "kttkyykwk", "kkkkkkkkk", "kwkkttkyk", "kwkkttkyk", "kkkkkkkkk", "........."],
  quote: [".kkkkkkk.", "kwwwwwwwk", "kwkwkwkwk", "kwwwwwwwk", ".kkkkkkk.", "...kk....", "..kk.....", ".k.......", "........."],
  timeline: ["kkkkkkk", "kyyyyyk", ".kyyyk.", "..kyk..", "...k...", "..k.k..", ".k.y.k.", "kyyyyyk", "kkkkkkk"],
  essay: ["kkkkkkk..", "kwwwwwk..", "kwkkkwk.k", "kwwwwwkk.", "kwkkkkk..", "kwwwwwk..", "kwkkwkk..", "kwwwwwk..", "kkkkkkk.."],
  concept: ["..kkkkk..", ".kyyyyyk.", "kyywywyyk", "kyyyyyyyk", ".kyyyyyk.", "..kgggk..", "..kkkkk..", "..kgggk..", "...kkk..."],
  ranking: ["kkkkkkkkk", "kkyyyyykk", "k.kyyyk.k", ".kkyyykk.", "...kyk...", "....k....", "...kkk...", "..kyyyk..", "..kkkkk.."],
  "math-error": [".kkkk....", "kwwwwk...", "kwrwrk...", "kwwrwk...", "kwrwrk...", ".kkkkk...", ".....kk..", "......kk.", ".......kk"],
  "math-daily": [".k.....k.", "kkkkkkkkk", "krrrrrrrk", "kkkkkkkkk", "kwwwwwtwk", "kwwwwtwwk", "kwtwtwwwk", "kwwtwwwwk", "kkkkkkkkk"],
  "math-estimate": [".........", "..kk...k.", ".k..k..k.", "k....kk..", ".........", "..kk...k.", ".k..k..k.", "k....kk..", "........."],
  "math-solutions": ["..kkkkk..", ".kk...kk.", ".kk...kk.", "......kk.", ".....kk..", "....kk...", "....kk...", ".........", "....kk..."],
  math: ["...kkk...", "....k....", "..kkkkk..", ".kwwkwwk.", "kwwwkwwwk", "kwwwkkrwk", "kwwwwwwwk", ".kwwwwwk.", "..kkkkk.."],
  exams: ["kkkkkk...", "kwwwwkk..", "kwwwwkwk.", "kwkkwkkk.", "kwwwwwwk.", "kwkkkkwk.", "kwwwwwwk.", "kwkkkwwk.", "kkkkkkkk."],
  duel: ["k......k.", "kk....kk.", ".kr..rk..", "..krrk...", "...yy....", "..krrk...", ".yk..ky..", "k.k..k.k.", "........."],
  epochs: ["kkkkkkkkk", "kyyyyyyyk", ".k.k.k.k.", ".kwkwkwk.", ".kwkwkwk.", ".kwkwkwk.", ".kwkwkwk.", ".k.k.k.k.", "kkkkkkkkk"],
  collection: ["kkk......", "krrkkkkk.", "kwwwwwwk.", "kwwwwwwk.", "kwkttkwk.", "kwkktkwk.", "kwwwwwwk.", "kkkkkkkk.", "........."],
  english: ["kkkkkkkkk", "kbbwrwbbk", "kbwwrwwbk", "krrrrrrrk", "kwrrrrrwk", "krrrrrrrk", "kbwwrwwbk", "kbbwrwbbk", "kkkkkkkkk"],
  translate: ["kkkkkk...", "kwwwwk...", "kwkkwk...", "kkkkkk...", "...kkkkkk", "...kbbbbk", "...kbwwbk", "...kbbbbk", "...kkkkkk"],
  prepositions: ["...kkk...", "..kbbbk..", "..kbbbk..", "kkkkkkkkk", "kyyyyyyyk", "kkkkkkkkk", "..kbbbk..", "..kbbbk..", "...kkk..."],
  "en-error": [".kkkkkkk.", "kwwwwwwwk", "kwrrwrrwk", "kwwrrrwwk", "kwrrwrrwk", "kwwwwwwwk", ".kkkkkkk.", "...kkk...", "....k...."],
  tenses: ["..kkkkk..", ".kwwwwwk.", "kwwkwwwwk", "kwwkwwwwk", "kwwkkkwwk", "kwwwwwwwk", "kwwwwwwwk", ".kwwwwwk.", "..kkkkk.."],
  email: ["kkkkkkkkk", "kkwwwwwkk", "kwkwwwkwk", "kwwkskwwk", "kwwwkwwwk", "kwwwwwwwk", "kwwwwwwwk", "kkkkkkkkk", "........."],
  "e8-info": ["..kkkkk..", ".kbbkbbk.", "kbbbbbbbk", "kbbkwkbbk", "kbbbbbbbk", "kbbkwkbbk", "kbbkwkbbk", ".kbbbbbk.", "..kkkkk.."],
  admin: ["....k....", ".k.kkk.k.", "..kkkkk..", ".kkk.kkk.", "kkk...kkk", ".kkk.kkk.", "..kkkkk..", ".k.kkk.k.", "....k...."],
  fire: ["....r....", "...rr....", "...rrr.r.", ".r.rrrrr.", ".rrryyrr.", "rrryyyyrr", "rryywwyrr", ".rryyyyr.", "..rrrrr.."],
  star: ["....y....", "...yyy...", "...yyy...", "yyyyyyyyy", ".yyyyyyy.", "..yyyyy..", "..yyyyy..", ".yyy.yyy.", ".yy...yy."],
  // Maskotka: uczeń z ostatniej ławki
  student: [
    ".......nnnnnn.......", ".....nnnnnnnnnn.....", "....nnnnnnnnnnnn....", "....nnssssssssnn....",
    "....nsssssssssssn...", "....sskssssssksss...", "....sskssssssksss...", "....ssssssssssss....",
    ".....sssskksssss....", "......ssssssss......", "....tttttsstttttt...", "...tttttttttttttt...",
    "..ttsttttttttttstt..", "..sssttttttttttsss..", "nnnnnnnnnnnnnnnnnnnn", "nyyyyyyyyyyyyyyyyyyn",
    "nnnnnnnnnnnnnnnnnnnn", ".nn..............nn.", ".nn..............nn.", ".nn..............nn.",
  ],
};

export function sprite(name, cls = "px") {
  const rows = SPRITES[name];
  if (!rows) return "";
  const width = Math.max(...rows.map((r) => r.length));
  let rects = "";
  rows.forEach((row, y) => {
    // sąsiednie piksele tego samego koloru łączymy w jeden prostokąt
    for (let x = 0; x < row.length; ) {
      const ch = row[x];
      let end = x + 1;
      while (row[end] === ch) end++;
      if (COLORS[ch])
        rects += `<rect x="${x}" y="${y}" width="${end - x}" height="1" style="fill:${COLORS[ch]}"/>`;
      x = end;
    }
  });
  return `<svg class="${cls}" viewBox="0 0 ${width} ${rows.length}" shape-rendering="crispEdges" aria-hidden="true">${rects}</svg>`;
}

/** Wstawia sprite'y w elementy z atrybutem data-sprite. */
export function paintSprites(root = document) {
  root.querySelectorAll("[data-sprite]").forEach((el) => {
    el.insertAdjacentHTML("afterbegin", sprite(el.dataset.sprite));
    el.removeAttribute("data-sprite");
  });
}

/** Krótki deszcz pikselowego konfetti po wygranej. */
export function confetti() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const box = document.createElement("div");
  box.className = "confetti";
  box.setAttribute("aria-hidden", "true");
  const colors = ["var(--red)", "var(--mus)", "var(--teal)", "var(--blue)"];
  for (let i = 0; i < 48; i++) {
    const p = document.createElement("i");
    p.style.cssText = `left:${Math.random() * 100}%;background:${colors[i % 4]};animation-delay:${Math.random() * 0.5}s`;
    box.appendChild(p);
  }
  document.body.appendChild(box);
  setTimeout(() => box.remove(), 2600);
}
