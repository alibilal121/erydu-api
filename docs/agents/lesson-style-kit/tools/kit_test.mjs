// Generic Chrome test for the new-kit lessons.  node kit_test.mjs <lesson.json> <outDir> [width=390] [checks.json]
import chromium from '@sparticuz/chromium';
import puppeteer from 'puppeteer-core';
import { JSDOM } from 'jsdom';
import createDOMPurify from 'dompurify';
import fs from 'fs'; import path from 'path';
const [JSON_PATH, OUT, W0, CHECKS] = [process.argv[2], process.argv[3] || './out', process.argv[4], process.argv[5]];
const W = +(W0 || 390); fs.mkdirSync(OUT + '/shots', { recursive: true });
const j = JSON.parse(fs.readFileSync(JSON_PATH, 'utf8'));
const TAGS = ['div','section','article','header','footer','span','p','h1','h2','ul','ol','li','b','i','u','em','br','details','summary','table','thead','tbody','tr','td','th'];
const ATTR = ['class','id','data-block','role','aria-label','aria-hidden','aria-live','open','colspan','rowspan'];
const DP = createDOMPurify(new JSDOM('<!doctype html><html><body></body></html>').window);
const clean = DP.sanitize(j.layout.html, { ALLOWED_TAGS: TAGS, ALLOWED_ATTR: ATTR, ALLOWED_URI_REGEXP: /^(?:(?:https?|mailto|tel):|\/|#|data:image\/)/i, KEEP_CONTENT: true, RETURN_TRUSTED_TYPE: false });
const cnt = h => new JSDOM('<body>' + h + '</body>').window.document.body.querySelectorAll('*').length;
console.log('sanitizer: elements', cnt(j.layout.html), '->', cnt(clean), cnt(j.layout.html) === cnt(clean) ? '(nothing removed)' : '(SOMETHING REMOVED)');
const bl = Object.fromEntries(j.blocks.map(b => [b.id, b])); const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const body = clean.replace(/<div data-block="([^"]+)"><\/div>/g, (m, id) => { const b = bl[id]; if (!b) return ''; if (b.type === 'paragraph') return '<p class="my-3">' + esc(b.content[0].text) + '</p>';
  const p = b.props, t = p.text || p.title || p.question || p.prompt || ''; return `<div style="margin:1rem 0;border:2px dashed #94a3b8;border-radius:.9rem;padding:.8rem;background:#fff;font-size:.85rem"><b style="color:#6d28d9">${b.type.replace('custom.', '')}</b><br>${esc(t)}</div>`; });
const fd = process.env.FONT_DIR || 'node_modules/@ibm/plex-sans-arabic/fonts/complete/woff2/'; let ff = '';
if (fs.existsSync(fd)) for (const [w, n] of [[400, 'Regular'], [600, 'SemiBold'], [700, 'Bold']]) ff += `@font-face{font-family:"IBM Plex Sans Arabic";font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(fd + 'IBMPlexSansArabic-' + n + '.woff2').toString('base64')}) format("woff2")}`;
fs.writeFileSync(OUT + '/preview.html', `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>${ff}body{margin:0;background:#eef;font-family:"IBM Plex Sans Arabic","IBM Plex Sans",system-ui,sans-serif}${j.layout.css}</style></head><body><div class="lesson-custom-scope">${body}</div></body></html>`);
const exe = await chromium.executablePath();
const br = await puppeteer.launch({ args: [...chromium.args, '--no-sandbox'], executablePath: exe, headless: 'shell' });
const page = await br.newPage(); const errs = []; page.on('pageerror', e => errs.push(String(e))); page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
await page.setViewport({ width: W, height: 900, deviceScaleFactor: 2 }); await page.goto('file://' + path.resolve(OUT, 'preview.html'));
const sleep = ms => new Promise(r => setTimeout(r, ms)); await sleep(900);
const R = []; const chk = (n, ok, x) => R.push((ok ? 'PASS ' : 'FAIL ') + n + (x ? ' -> ' + x : ''));
const ev = (fn, ...a) => page.evaluate(fn, ...a);
chk('no horizontal overflow', await ev(() => document.documentElement.scrollWidth <= innerWidth));
for (const t of [2, 7, 12, 19, 23, 29, 31, 37, 40, 44, 47]) {
  await ev(t => document.getAnimations().forEach(a => { a.pause(); a.currentTime = t * 1000; }), t); await sleep(120);
  await (await page.$('.bc .bs')).screenshot({ path: `${OUT}/shots/mv_${String(t).padStart(2, '0')}.png` });
}
await ev(() => document.getAnimations().forEach(a => { a.pause(); a.currentTime = 22000; a.play(); })); await sleep(150);
// pause button: pick an animated element inside the stage
const probe = await ev(() => { const e = [...document.querySelectorAll('.bc .bs *')].find(x => getComputedStyle(x).animationName !== 'none'); if (!e) return null; e.setAttribute('data-probe', '1'); return true; });
const ps = () => ev(() => getComputedStyle(document.querySelector('[data-probe]')).animationPlayState);
chk('video has animated stage elements', !!probe);
const b4 = await ps(); await ev(() => document.querySelector('.bc-pause summary').click()); await sleep(300); const af = await ps();
chk('pause button pauses the video', b4 === 'running' && af === 'paused', b4 + ' -> ' + af);
chk('pause button is before the stage in the DOM', await ev(() => !!(document.querySelector('.bc-pause').compareDocumentPosition(document.querySelector('.bc .bs')) & Node.DOCUMENT_POSITION_FOLLOWING)));
await ev(() => document.querySelector('.bc-pause summary').click()); await sleep(200);
chk('video has 6 captions, 6 chips, progress bar', await ev(() => document.querySelectorAll('.bc-subs p').length === 6 && document.querySelectorAll('.bc-chips span').length === 6 && !!document.querySelector('.bc-prog i')));
// every lab row opens and shows its note; every reveal opens
const rows = await ev(() => [...document.querySelectorAll('.lab')].map((l, i) => [i, l.querySelectorAll('details.pt').length]));
for (const [i, n] of rows) for (let k = 0; k < n; k++) {
  const ok = await ev((i, k) => { const d = document.querySelectorAll('.lab')[i].querySelectorAll('details.pt')[k]; const was = d.open; d.querySelector('summary').click(); return [was, d.open, getComputedStyle(d.querySelector('.note')).display]; }, i, k);
  await sleep(120); chk(`lab ${i} row ${k + 1} toggles and shows its note`, ok[0] !== ok[1] && (ok[1] ? ok[2] !== 'none' : true), JSON.stringify(ok));
  await ev((i, k) => { const d = document.querySelectorAll('.lab')[i].querySelectorAll('details.pt')[k]; if (d.open !== !!d.hasAttribute('open')) {} }, i, k);
}
await ev(() => document.querySelectorAll('.lab details.pt').forEach(d => { if (d.open) d.querySelector('summary').click(); })); await sleep(300);
const labs = await page.$$('.lab'); for (let i = 0; i < labs.length; i++) await labs[i].screenshot({ path: `${OUT}/shots/lab${i}_closed.png` });
// subject-specific checks (data)
if (CHECKS) {
  const checks = JSON.parse(fs.readFileSync(CHECKS, 'utf8'));
  for (const c of checks) {
    await ev(() => document.querySelectorAll('details').forEach(d => { if (d.open && !d.classList.contains('bc-pause')) d.querySelector('summary').click(); })); await sleep(200);
    for (const s of (c.click || [])) { await ev(s => document.querySelector(s).click(), s); await sleep(c.wait || 800); }
    for (const [sel, prop, rx] of c.expect) { const v = await ev((s, p) => { const e = document.querySelector(s); return e ? getComputedStyle(e)[p] : 'NOEL'; }, sel, prop); chk(c.name + ' | ' + sel + ' ' + prop, new RegExp(rx).test(v), v.slice(0, 60)); }
    if (c.shot) { const h = await page.$(c.shot[0]); await h.screenshot({ path: `${OUT}/shots/${c.shot[1]}.png` }); }
  }
}
for (const sel of ['.ph-det', '.bc-pause']) { }
console.log(R.join('\n')); console.log('console errors:', errs.length ? errs : 'none'); await br.close();
