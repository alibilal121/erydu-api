// Animated scene "meiosis" for the cinematic explainer (original drawing in CSS, no pictures).
// Stage is 60em x 34em (the player scales the font-size). One shared 8-stop timeline drives every element
// through CSS custom properties, so the whole scene is a single keyframes rule.
const STOPS = [0, 12, 30, 45, 62, 72, 85, 100];
// element: [class, shapeClass, [x,y,rotate,opacity,scale] x 8 stops]   (x,y = centre in em)
const R1 = '#ff6b6b', R2 = '#ff9a9a', B1 = '#4da3ff', B2 = '#9bc9ff';
const K = (x, y, r = 0, a = 1, s = 1) => [x, y, r, a, s];
const fade = (arr) => arr;
const els = [
  ['mc1', 'mcell', [K(30, 17, 0, 1), K(30, 17, 0, 1), K(30, 17, 0, 1), K(30, 17, 0, 1), K(30, 17, 0, 1), K(30, 17, 0, 0), K(30, 17, 0, 0), K(30, 17, 0, 0)]],
  ['mc2l', 'mcell mc-s', [K(17, 17, 0, 0), K(17, 17, 0, 0), K(17, 17, 0, 0), K(17, 17, 0, 0), K(17, 17, 0, 0), K(17, 17, 0, 1), K(17, 17, 0, 1), K(17, 17, 0, 0)]],
  ['mc2r', 'mcell mc-s', [K(43, 17, 0, 0), K(43, 17, 0, 0), K(43, 17, 0, 0), K(43, 17, 0, 0), K(43, 17, 0, 0), K(43, 17, 0, 1), K(43, 17, 0, 1), K(43, 17, 0, 0)]],
  ...[8, 22, 38, 52].map((x, i) => ['mc3' + i, 'mcell mc-t', [0, 0, 0, 0, 0, 0, 0, 1].map((a) => K(x, 17, 0, a))]),
  ['mnuc', 'mnuc', [K(30, 17, 0, 1), K(30, 17, 0, 0.6), K(30, 17, 0, 0), K(30, 17, 0, 0), K(30, 17, 0, 0), K(30, 17, 0, 0), K(30, 17, 0, 0), K(30, 17, 0, 0)]],
  ['meq', 'meq', [K(30, 17, 0, 0), K(30, 17, 0, 0), K(30, 17, 0, 0.2), K(30, 17, 0, 1), K(30, 17, 0, 0.4), K(30, 17, 0, 0), K(30, 17, 0, 0), K(30, 17, 0, 0)]],
  // stage A: four chromosomes in the first cell (two homologous pairs: red and blue)
  ['ma1', 'mbar mr1', [K(24, 14, 20), K(25, 15, 10), K(28.5, 12, 0), K(28.5, 12, 0), K(19, 12, 0), K(19, 12, 0, 0), K(19, 12, 0, 0), K(19, 12, 0, 0)]],
  ['ma2', 'mbar mr2', [K(35, 20, -30), K(34, 19, -15), K(31.5, 12, 0), K(31.5, 12, 0), K(41, 12, 0), K(41, 12, 0, 0), K(41, 12, 0, 0), K(41, 12, 0, 0)]],
  ['ma3', 'mbar mb1', [K(27, 22, 60), K(27, 21, 40), K(28.5, 22, 0), K(28.5, 22, 0), K(19, 22, 0), K(19, 22, 0, 0), K(19, 22, 0, 0), K(19, 22, 0, 0)]],
  ['ma4', 'mbar mb2', [K(33, 12, -70), K(33, 13, -45), K(31.5, 22, 0), K(31.5, 22, 0), K(41, 22, 0), K(41, 22, 0, 0), K(41, 22, 0, 0), K(41, 22, 0, 0)]],
  // stage B: second division, each chromosome shown as two chromatids that separate and end in four cells
  ...[
    ['mbl1', 'mr1', 16.4, 12, 13, 8], ['mbl2', 'mr2', 17.6, 12, 21, 22], ['mbl3', 'mb1', 16.4, 22, 13, 8], ['mbl4', 'mb2', 17.6, 22, 21, 22],
    ['mbr1', 'mr1', 42.4, 12, 39, 38], ['mbr2', 'mr2', 43.6, 12, 47, 52], ['mbr3', 'mb1', 42.4, 22, 39, 38], ['mbr4', 'mb2', 43.6, 22, 47, 52],
  ].map(([c, col, x, y, x6, x7]) => [c, 'mbar ' + col, [K(x, y, 0, 0), K(x, y, 0, 0), K(x, y, 0, 0), K(x, y, 0, 0), K(x, y, 0, 0), K(x, y, 0, 1), K(x6, y, 0, 1), K(x7, y, 0, 1)]]),
];
// phase labels: book text, shown for [from,to] percent of the cycle
const LABELS = [
  ['الطور التمهيدي الاول ( Prophase 1 )', 12, 30], ['الطور الاستوائي الاول ( Metaphase 1 )', 30, 45], ['الطور الانفصالي الاول ( Anaphase 1 )', 45, 62], ['الطور النهائي الاول ( Telophase 1 )', 62, 72],
  ['الطور التمهيدي الثاني ( Prophase 2 )', 72, 76], ['الطور الاستوائي الثاني ( Metaphase 2 )', 76, 85], ['الطور الانفصالي الثاني ( Anaphase 2 )', 85, 93], ['الطور النهائي الثاني ( Telophase 2 )', 93, 100],
];
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function html() {
  return els.map(([c, shape]) => `<div class="${shape} ${c}"></div>`).join('')
    + LABELS.map(([t], i) => `<div class="mlab ml${i}"><b>${esc(t)}</b></div>`).join('');
}

function css(D) {
  const S = '.lesson-custom-scope .bc ';
  let out = '';
  // shared keyframes: every element reads its own variables
  out += '@keyframes ms-seq{' + STOPS.map((p, i) => `${p}%{opacity:var(--a${i});transform:translate(calc(var(--x${i}) * 1em - 50%),calc(var(--y${i}) * 1em - 50%)) rotate(var(--r${i})) scale(var(--s${i}))}`).join('') + '}\n';
  out += `${S}.bs .mcell,${S}.bs .mnuc,${S}.bs .meq,${S}.bs .mbar{position:absolute;left:0;top:0;animation:ms-seq ${D}s linear infinite}\n`;
  out += `${S}.bs .mcell{width:28em;height:24em;border-radius:48% 52% 46% 54%/55% 45% 55% 45%;background:radial-gradient(circle at 38% 28%,#e3f8ef,#86d3bb);border:.35em solid #2c9a83;box-shadow:0 0 3em rgba(45,212,191,.35)}\n`;
  out += `${S}.bs .mc-s{width:20em;height:20em}${S}.bs .mc-t{width:13em;height:18em}\n`;
  out += `${S}.bs .mnuc{width:15em;height:15em;border-radius:50%;border:.3em dashed #6a55c7;background:rgba(106,85,199,.18)}\n`;
  out += `${S}.bs .meq{width:.2em;height:26em;border-left:.25em dashed rgba(255,255,255,.7)}\n`;
  out += `${S}.bs .mbar{width:1.3em;height:6em;border-radius:.65em;box-shadow:0 0 .8em rgba(255,255,255,.35)}\n`;
  out += `${S}.bs .mr1{background:${R1}}${S}.bs .mr2{background:${R2}}${S}.bs .mb1{background:${B1}}${S}.bs .mb2{background:${B2}}\n`;
  els.forEach(([c, , keys]) => {
    out += `${S}.bs .${c}{` + keys.map((k, i) => `--x${i}:${k[0]};--y${i}:${k[1]};--r${i}:${k[2]}deg;--a${i}:${k[3]};--s${i}:${k[4]}`).join(';') + '}\n';
  });
  out += `${S}.bs .mlab{left:50%;bottom:1.2em;transform:translateX(-50%);opacity:0;white-space:nowrap;background:rgba(0,0,0,.55);border:.12em solid rgba(255,255,255,.35);border-radius:2em;padding:.5em 1.6em;font-size:1.8em;direction:rtl}\n`;
  LABELS.forEach(([, a, b], i) => {
    const e = Math.min(b, a + 2), s = Math.max(a, b - 2);
    out += `@keyframes ms-l${i}{0%,${a - 1}%{opacity:0}${a}%{opacity:0}${e}%{opacity:1}${s}%{opacity:1}${b}%{opacity:0}100%{opacity:0}}\n`;
    out += `${S}.bs .ml${i}{animation:ms-l${i} ${D}s linear infinite}\n`;
  });
  return out;
}
module.exports = { html, css, STOPS };
