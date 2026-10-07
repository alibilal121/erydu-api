const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const books = [
  { key: 'html', en: 'HTML', sub: 'Building Web Pages', ar: 'HTML: بناء صفحات الويب', c1: '#ea580c', c2: '#7c2d12', art: '&lt;/&gt;', tag: 'Computer Science' , tagAr: 'علوم الحاسوب'},
  { key: 'css', en: 'CSS', sub: 'Styling the Web', ar: 'CSS: تنسيق صفحات الويب', c1: '#2563eb', c2: '#1e1b4b', art: '{ }', tag: 'Computer Science', tagAr: 'علوم الحاسوب' },
  { key: 'artofwar', en: 'The Art of War', sub: 'Sun Tzu', ar: 'فن الحرب', c1: '#b91c1c', c2: '#1c1917', art: '孫子', tag: 'Philosophy', tagAr: 'الفلسفة' },
  { key: 'meditations', en: 'Meditations', sub: 'Marcus Aurelius', ar: 'التأملات', c1: '#0f766e', c2: '#042f2e', art: 'Φ', tag: 'Philosophy', tagAr: 'الفلسفة' },
  { key: 'relativity', en: 'Relativity', sub: 'Albert Einstein', ar: 'النسبية', c1: '#7c3aed', c2: '#172554', art: 'E=mc²', tag: 'Physics', tagAr: 'الفيزياء' },
  { key: 'elementsofstyle', en: 'The Elements of Style', sub: 'William Strunk Jr.', ar: 'عناصر الأسلوب', c1: '#ca8a04', c2: '#422006', art: 'Aa', tag: 'English Language', tagAr: 'اللغة الإنكليزية' },
  { key: 'ods', en: 'Open Data Structures', sub: 'Pat Morin', ar: 'هياكل البيانات المفتوحة', c1: '#0891b2', c2: '#082f49', art: 'O(n)', tag: 'Computer Science', tagAr: 'علوم الحاسوب' },
  { key: 'algorithms', en: 'Algorithms', sub: 'Jeff Erickson', ar: 'الخوارزميات', c1: '#4f46e5', c2: '#1e1b4b', art: 'f(n)', tag: 'Computer Science', tagAr: 'علوم الحاسوب' },
];
const html = (b) => `<!doctype html><meta charset=utf-8><style>
*{box-sizing:border-box;margin:0}body{width:600px;height:800px;font-family:Inter,'DejaVu Sans',sans-serif;color:#fff;overflow:hidden;
background:linear-gradient(160deg,${b.c1},${b.c2});position:relative}
.ring{position:absolute;border-radius:50%;border:2px solid rgba(255,255,255,.14)}
.art{position:absolute;top:150px;left:0;right:0;text-align:center;font-size:150px;font-weight:800;opacity:.92;font-family:'DejaVu Sans Mono','DejaVu Sans',monospace;letter-spacing:-4px}
.tag{position:absolute;top:44px;left:44px;font-size:20px;letter-spacing:3px;text-transform:uppercase;opacity:.85}
.free{position:absolute;top:36px;right:36px;background:#fff;color:${b.c2};font-weight:800;font-size:20px;padding:8px 18px;border-radius:99px}
.box{position:absolute;left:0;right:0;bottom:0;padding:44px;background:linear-gradient(0deg,rgba(0,0,0,.55),rgba(0,0,0,0))}
h1{font-size:54px;line-height:1.05;font-weight:800;letter-spacing:-1px}
.sub{font-size:26px;opacity:.85;margin-top:8px}
.ar{font-size:36px;font-weight:700;margin-top:22px;direction:rtl;text-align:right}
.brand{margin-top:26px;font-size:18px;opacity:.7;letter-spacing:2px}
</style><div class=ring style="width:520px;height:520px;right:-170px;top:-120px"></div><div class=ring style="width:340px;height:340px;left:-120px;top:380px"></div>
<div class=tag>${b.tag}</div><div class=free>FREE · مجاني</div><div class=art>${b.art}</div>
<div class=box><h1>${b.en}</h1><div class=sub>${b.sub}</div><div class=ar>${b.ar}</div><div class=brand>ERYDU LIBRARY</div></div>`;
(async () => {
  const br = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1194/chrome-linux/chrome' });
  const pg = await br.newPage({ viewport: { width: 600, height: 800 } });
  for (const b of books) { await pg.setContent(html(b)); await pg.waitForTimeout(150); await pg.screenshot({ path: `/tmp/claude-0/covers/${b.key}.jpg`, type: 'jpeg', quality: 86 }); }
  await br.close();
})();
