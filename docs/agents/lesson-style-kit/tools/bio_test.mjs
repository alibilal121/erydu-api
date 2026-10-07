import chromium from '@sparticuz/chromium';
import puppeteer from 'puppeteer-core';
import { JSDOM } from 'jsdom';
import createDOMPurify from 'dompurify';
import fs from 'fs'; import * as fs0 from 'fs';
const W = +(process.argv[2] || 390); const JSON_PATH = process.argv[3]; const OUT = process.argv[4] || './out'; fs0.mkdirSync(OUT + '/shots', { recursive: true });
const j = JSON.parse(fs.readFileSync(JSON_PATH, 'utf8'));
const SAFE_TAGS = ['div','section','article','header','footer','span','p','h1','h2','h3','ul','ol','li','b','i','u','small','strong','em','br','details','summary','input','label','button','figure','figcaption','table','thead','tbody','tr','td','th','dl','dt','dd'];
const SAFE_ATTR = ['class','id','dir','lang','title','alt','href','src','data-block','width','height','type','name','value','checked','for','open','aria-label','aria-hidden','role'];
const SAFE_URI = /^(?:(?:https?|mailto|tel):|\/|#|data:image\/)/i;
const DP = createDOMPurify(new JSDOM('<!doctype html><html><body></body></html>').window);
const raw = j.layout.html;
const clean = DP.sanitize(raw, { ALLOWED_TAGS: SAFE_TAGS, ALLOWED_ATTR: SAFE_ATTR, ALLOWED_URI_REGEXP: SAFE_URI, KEEP_CONTENT: true, RETURN_TRUSTED_TYPE: false });
const cnt = h => new JSDOM('<body>' + h + '</body>').window.document.body.querySelectorAll('*').length;
console.log('sanitizer: elements', cnt(raw), '->', cnt(clean), cnt(raw) === cnt(clean) ? '(nothing removed)' : '(SOMETHING REMOVED)');
const blocks = Object.fromEntries(j.blocks.map(b => [b.id, b]));
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const body = clean.replace(/<div data-block="([^"]+)"><\/div>/g, (m, id) => {
  const b = blocks[id]; if (!b) return '';
  if (b.type === 'paragraph') return '<p class="my-3">' + esc(b.content[0].text) + '</p>';
  if (b.type === 'custom.callout') { const c = { info: ['#e0f2fe', '#bae6fd', '#0c4a6e'], tip: ['#ecfdf5', '#a7f3d0', '#064e3b'], warning: ['#fffbeb', '#fde68a', '#78350f'] }[b.props.kind]; return `<div style="margin:1rem 0;border-radius:.75rem;border:1px solid ${c[1]};background:${c[0]};color:${c[2]};padding:1rem;font-size:.9rem;line-height:1.9">${esc(b.props.text)}</div>`; }
  const p = b.props, t = p.title || p.question || p.prompt || '';
  return `<div style="margin:1rem 0;border:2px dashed #94a3b8;border-radius:.9rem;padding:.8rem;background:#fff;font-size:.85rem"><b style="color:#6d28d9">&#127918; ${b.type.replace('custom.', '')}</b><br>${esc(t)}</div>`;
});
const fd = process.env.FONT_DIR || 'node_modules/@ibm/plex-sans-arabic/fonts/complete/woff2/';
let ff = ''; for (const [w, n] of [[400, 'Regular'], [600, 'SemiBold'], [700, 'Bold']]) ff += `@font-face{font-family:"IBM Plex Sans Arabic";font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(fd + 'IBMPlexSansArabic-' + n + '.woff2').toString('base64')}) format("woff2")}`;
const page_html = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>الجسيمات الحالّة</title><style>${ff}body{margin:0;background:#F2FAF6;font-family:"IBM Plex Sans Arabic",system-ui,sans-serif}${j.layout.css}</style></head><body><div class="lesson-custom-scope">${body}</div></body></html>`;
fs.writeFileSync(OUT + '/preview.html', page_html);
const exe = await chromium.executablePath();
const browser = await puppeteer.launch({ args: [...chromium.args, '--no-sandbox'], executablePath: exe, headless: 'shell' });
const page = await browser.newPage(); const errs = [];
page.on('pageerror', e => errs.push(String(e))); page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
await page.setViewport({ width: W, height: 900, deviceScaleFactor: 2 });
await page.goto('file://' + process.cwd() + '/' + OUT + '/preview.html'); await new Promise(r => setTimeout(r, 900));

console.log('scrollWidth', await page.evaluate(() => document.documentElement.scrollWidth), 'innerWidth', W);
for (const t of [2, 7, 12, 19, 23, 29, 31, 37, 40, 44, 47]) {
  await page.evaluate(t => document.getAnimations().forEach(a => { a.pause(); a.currentTime = t * 1000; }), t);
  await new Promise(r => setTimeout(r, 120));
  await (await page.$('.bs')).screenshot({ path: `${OUT}/shots/mv_${String(t).padStart(2, '0')}.png` });
}
console.log('errors:', errs.length ? errs : 'none');
await browser.close();
