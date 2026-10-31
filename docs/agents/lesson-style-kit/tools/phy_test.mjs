import chromium from '@sparticuz/chromium';
import puppeteer from 'puppeteer-core';
import { JSDOM } from 'jsdom';
import createDOMPurify from 'dompurify';
import fs from 'fs';
const W = +(process.argv[2] || 390), lang = process.argv[3] || 'ar'; const JSON_PATH = process.argv[4]; const OUT = process.argv[5] || './out'; fs.mkdirSync(OUT + '/shots', { recursive: true });
const j = JSON.parse(fs.readFileSync(JSON_PATH, 'utf8')); const L = j.i18n[lang];
const TAGS = ['div','section','article','header','footer','span','p','h1','h2','h3','ul','ol','li','b','i','u','small','strong','em','br','details','summary','input','label','button','figure','figcaption','table','thead','tbody','tr','td','th','dl','dt','dd'];
const ATTR = ['class','id','dir','lang','title','alt','href','src','data-block','width','height','type','name','value','checked','for','open','aria-label','aria-hidden','role'];
const DP = createDOMPurify(new JSDOM('<!doctype html><html><body></body></html>').window);
const clean = DP.sanitize(L.layout.html, { ALLOWED_TAGS: TAGS, ALLOWED_ATTR: ATTR, ALLOWED_URI_REGEXP: /^(?:(?:https?|mailto|tel):|\/|#|data:image\/)/i, KEEP_CONTENT: true, RETURN_TRUSTED_TYPE: false });
const cnt = h => new JSDOM('<body>' + h + '</body>').window.document.body.querySelectorAll('*').length;
console.log('sanitizer elements', cnt(L.layout.html), '->', cnt(clean));
const bl = Object.fromEntries(L.blocks.map(b => [b.id, b]));
const body = clean.replace(/<div data-block="([^"]+)"><\/div>/g, (m, id) => { const b = bl[id]; if (!b) return ''; const t = b.type === 'paragraph' ? b.content[0].text : (b.props && (b.props.text || b.props.title || b.props.question || b.props.prompt)) || b.type; return '<p>' + String(t).replace(/</g, '&lt;') + '</p>'; });
const fd = process.env.FONT_DIR || 'node_modules/@ibm/plex-sans-arabic/fonts/complete/woff2/'; let ff = '';
for (const [w, n] of [[400, 'Regular'], [600, 'SemiBold'], [700, 'Bold']]) ff += `@font-face{font-family:"IBM Plex Sans Arabic";font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(fd + 'IBMPlexSansArabic-' + n + '.woff2').toString('base64')}) format("woff2")}`;
fs.writeFileSync(OUT + '/preview_' + lang + '.html', `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>${ff}body{margin:0;background:#F4F7FF;font-family:"IBM Plex Sans Arabic",system-ui,sans-serif}${L.layout.css}</style></head><body><div class="lesson-custom-scope">${body}</div></body></html>`);
const exe = await chromium.executablePath();
const br = await puppeteer.launch({ args: [...chromium.args, '--no-sandbox'], executablePath: exe, headless: 'shell' });
const page = await br.newPage(); const errs = []; page.on('pageerror', e => errs.push(String(e))); page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
await page.setViewport({ width: W, height: 900, deviceScaleFactor: 2 }); await page.goto('file://' + process.cwd() + '/' + OUT + '/preview_' + lang + '.html');
const sleep = ms => new Promise(r => setTimeout(r, ms)); await sleep(800);
const R = []; const chk = (n, ok, x) => R.push((ok ? 'PASS ' : 'FAIL ') + n + (x ? ' -> ' + x : ''));
const ev = (fn, ...a) => page.evaluate(fn, ...a); const tap = async s => { await ev(s => document.querySelector(s).click(), s); await sleep(850); };
const cs = (s, p) => ev((s, p) => { const e = document.querySelector(s); return e ? getComputedStyle(e)[p] : 'NOEL'; }, s, p);

const shot = async (sel, n) => (await page.$(sel)).screenshot({ path: OUT + '/shots/' + n + '.png' });
// pause (button comes BEFORE the stage)
await ev(() => document.getAnimations().forEach(a => { a.pause(); a.currentTime = 22000; a.play(); })); await sleep(150);
const b4 = await cs('.ph-cine .s-pl.a', 'animationPlayState'); await tap('.ph-pausebtn summary'); const af = await cs('.ph-cine .s-pl.a', 'animationPlayState');
chk('pause button', b4 === 'running' && af === 'paused', b4 + '->' + af); await tap('.ph-pausebtn summary'); chk('resume', (await cs('.ph-cine .s-pl.a', 'animationPlayState')) === 'running');
chk('pause is before the stage in DOM', await ev(() => { const p = document.querySelector('.ph-pausebtn'), s = document.querySelector('.ph-cine-screen'); return !!(p.compareDocumentPosition(s) & Node.DOCUMENT_POSITION_FOLLOWING); }));
// parts lab
chk('parts: o1 open by default -> plate a ring', (await cs('.s-parts .s-hl.a', 'opacity')) === '1');
await tap('.lp .o3 summary'); chk('parts: insulator zone', (await cs('.s-parts .s-gap', 'opacity')) === '1');
await tap('.lp .o4 summary'); chk('parts: area labels', (await cs('.s-parts .s-A1', 'opacity')) === '1');
await tap('.lp .o5 summary'); chk('parts: d pulses', (await cs('.s-parts .s-d', 'animationName')) === 'pt-pulse');
await tap('.lp .o1 summary'); chk('parts: close o1 -> ring off', (await cs('.s-parts .s-hl.a', 'opacity')) === '0');
await shot('.lp', 'lp_' + lang);
// battery
const charged = () => ev(() => [...document.querySelectorAll('.s-lab .s-ch.a i .c')].map(e => +getComputedStyle(e).opacity > .5 ? 1 : 0).reduce((a, b) => a + b, 0));
const fld = () => ev(() => { const f = document.querySelector('.s-lab .s-f'); return +getComputedStyle(f).opacity === 0 ? 0 : [...f.children].filter(e => +getComputedStyle(e).opacity > .5).length; });
const lever = () => cs('.s-lab .s-lev', 'transform');
chk('battery base: open switch, 0 charges', (await charged()) === 0 && (await lever()) !== 'none' && (await fld()) === 0, 'charges=' + await charged());
await tap('.lb .o3 summary'); chk('battery: size without closed switch does nothing', (await charged()) === 0);
await tap('.lb .sw summary'); await sleep(400); chk('battery: closed switch -> level 3 (o3 open) = 9 charges', (await charged()) === 9 && (await lever()) === 'none', 'charges=' + await charged() + ' field=' + await fld());
await tap('.lb .o3 summary'); await sleep(400); chk('battery: close o3 -> default level 1 = 3 charges', (await charged()) === 3 && (await fld()) === 3, 'charges=' + await charged() + ' field=' + await fld());
await tap('.lb .o2 summary'); await sleep(400); chk('battery: o2 -> 6 charges', (await charged()) === 6 && (await fld()) === 7, 'charges=' + await charged() + ' field=' + await fld());
await shot('.lb', 'lb_' + lang);
await tap('.lb .sw summary'); await sleep(400); chk('battery: reopen switch -> 0 charges', (await charged()) === 0);
// distance
const g = () => ev(() => document.querySelector('.s-dist .df').getBoundingClientRect().height / parseFloat(getComputedStyle(document.querySelector('.s-dist')).fontSize));
chk('distance base d1 = 1.8em', Math.abs((await g()) - 1.8) < .3 && (await cs('.s-dl1', 'opacity')) === '1');
await tap('.ld .o2 summary'); chk('distance o2 = 3.6em, label 2 only', Math.abs((await g()) - 3.6) < .3 && (await cs('.s-dl2', 'opacity')) === '1' && (await cs('.s-dl1', 'opacity')) === '0', (await g()).toFixed(2));
await tap('.ld .o4 summary'); chk('distance o4 = 18em (later row wins), label 4 only', Math.abs((await g()) - 18) < .5 && (await cs('.s-dl4', 'opacity')) === '1' && (await cs('.s-dl2', 'opacity')) === '0', (await g()).toFixed(2));
await shot('.ld', 'ld_' + lang);
chk('no horizontal overflow', await ev(() => document.documentElement.scrollWidth <= innerWidth));
console.log(R.join('\n')); console.log('errors:', errs.length ? errs : 'none'); await br.close();
