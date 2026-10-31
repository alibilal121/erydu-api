@S .ph-lesson{--ink:@@INK@@;--muted:@@MUTED@@;--paper:@@PAPER@@;--card:#FFFFFF;--line:@@LINE@@;--teal:@@A@@;--teald:@@AD@@;--mint:@@A2@@;--amber:@@B@@;--amberd:@@BD@@;--violet:#6D58C9;max-width:44rem;margin:0 auto;padding:0 1rem 3rem;font-family:@@FONT@@;font-size:@@SIZE@@;color:var(--ink);line-height:@@LH@@;letter-spacing:0;background:var(--paper);direction:@@DIR@@;text-align:@@ALIGN@@}
@S .ph-lesson *{letter-spacing:0}
@S .ph-hero{position:relative;overflow:hidden;text-align:center;color:#fff;padding:2.2rem 1.2rem 1.7rem;border-radius:1.7rem;margin:1rem 0 1.4rem;background:radial-gradient(circle at 12% 10%,rgba(251,191,36,.38),transparent 38%),radial-gradient(circle at 92% 92%,rgba(45,212,191,.4),transparent 42%),linear-gradient(140deg,@@DK@@ 0%,@@A@@ 58%,@@A3@@ 100%);box-shadow:0 18px 40px -18px rgba(10,51,47,.7)}
@S .ph-badge{display:inline-block;font-size:.82rem;padding:.25rem 1rem;border-radius:999px;margin-bottom:.7rem;background:rgba(255,255,255,.16);border:1px solid rgba(255,255,255,.35)}
@S .ph-title{font-size:2.35rem;font-weight:800;line-height:1.5;margin:0 0 .2rem}
@S .ph-sub{font-size:1rem;opacity:.95;max-width:30rem;margin:0 auto .6rem;line-height:1.9}
@S .ph-meta{display:flex;gap:1.1rem;justify-content:center;font-size:.86rem;flex-wrap:wrap;margin-top:.4rem}
@keyframes ph-pop{from{opacity:0;transform:translateY(.4rem)}to{opacity:1;transform:none}}
@keyframes ph-blink{0%,100%{opacity:1}50%{opacity:.25}}
@keyframes ph-pulse{0%,100%{transform:scale(1);opacity:.55}50%{transform:scale(1.35);opacity:0}}
@S .ph-objectives{background:var(--card);border:1px solid var(--line);border-radius:1.1rem;padding:1.1rem 1.3rem;margin:1.2rem 0}
@S .ph-eyebrow{font-size:.9rem;color:var(--muted);margin:0 0 .5rem;font-weight:700}
@S .ph-obj{list-style:none;padding:0;margin:0;font-size:1rem}
@S .ph-obj li{position:relative;padding:.1rem 1.7rem .1rem 0}
@S .ph-obj li::before{content:"";position:absolute;right:0;top:.75rem;width:.7rem;height:.7rem;border-radius:50%;background:radial-gradient(circle at 35% 30%,@@B3@@,@@B@@)}
@S .ph-slot{margin:1rem 0}
@S .ph-slot p{margin:0 0 .7rem;font-size:1.04rem;line-height:2.05;color:var(--ink);white-space:pre-wrap}
@S .ph-sec{margin:2.4rem 0 .8rem}
@S .ph-sec-head{display:flex;align-items:center;gap:.75rem;margin-bottom:.45rem}
@S .ph-num{flex:none;width:2.5rem;height:2.5rem;border-radius:.85rem;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:800;font-size:.95rem;background:linear-gradient(135deg,@@B@@,@@A@@)}
@S .ph-h2{font-size:1.4rem;font-weight:800;margin:0;line-height:1.6}
@S .ph-tags{display:flex;gap:.4rem;flex-wrap:wrap;margin:0 0 .6rem}
@S .ph-tag{font-size:.78rem;font-weight:700;padding:.1rem .75rem;border-radius:999px}
@S .ph-tag.book{background:rgba(15,118,110,.12);color:var(--teald)}
@S .ph-tag.extra{background:rgba(245,158,11,.18);color:var(--amberd)}
@S .bc{display:grid;grid-template-columns:minmax(0,1fr);direction:ltr;position:relative;background:@@S3@@;border-radius:1.5rem;padding:.7rem .7rem .9rem;margin:1.2rem 0 2rem;box-shadow:0 18px 40px -20px rgba(6,32,31,.9);color:#fff}
@S .bc>*{grid-column:1}
@S .bc-top{grid-row:1;direction:rtl;display:flex;align-items:center;gap:.5rem;font-size:.9rem;padding:.2rem .4rem .6rem;color:@@SOFT@@}
@S .bc-top b{color:#fff}
@S .bc-rec{width:.55rem;height:.55rem;border-radius:50%;background:#ff6b6b;animation:ph-blink 1.4s infinite}
@S .bc-dur{margin-inline-start:auto;font-size:.8rem;opacity:.85}
@S .bs{grid-row:2;justify-self:center;position:relative;width:60em;height:34em;margin:0 auto;font-size:min(calc((100vw - 4.2rem)/60),.66rem);color:#fff;direction:ltr;border-radius:1.2em;overflow:hidden;background:radial-gradient(circle at 50% 45%,@@S1@@ 0,@@S2@@ 55%,@@S3@@ 100%);line-height:1.3;box-shadow:inset 0 0 6em rgba(0,0,0,.65)}
@S .bs::before{content:"";position:absolute;inset:0;background:radial-gradient(circle at 20% 20%,rgba(255,255,255,.05),transparent 30%),radial-gradient(circle at 80% 78%,rgba(255,255,255,.04),transparent 26%)}
@S .bs>*{position:absolute}
@S .bs b{font-weight:700;direction:rtl}
@S .tg{background:rgba(5,24,26,.82);border:.15em solid rgba(255,255,255,.45);border-radius:1em;padding:.35em 1em;white-space:nowrap}
@S .tg b{font-size:1.9em;color:@@TAG@@;line-height:1.4}
@S .ln{width:.2em;background:rgba(255,255,255,.55)}
@S .bc-subs{grid-row:3;display:grid;min-height:5.4rem;padding:.8rem .8rem .2rem;text-align:center;direction:rtl}
@S .bc-subs p{grid-area:1/1;margin:0;font-size:1.05rem;line-height:1.95;color:#fff;opacity:0}
@S .bc-bar{grid-row:4;display:flex;align-items:center;gap:.7rem;padding:.5rem .4rem 0 .4rem;direction:ltr}
@S .bc-pause{grid-row:4;align-self:end;justify-self:start;margin:0 0 -.15rem .4rem;z-index:3}
@S .bc-pause summary{list-style:none;display:flex;align-items:center;justify-content:center;width:2.7rem;height:2.7rem;border-radius:50%;background:linear-gradient(135deg,@@B2@@,@@BD@@);cursor:pointer;box-shadow:0 6px 16px -6px rgba(232,135,15,.9)}
@S .bc-pause summary::-webkit-details-marker{display:none}
@S .bc-pause summary::before{content:"";display:block;width:.3rem;height:.95rem;border-radius:.12rem;background:@@ONB@@;box-shadow:.55rem 0 0 @@ONB@@;transform:translateX(-.27rem)}
@S .bc-pause[open] summary::before{width:0;height:0;border-style:solid;border-width:.55rem 0 .55rem .95rem;border-color:transparent transparent transparent @@ONB@@;background:none;box-shadow:none;border-radius:0;transform:translateX(.12rem)}
@S .bc-pause summary:focus-visible{outline:3px solid #fff;outline-offset:2px}
@S .bc-prog{flex:1;height:.4rem;border-radius:999px;background:rgba(255,255,255,.2);overflow:hidden;margin-left:3.6rem;direction:rtl}
@S .bc-prog i{display:block;height:100%;transform-origin:100% 50%;background:linear-gradient(270deg,@@B2@@,@@A2@@)}
@S .bc-chips{grid-row:5;display:flex;gap:.3rem;padding:.65rem .2rem 0;flex-wrap:wrap;justify-content:center;direction:rtl}
@S .bc-chips span{font-size:.8rem;padding:.15rem .7rem;border-radius:999px;background:rgba(255,255,255,.14);color:rgba(255,255,255,.78)}
@S .bc-script{grid-row:6;display:none;margin:.6rem 0 0;padding-right:1.3rem;font-size:.95rem;color:@@SOFT@@;direction:rtl}
@S .lab{display:flex;flex-direction:column;gap:.55rem;background:var(--card);border:1px solid var(--line);border-radius:1.3rem;padding:.9rem;margin:1.2rem 0;box-shadow:0 10px 24px -18px rgba(10,51,47,.5)}
@S .lab-head{order:-2;display:flex;align-items:center;gap:.55rem;font-weight:800;font-size:1.05rem;margin:0}
@S .lab-head i{flex:none;width:1.1rem;height:1.1rem;border-radius:50%;background:radial-gradient(circle at 35% 30%,@@B3@@,@@B@@ 60%,@@BD@@)}
@S .lab-hint{order:5;font-size:.85rem;color:var(--muted);margin:.2rem 0 0;line-height:1.8}
@S .lab-q{font-weight:700;margin:.1rem 0 .1rem;font-size:1.02rem;line-height:1.9}
@S .pt{margin:0}
@S .pt summary{list-style:none;cursor:pointer;display:flex;align-items:center;gap:.6rem;min-height:2.9rem;padding:.35rem 1rem;border:1.5px solid var(--line);border-radius:.95rem;font-weight:700;font-size:1rem;background:var(--card);transition:border-color .2s,transform .2s}
@S .pt summary::-webkit-details-marker{display:none}
@S .pt summary:hover{border-color:var(--teal);transform:translateY(-1px)}
@S .pt summary::after{content:"";margin-right:auto;width:.55rem;height:.55rem;border:solid var(--teal);border-width:0 0 2.5px 2.5px;transform:rotate(-45deg);transition:transform .25s}
@S .pt summary:focus-visible{outline:3px solid @@B2@@;outline-offset:2px}
@S .pt[open] summary{background:linear-gradient(135deg,@@A@@,@@AD@@);color:#fff;border-color:transparent}
@S .pt[open] summary::after{border-color:#fff;transform:rotate(135deg)}
@S .pt .note{padding:.7rem 1rem .5rem;font-size:1rem;line-height:2;animation:ph-pop .3s ease}
@S .fig{order:-1;position:relative;width:100%;padding-bottom:70%;border-radius:1rem;background:@@S3@@ none;overflow:hidden}
@S .mini{position:relative;width:40em;height:16em;font-size:min(calc((100vw - 6rem)/40),.82rem);margin:.5rem auto .3rem;background:radial-gradient(circle at 50% 45%,@@S1@@,@@S3@@);border-radius:1em;overflow:hidden;direction:ltr}
@S .mini>*{position:absolute}
@S .mini b{font-weight:700;direction:rtl;font-size:1.5em;color:@@TAG@@}
@S .ph-det{background:var(--card);border:1px solid var(--line);border-radius:1.1rem;margin:.6rem 0;overflow:hidden}
@S .ph-det summary{cursor:pointer;padding:.7rem 1rem;font-weight:700;font-size:1rem;list-style:none;min-height:2.9rem;display:flex;align-items:center}
@S .ph-det summary::-webkit-details-marker{display:none}
@S .ph-det[open] summary{background:rgba(15,118,110,.1)}
@S .ph-det .bd{padding:.4rem 1rem .8rem;font-size:1rem}
@S .ph-det.ok[open] summary{background:rgba(22,163,74,.15)}
@S .ph-det.no[open] summary{background:rgba(220,38,38,.1)}
@S .ph-practice{text-align:center;margin:3rem 0 1.2rem;padding:1.5rem 1rem;border-radius:1.3rem;color:#fff;background:linear-gradient(120deg,@@DK@@,@@A@@ 60%,@@BD@@)}
@S .ph-practice b{display:block;font-size:1.35rem;font-weight:800;margin:0 0 .15rem}
@S .ph-practice span{font-size:.95rem;opacity:.95}
@S .ph-closing{text-align:center;margin-top:2.4rem;padding:1.9rem 1.2rem;border-radius:1.3rem;color:#fff;background:linear-gradient(120deg,@@DK@@,@@A@@ 55%,@@BD@@)}
@S .ph-closing b{display:block;font-size:1.2rem;font-weight:800;margin-bottom:.25rem}
@S .ph-closing span{font-size:.92rem;opacity:.95}
@media (max-width:640px){@S .ph-title{font-size:1.9rem}@S .ph-meta{gap:.7rem}}
@media (prefers-reduced-motion:reduce){
  @S .ph-lesson *,@S .ph-lesson *::before,@S .ph-lesson *::after{animation:none!important;transition:none!important}
  @S .bc-subs{display:none}
  @S .bc-script{display:block}
}