// Generic scene for the cinematic explainer when no topic drawing exists: slowly moving soft light on the stage.
// The subtitles (book sentences) carry the content.
function html() { return '<div class="mgl mgl1"></div><div class="mgl mgl2"></div><div class="mgl mgl3"></div>'; }
function css(D) {
  const S = '.lesson-custom-scope .bc .bs ';
  return `@keyframes ms-drift{0%{transform:translate(0,0) scale(1)}50%{transform:translate(4em,-2em) scale(1.25)}100%{transform:translate(0,0) scale(1)}}\n`
    + `${S}.mgl{border-radius:50%;filter:blur(1.2em);opacity:.55;animation:ms-drift ${Math.max(12, Math.round(D / 3))}s ease-in-out infinite}\n`
    + `${S}.mgl1{width:22em;height:22em;left:6em;top:6em;background:#2dd4bf}${S}.mgl2{width:18em;height:18em;left:30em;top:2em;background:#fbbf24;animation-delay:-4s}${S}.mgl3{width:20em;height:20em;left:40em;top:14em;background:#6d58c9;animation-delay:-8s}\n`;
}
module.exports = { html, css };
