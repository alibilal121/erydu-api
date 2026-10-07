import chromium from '@sparticuz/chromium';
import puppeteer from 'puppeteer-core';
import fs from 'fs';
const W = +(process.argv[2] || 390); const OUT = process.argv[3] || './out';
const exe = await chromium.executablePath();
const browser = await puppeteer.launch({ args: [...chromium.args, '--no-sandbox'], executablePath: exe, headless: 'shell' });
const page = await browser.newPage(); const errs = [];
page.on('pageerror', e => errs.push(String(e))); page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
await page.setViewport({ width: W, height: 900, deviceScaleFactor: 2 });
await page.goto('file://' + process.cwd() + '/' + OUT + '/preview.html'); await new Promise(r => setTimeout(r, 800));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const R = []; const chk = (n, ok, x) => R.push((ok ? 'PASS ' : 'FAIL ') + n + (x ? ' -> ' + x : ''));
const ev = (fn, ...a) => page.evaluate(fn, ...a);
const tap = async (sel) => { await ev(s => document.querySelector(s).click(), sel); await sleep(800); };
const cs = (sel, p) => ev((s, p) => { const e = document.querySelector(s); return e ? getComputedStyle(e)[p] : 'NOEL'; }, sel, p);
const labs = await page.$$('.lab');
const shot = async (i, name) => labs[i].screenshot({ path: OUT + '/shots/' + name + '.png' });
// pause
await ev(() => document.getAnimations().forEach(a => { a.pause(); a.currentTime = 14000; a.play(); })); await sleep(150);
const b4 = await cs('.bc .b-cell', 'animationPlayState'); await tap('.bc-pause summary'); const af = await cs('.bc .b-cell', 'animationPlayState');
chk('pause button', b4 === 'running' && af === 'paused', b4 + ' -> ' + af);
await (await page.$('.bc-bar')).screenshot({ path: OUT + '/shots/bar.png' });
await tap('.bc-pause summary'); chk('resume', (await cs('.bc .b-cell', 'animationPlayState')) === 'running');
// lab 1
chk('lab1 default p1-1 highlight on', (await cs('.fig .h1', 'opacity')) === '1');
await tap('.p1-3 summary'); chk('lab1 open vesicle -> h3 lit', (await cs('.fig .h3', 'opacity')) === '1');
await tap('.p1-2 summary'); chk('lab1 open golgi -> h2 lit (multi-open ok)', (await cs('.fig .h2', 'opacity')) === '1' && (await cs('.fig .h3', 'opacity')) === '1');
await tap('.p1-5 summary'); await tap('.p1-4 summary');
await shot(0, 'lab1_all');
await tap('.p1-1 summary'); chk('lab1 close -> h1 off', (await cs('.fig .h1', 'opacity')) === '0');
// lab 2 minis
const names = ['.ma-i1', '.mb-tail', '.mc-c0', '.md-dot'];
const ds = await page.$$('.lab:nth-of-type(n) .pt'); // fallback
for (let k = 0; k < 4; k++) {
  await ev(k => { const l = [...document.querySelectorAll('.lab')].find(x => x.querySelector('.ma-ly')); l.querySelectorAll('.pt')[k].querySelector('summary').click(); }, k); await sleep(900);
  const an = await cs(names[k], 'animationName');
  chk('lab2 function ' + 'أبجد'[k] + ' mini animates', an && an !== 'none', an);
  if (k === 1) await sleep(2200);
  const lab2 = (await page.$$('.lab'))[1]; await lab2.screenshot({ path: `${OUT}/shots/lab2_${k}.png` });
  await ev(k => { const l = [...document.querySelectorAll('.lab')].find(x => x.querySelector('.ma-ly')); l.querySelectorAll('.pt')[k].querySelector('summary').click(); }, k); await sleep(200);
}
// lab 3 stages
const tr = () => cs('.f-tail', 'transform'); const lg = () => cs('.f-legs', 'opacity');
chk('stage 1: full tail, no legs', (await tr()) === 'none' || /matrix\(1,/.test(await tr()), await tr() + ' legs=' + await lg());
await tap('.s2 summary'); chk('stage 2: tail shrinks, legs show', /matrix\(0\.45/.test(await tr()) && (await lg()) === '1', await tr());
await tap('.s3 summary'); chk('stage 3: tail gone, cell dim', /matrix\(0(\.0\d*)?,/.test(await tr()) && Math.abs(+(await cs('.f-cell', 'opacity')) - 0.3) < 0.05, await tr());
const stageLab = await ev(() => [...document.querySelectorAll('.lab')].findIndex(x => x.querySelector('.fig3')));
await (await page.$$('.lab'))[stageLab].screenshot({ path: OUT + '/shots/lab3.png' });
// predict
await tap('.ph-det.ok summary'); chk('predict: correct reveals feedback', await ev(() => document.querySelector('.ph-det.ok').open));
await (await page.$('.ph-det.ok')).screenshot({ path: OUT + '/shots/predict.png' });
chk('no horizontal overflow', await ev(() => document.documentElement.scrollWidth <= innerWidth));
// text: no latin letters in visible lesson text
const latin = await ev(() => { const t = document.body.innerText; return (t.match(/[A-Za-z]/g) || []).length; });
chk('no Latin letters in visible text', latin === 0, 'count=' + latin);
await (await page.$('.ph-hero')).screenshot({ path: OUT + '/shots/hero.png' });
console.log(R.join('\n')); console.log('errors:', errs.length ? errs : 'none');
await browser.close();
