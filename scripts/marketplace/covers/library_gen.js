// Draws a simple cover for each library book that has none: node covers/library_gen.js  -> covers/library/lib-<bookId>.jpg
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const path = require('path');
const books = require('./library_covers.json');
const PAL = { ar: ['#0f766e', '#042f2e', 'عربي'], fr: ['#1d4ed8', '#1e1b4b', 'Français'], es: ['#c2410c', '#451a03', 'Español'], de: ['#475569', '#0f172a', 'Deutsch'], it: ['#15803d', '#052e16', 'Italiano'], en: ['#7c3aed', '#1e1b4b', 'English'] };
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const html = (b) => { const [c1, c2, tag] = PAL[b.lang] || PAL.en; const long = b.title.length > 28; return `<!doctype html><meta charset=utf-8><style>
*{box-sizing:border-box;margin:0}body{width:600px;height:800px;font-family:'DejaVu Sans',Inter,sans-serif;color:#fff;overflow:hidden;background:linear-gradient(160deg,${c1},${c2});position:relative}
.ring{position:absolute;border-radius:50%;border:2px solid rgba(255,255,255,.14)}
.tag{position:absolute;top:44px;left:44px;font-size:20px;letter-spacing:3px;text-transform:uppercase;opacity:.85}
.free{position:absolute;top:36px;right:36px;background:#fff;color:${c2};font-weight:800;font-size:18px;padding:8px 16px;border-radius:99px}
.note{position:absolute;top:210px;left:0;right:0;text-align:center;font-size:120px;opacity:.9}
.box{position:absolute;left:0;right:0;bottom:0;padding:44px;background:linear-gradient(0deg,rgba(0,0,0,.6),rgba(0,0,0,0))}
h1{font-size:${long ? 40 : 50}px;line-height:1.1;font-weight:800;letter-spacing:-1px}
.by{font-size:24px;opacity:.85;margin-top:10px}
.ar{font-size:34px;font-weight:700;margin-top:20px;direction:rtl;text-align:right}
.brand{margin-top:24px;font-size:17px;opacity:.7;letter-spacing:2px}
</style><div class=ring style="width:520px;height:520px;right:-170px;top:-120px"></div><div class=ring style="width:340px;height:340px;left:-120px;top:380px"></div>
<div class=tag>${tag}</div><div class=free>🎧 FREE · مجاني</div><div class=note>♪</div>
<div class=box><h1>${esc(b.title)}</h1><div class=by>${esc(b.by)}</div><div class=ar>${esc(b.ar)}</div><div class=brand>ERYDU LIBRARY</div></div>`; };
(async () => {
  const br = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1194/chrome-linux/chrome' });
  const pg = await br.newPage({ viewport: { width: 600, height: 800 } });
  for (const b of books) { await pg.setContent(html(b)); await pg.waitForTimeout(120); await pg.screenshot({ path: path.join(__dirname, 'library', `lib-${b.id}.jpg`), type: 'jpeg', quality: 86 }); }
  await br.close();
  console.log('covers:', books.length);
})();
