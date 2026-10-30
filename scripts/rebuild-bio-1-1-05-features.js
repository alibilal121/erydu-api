require('dotenv').config();
const db = require('../config/database');

const NEW_FEATURES_HTML = `      <div class="features">

        <!-- ═══ FEATURE 1 — نواة بدون غشاء نووي ═══ -->
        <div class="feature f-feature-1">
          <div class="f-side f-side-left">
            <div class="f-badge">
              <div class="fb-num">١</div>
              <div class="fb-label">الخاصية</div>
            </div>
          </div>
          <div class="f-body">
            <div class="f-visual">
              <div class="fv-cell-membrane"></div>
              <div class="fv-nucleoid-zone">
                <div class="fv-nz-label">المنطقة النووية</div>
                <div class="fv-tangle t1"></div>
                <div class="fv-tangle t2"></div>
                <div class="fv-tangle t3"></div>
                <div class="fv-tangle t4"></div>
                <div class="fv-tangle t5"></div>
                <div class="fv-ribo-dot rd1"></div>
                <div class="fv-ribo-dot rd2"></div>
                <div class="fv-ribo-dot rd3"></div>
                <div class="fv-ribo-dot rd4"></div>
              </div>
              <div class="fv-no-membrane">
                <div class="fnm-ring"></div>
                <div class="fnm-cross">✕</div>
                <div class="fnm-label">لا يوجد غشاء نووي</div>
              </div>
            </div>
            <div class="f-content">
              <h3 class="f-title">النواة بدون غشاء نووي</h3>
              <div class="f-book" data-block="book2"></div>
              <div class="f-extra">
                <div class="f-extra-chip"><span class="chip-mark">✓</span>DNA في السايتوبلازم</div>
                <div class="f-extra-chip"><span class="chip-mark">✕</span>بدون غلاف نووي</div>
                <div class="f-extra-chip"><span class="chip-mark">✕</span>بدون نوية</div>
              </div>
            </div>
          </div>
        </div>

        <!-- ═══ FEATURE 2 — عضيات غشائية ═══ -->
        <div class="feature f-feature-2">
          <div class="f-side f-side-left">
            <div class="f-badge">
              <div class="fb-num">٢</div>
              <div class="fb-label">الخاصية</div>
            </div>
          </div>
          <div class="f-body">
            <div class="f-visual">
              <div class="fv-organelle-grid">
                <div class="fv-org-cell">
                  <div class="fv-org-visual mito-visual">
                    <div class="mito-shape"></div>
                    <div class="mito-cristae c1"></div>
                    <div class="mito-cristae c2"></div>
                  </div>
                  <div class="fv-org-name">مايتوكوندريا</div>
                  <div class="fv-org-mark">✕</div>
                </div>
                <div class="fv-org-cell">
                  <div class="fv-org-visual golgi-visual">
                    <div class="golgi-stack gs1"></div>
                    <div class="golgi-stack gs2"></div>
                    <div class="golgi-stack gs3"></div>
                  </div>
                  <div class="fv-org-name">أجسام كولجي</div>
                  <div class="fv-org-mark">✕</div>
                </div>
                <div class="fv-org-cell">
                  <div class="fv-org-visual er-visual">
                    <div class="er-tube et1"></div>
                    <div class="er-tube et2"></div>
                    <div class="er-tube et3"></div>
                  </div>
                  <div class="fv-org-name">الشبكة البلازمية</div>
                  <div class="fv-org-mark">✕</div>
                </div>
                <div class="fv-org-cell positive">
                  <div class="fv-org-visual ribo-visual">
                    <div class="ribo-ball rb1"></div>
                    <div class="ribo-ball rb2"></div>
                    <div class="ribo-ball rb3"></div>
                    <div class="ribo-ball rb4"></div>
                    <div class="ribo-ball rb5"></div>
                  </div>
                  <div class="fv-org-name">رايبوسومات</div>
                  <div class="fv-org-mark ok">✓</div>
                </div>
              </div>
              <div class="fv-protein-arrow">
                <div class="pa-line"></div>
                <div class="pa-text">تبني البروتينات</div>
              </div>
            </div>
            <div class="f-content">
              <h3 class="f-title">لا عضيات غشائية، لكن فيها رايبوسومات</h3>
              <div class="f-book" data-block="book3"></div>
              <div class="f-extra">
                <div class="f-extra-chip no"><span class="chip-mark">✕</span>مايتوكوندريا</div>
                <div class="f-extra-chip no"><span class="chip-mark">✕</span>أجسام كولجي</div>
                <div class="f-extra-chip no"><span class="chip-mark">✕</span>شبكة بلازمية</div>
                <div class="f-extra-chip yes"><span class="chip-mark">✓</span>رايبوسومات</div>
              </div>
            </div>
          </div>
        </div>

        <!-- ═══ FEATURE 3 — الأمثلة ═══ -->
        <div class="feature f-feature-3">
          <div class="f-side f-side-left">
            <div class="f-badge">
              <div class="fb-num">٣</div>
              <div class="fb-label">الخاصية</div>
            </div>
          </div>
          <div class="f-body">
            <div class="f-visual">
              <div class="fv-examples-rich">
                <div class="fv-example-card">
                  <div class="fv-example-visual bacteria-full">
                    <div class="bf-cell-body"></div>
                    <div class="bf-nucleoid"></div>
                    <div class="bf-ribo br1"></div>
                    <div class="bf-ribo br2"></div>
                    <div class="bf-ribo br3"></div>
                    <div class="bf-pili bp1"></div>
                    <div class="bf-pili bp2"></div>
                    <div class="bf-pili bp3"></div>
                    <div class="bf-flag"></div>
                  </div>
                  <div class="fv-example-name">البكتيريا</div>
                  <div class="fv-example-sub">Bacteria</div>
                </div>
                <div class="fv-example-plus">+</div>
                <div class="fv-example-card">
                  <div class="fv-example-visual algae-full">
                    <div class="af-outer-ring"></div>
                    <div class="af-inner-core"></div>
                    <div class="af-chlorophyll ch1"></div>
                    <div class="af-chlorophyll ch2"></div>
                    <div class="af-chlorophyll ch3"></div>
                    <div class="af-chlorophyll ch4"></div>
                    <div class="af-cyano-dots cd1"></div>
                    <div class="af-cyano-dots cd2"></div>
                    <div class="af-cyano-dots cd3"></div>
                  </div>
                  <div class="fv-example-name">الطحالب الخضر المزرقة</div>
                  <div class="fv-example-sub">Blue Green Algae</div>
                </div>
              </div>
            </div>
            <div class="f-content">
              <h3 class="f-title">من أمثلتها: الطحالب الخضر المزرقة والبكتيريا</h3>
              <div class="f-book" data-block="book4"></div>
              <div class="f-extra">
                <div class="f-extra-chip"><span class="chip-mark">🌱</span>أولى صور الحياة</div>
                <div class="f-extra-chip"><span class="chip-mark">🧬</span>DNA حر في السايتوبلازم</div>
                <div class="f-extra-chip"><span class="chip-mark">🔬</span>بدون نواة حقيقية</div>
              </div>
            </div>
          </div>
        </div>

      </div>`;

const NEW_FEATURES_CSS = `
/* ═══ FEATURES — dense full-width ═══ */
.lesson-custom-scope .bio-prokaryote .features{display:flex;flex-direction:column;gap:1.5rem;margin-top:1.25rem}

.lesson-custom-scope .bio-prokaryote .feature{position:relative;background:#fff;border-radius:1.5rem;padding:0;border:2px solid;display:grid;grid-template-columns:80px 1fr;overflow:hidden;transition:transform .3s,box-shadow .3s;min-height:280px}
.lesson-custom-scope .bio-prokaryote .feature:hover{transform:translateY(-5px);box-shadow:0 18px 40px rgba(15,23,42,.15)}
.lesson-custom-scope .bio-prokaryote .f-feature-1{border-color:rgba(124,45,18,.4)}
.lesson-custom-scope .bio-prokaryote .f-feature-2{border-color:rgba(139,92,246,.4)}
.lesson-custom-scope .bio-prokaryote .f-feature-3{border-color:rgba(5,150,105,.4)}

/* Left badge column */
.lesson-custom-scope .bio-prokaryote .f-side-left{background:linear-gradient(180deg,#f8fafc,#f1f5f9);display:flex;align-items:center;justify-content:center;border-left:3px solid;position:relative;overflow:hidden}
.lesson-custom-scope .bio-prokaryote .f-feature-1 .f-side-left{border-left-color:rgba(124,45,18,.5);background:linear-gradient(180deg,#fef3c7,#fed7aa)}
.lesson-custom-scope .bio-prokaryote .f-feature-2 .f-side-left{border-left-color:rgba(139,92,246,.5);background:linear-gradient(180deg,#ede9fe,#ddd6fe)}
.lesson-custom-scope .bio-prokaryote .f-feature-3 .f-side-left{border-left-color:rgba(5,150,105,.5);background:linear-gradient(180deg,#ecfdf5,#d1fae5)}

.lesson-custom-scope .bio-prokaryote .f-badge{display:flex;flex-direction:column;align-items:center;gap:.5rem}
.lesson-custom-scope .bio-prokaryote .fb-num{width:56px;height:56px;border-radius:50%;background:#fff;display:flex;align-items:center;justify-content:center;font-family:"Amiri Quran",serif;font-size:1.75rem;font-weight:800;color:var(--em-d);box-shadow:0 6px 20px rgba(15,23,42,.2),inset 0 -3px 0 rgba(15,23,42,.08);border:3px solid}
.lesson-custom-scope .bio-prokaryote .f-feature-1 .fb-num{color:#7c2d12;border-color:#7c2d12}
.lesson-custom-scope .bio-prokaryote .f-feature-2 .fb-num{color:#6d28d9;border-color:#6d28d9}
.lesson-custom-scope .bio-prokaryote .f-feature-3 .fb-num{color:#047857;border-color:#047857}
.lesson-custom-scope .bio-prokaryote .fb-label{font-size:.7rem;font-weight:700;letter-spacing:.15em;text-transform:uppercase;color:#64748b;writing-mode:vertical-rl;text-orientation:mixed}

/* Right body column */
.lesson-custom-scope .bio-prokaryote .f-body{display:grid;grid-template-columns:minmax(200px,1fr) 2fr;gap:1.5rem;padding:1.5rem 1.25rem;align-items:center}

/* Visual panel */
.lesson-custom-scope .bio-prokaryote .f-visual{position:relative;height:240px;background:linear-gradient(135deg,#f8fafc,#f1f5f9);border-radius:1rem;padding:1rem;display:flex;align-items:center;justify-content:center;overflow:hidden;border:1px dashed rgba(148,163,184,.4)}
.lesson-custom-scope .bio-prokaryote .f-visual::before{content:'';position:absolute;inset:0;background-image:linear-gradient(rgba(148,163,184,.08) 1px,transparent 1px),linear-gradient(90deg,rgba(148,163,184,.08) 1px,transparent 1px);background-size:20px 20px;pointer-events:none}

/* Content panel */
.lesson-custom-scope .bio-prokaryote .f-content{display:flex;flex-direction:column;gap:.85rem}
.lesson-custom-scope .bio-prokaryote .f-title{font-size:1.25rem;font-weight:800;margin:0;padding-bottom:.5rem;border-bottom:2px dashed rgba(148,163,184,.35);color:var(--em-d);line-height:1.4}
.lesson-custom-scope .bio-prokaryote .f-feature-1 .f-title{color:#7c2d12}
.lesson-custom-scope .bio-prokaryote .f-feature-2 .f-title{color:#6d28d9}
.lesson-custom-scope .bio-prokaryote .f-feature-3 .f-title{color:#047857}
.lesson-custom-scope .bio-prokaryote .f-book{margin:0}

/* Extra chips */
.lesson-custom-scope .bio-prokaryote .f-extra{display:flex;flex-wrap:wrap;gap:.5rem;margin-top:.25rem}
.lesson-custom-scope .bio-prokaryote .f-extra-chip{display:inline-flex;align-items:center;gap:.35rem;padding:.35rem .75rem;background:linear-gradient(135deg,#f0fdf4,#dcfce7);color:#166534;border:1px solid rgba(22,101,52,.25);border-radius:999px;font-size:.78rem;font-weight:600}
.lesson-custom-scope .bio-prokaryote .f-extra-chip.no{background:linear-gradient(135deg,#fef2f2,#fee2e2);color:#991b1b;border-color:rgba(153,27,27,.25)}
.lesson-custom-scope .bio-prokaryote .f-extra-chip.yes{background:linear-gradient(135deg,#f0fdf4,#bbf7d0);color:#166534;border-color:rgba(22,101,52,.3)}
.lesson-custom-scope .bio-prokaryote .chip-mark{font-size:.85rem;font-weight:900}

/* ═══ FEATURE 1 VISUALS ═══ */
.lesson-custom-scope .bio-prokaryote .fv-cell-membrane{position:absolute;inset:20px;border-radius:50%;border:3px solid rgba(5,150,105,.6);background:radial-gradient(circle at 35% 30%,rgba(224,242,254,.5),rgba(191,219,254,.3));animation:f1MembranePulse 4s ease-in-out infinite}
@keyframes f1MembranePulse{0%,100%{box-shadow:0 0 0 0 rgba(5,150,105,.3)}50%{box-shadow:0 0 0 8px rgba(5,150,105,0)}}

.lesson-custom-scope .bio-prokaryote .fv-nucleoid-zone{position:relative;width:100px;height:80px}
.lesson-custom-scope .bio-prokaryote .fv-nz-label{position:absolute;top:-18px;left:50%;transform:translateX(-50%);font-size:.65rem;font-weight:700;color:#7c2d12;background:#fef3c7;padding:.15rem .5rem;border-radius:6px;white-space:nowrap;box-shadow:0 2px 6px rgba(124,45,18,.2)}
.lesson-custom-scope .bio-prokaryote .fv-tangle{position:absolute;border-radius:50% 40% 60% 35%;background:linear-gradient(45deg,#7c2d12,#451a03);opacity:.85;box-shadow:0 3px 8px rgba(69,26,3,.4)}
.lesson-custom-scope .bio-prokaryote .fv-tangle.t1{width:44px;height:28px;top:2px;left:8px;animation:tangleSpin 8s linear infinite}
.lesson-custom-scope .bio-prokaryote .fv-tangle.t2{width:38px;height:24px;top:14px;right:6px;animation:tangleSpin 10s linear infinite reverse}
.lesson-custom-scope .bio-prokaryote .fv-tangle.t3{width:34px;height:22px;bottom:6px;left:18px;animation:tangleSpin 7s linear infinite}
.lesson-custom-scope .bio-prokaryote .fv-tangle.t4{width:30px;height:20px;bottom:12px;right:14px;animation:tangleSpin 9s linear infinite reverse}
.lesson-custom-scope .bio-prokaryote .fv-tangle.t5{width:26px;height:18px;top:20px;left:36px;animation:tangleSpin 6s linear infinite}

.lesson-custom-scope .bio-prokaryote .fv-ribo-dot{position:absolute;width:6px;height:6px;border-radius:50%;background:radial-gradient(circle,#fcd34d,#d97706);box-shadow:0 0 6px rgba(245,158,11,.9);animation:riboFloat 3s ease-in-out infinite}
.lesson-custom-scope .bio-prokaryote .rd1{top:28px;left:0}
.lesson-custom-scope .bio-prokaryote .rd2{bottom:20px;right:0;animation-delay:.5s}
.lesson-custom-scope .bio-prokaryote .rd3{top:0;right:30px;animation-delay:1s}
.lesson-custom-scope .bio-prokaryote .rd4{bottom:0;left:34px;animation-delay:1.5s}

.lesson-custom-scope .bio-prokaryote .fv-no-membrane{position:absolute;bottom:12px;left:12px;display:flex;align-items:center;gap:.4rem;padding:.35rem .65rem;background:linear-gradient(135deg,#fef2f2,#fee2e2);border:1px solid rgba(153,27,27,.3);border-radius:.5rem}
.lesson-custom-scope .bio-prokaryote .fnm-ring{width:16px;height:16px;border-radius:50%;border:2px dashed rgba(153,27,27,.5)}
.lesson-custom-scope .bio-prokaryote .fnm-cross{font-size:.9rem;font-weight:900;color:#991b1b}
.lesson-custom-scope .bio-prokaryote .fnm-label{font-size:.68rem;font-weight:700;color:#991b1b;white-space:nowrap}

/* ═══ FEATURE 2 VISUALS ═══ */
.lesson-custom-scope .bio-prokaryote .fv-organelle-grid{display:grid;grid-template-columns:1fr 1fr;gap:.75rem;width:100%;padding:.25rem}
.lesson-custom-scope .bio-prokaryote .fv-org-cell{position:relative;background:#fff;border-radius:.75rem;padding:.65rem;text-align:center;border:2px dashed rgba(153,27,27,.4);transition:transform .25s}
.lesson-custom-scope .bio-prokaryote .fv-org-cell.positive{border-style:solid;border-color:rgba(22,101,52,.4);background:linear-gradient(135deg,#f0fdf4,#dcfce7)}
.lesson-custom-scope .bio-prokaryote .fv-org-cell:hover{transform:scale(1.05)}

.lesson-custom-scope .bio-prokaryote .fv-org-visual{height:40px;display:flex;align-items:center;justify-content:center;position:relative;margin-bottom:.35rem}
.lesson-custom-scope .bio-prokaryote .mito-shape{width:36px;height:16px;border-radius:8px;background:linear-gradient(135deg,#0ea5e9,#0369a1);box-shadow:0 2px 6px rgba(3,105,161,.5);position:relative;overflow:hidden}
.lesson-custom-scope .bio-prokaryote .mito-cristae{position:absolute;width:2px;height:12px;background:rgba(255,255,255,.6);border-radius:1px}
.lesson-custom-scope .bio-prokaryote .mito-cristae.c1{top:2px;left:8px}
.lesson-custom-scope .bio-prokaryote .mito-cristae.c2{top:2px;left:20px}

.lesson-custom-scope .bio-prokaryote .golgi-visual{display:flex;flex-direction:column;gap:3px;align-items:center}
.lesson-custom-scope .bio-prokaryote .golgi-stack{width:36px;height:4px;background:linear-gradient(90deg,#a78bfa,#6d28d9);border-radius:2px}
.lesson-custom-scope .bio-prokaryote .golgi-stack.gs2{width:30px}
.lesson-custom-scope .bio-prokaryote .golgi-stack.gs3{width:24px}

.lesson-custom-scope .bio-prokaryote .er-visual{display:flex;flex-direction:column;gap:2px;align-items:center}
.lesson-custom-scope .bio-prokaryote .er-tube{width:40px;height:4px;background:linear-gradient(90deg,#5eead4,#0d9488);border-radius:2px}
.lesson-custom-scope .bio-prokaryote .er-tube.et2{width:32px;margin-left:8px}
.lesson-custom-scope .bio-prokaryote .er-tube.et3{width:36px;margin-right:4px}

.lesson-custom-scope .bio-prokaryote .ribo-visual{display:flex;flex-wrap:wrap;gap:3px;justify-content:center;width:36px}
.lesson-custom-scope .bio-prokaryote .ribo-ball{width:8px;height:8px;border-radius:50%;background:radial-gradient(circle,#fcd34d,#d97706);box-shadow:0 0 6px rgba(245,158,11,.8);animation:riboFloat 2s ease-in-out infinite}
.lesson-custom-scope .bio-prokaryote .ribo-ball.rb2{animation-delay:.2s}
.lesson-custom-scope .bio-prokaryote .ribo-ball.rb3{animation-delay:.4s}
.lesson-custom-scope .bio-prokaryote .ribo-ball.rb4{animation-delay:.6s}
.lesson-custom-scope .bio-prokaryote .ribo-ball.rb5{animation-delay:.8s}

.lesson-custom-scope .bio-prokaryote .fv-org-name{font-size:.7rem;font-weight:700;color:#334155}
.lesson-custom-scope .bio-prokaryote .fv-org-mark{position:absolute;top:-8px;left:-8px;width:24px;height:24px;border-radius:50%;background:#dc2626;color:#fff;display:flex;align-items:center;justify-content:center;font-size:.85rem;font-weight:900;box-shadow:0 3px 8px rgba(220,38,38,.5)}
.lesson-custom-scope .bio-prokaryote .fv-org-mark.ok{background:#10b981;box-shadow:0 3px 8px rgba(16,185,129,.5);animation:okPulse 2s ease-in-out infinite}
@keyframes okPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.15)}}

.lesson-custom-scope .bio-prokaryote .fv-protein-arrow{position:absolute;bottom:8px;right:8px;display:flex;align-items:center;gap:.4rem;padding:.3rem .6rem;background:linear-gradient(135deg,#fef3c7,#fde68a);border:1px solid rgba(212,175,55,.5);border-radius:999px}
.lesson-custom-scope .bio-prokaryote .pa-line{width:20px;height:2px;background:linear-gradient(90deg,transparent,#d97706)}
.lesson-custom-scope .bio-prokaryote .pa-text{font-size:.68rem;font-weight:700;color:#78350f}

/* ═══ FEATURE 3 VISUALS ═══ */
.lesson-custom-scope .bio-prokaryote .fv-examples-rich{display:flex;align-items:center;justify-content:center;gap:.5rem;width:100%;padding:.5rem}
.lesson-custom-scope .bio-prokaryote .fv-example-card{flex:1;text-align:center;padding:.5rem;background:#fff;border-radius:.75rem;border:2px solid rgba(5,150,105,.25);transition:transform .25s;max-width:130px}
.lesson-custom-scope .bio-prokaryote .fv-example-card:hover{transform:translateY(-4px);box-shadow:0 8px 20px rgba(15,23,42,.1)}
.lesson-custom-scope .bio-prokaryote .fv-example-visual{height:80px;display:flex;align-items:center;justify-content:center;margin-bottom:.35rem;position:relative}

.lesson-custom-scope .bio-prokaryote .bacteria-full{position:relative;width:44px;height:70px}
.lesson-custom-scope .bio-prokaryote .bf-cell-body{position:absolute;inset:0;border-radius:22px;background:linear-gradient(180deg,#fecaca,#f87171,#dc2626);box-shadow:inset 0 -4px 12px rgba(127,29,29,.3),0 4px 12px rgba(220,38,38,.4);animation:bacFullWiggle 4s ease-in-out infinite}
@keyframes bacFullWiggle{0%,100%{transform:rotate(-2deg)}50%{transform:rotate(2deg)}}
.lesson-custom-scope .bio-prokaryote .bf-nucleoid{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:26px;height:16px;border-radius:50% 40% 60% 35%;background:linear-gradient(45deg,#7c2d12,#451a03);opacity:.8;animation:tangleSpin 6s linear infinite}
.lesson-custom-scope .bio-prokaryote .bf-ribo{position:absolute;width:4px;height:4px;border-radius:50%;background:radial-gradient(circle,#fcd34d,#d97706);box-shadow:0 0 4px rgba(245,158,11,.9)}
.lesson-custom-scope .bio-prokaryote .bf-ribo.br1{top:16px;left:8px}
.lesson-custom-scope .bio-prokaryote .bf-ribo.br2{bottom:16px;right:8px}
.lesson-custom-scope .bio-prokaryote .bf-ribo.br3{bottom:26px;left:12px}
.lesson-custom-scope .bio-prokaryote .bf-pili{position:absolute;width:1.5px;height:10px;background:#ec4899;border-radius:1px}
.lesson-custom-scope .bio-prokaryote .bf-pili.bp1{top:14px;left:-6px;transform:rotate(-40deg)}
.lesson-custom-scope .bio-prokaryote .bf-pili.bp2{top:40%;right:-6px;transform:rotate(40deg)}
.lesson-custom-scope .bio-prokaryote .bf-pili.bp3{bottom:20px;left:-6px;transform:rotate(-50deg)}
.lesson-custom-scope .bio-prokaryote .bf-flag{position:absolute;bottom:-14px;left:50%;transform:translateX(-50%);width:2px;height:14px;background:linear-gradient(180deg,#ec4899,transparent);border-radius:1px;animation:flagWhip2 1.8s ease-in-out infinite}

.lesson-custom-scope .bio-prokaryote .algae-full{position:relative;width:76px;height:76px}
.lesson-custom-scope .bio-prokaryote .af-outer-ring{position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle at 35% 30%,#bbf7d0,#4ade80 70%,#166534);box-shadow:inset 0 0 16px rgba(22,101,52,.4),0 4px 14px rgba(22,163,74,.4);animation:algaePulse 4s ease-in-out infinite}
@keyframes algaePulse{0%,100%{transform:scale(1)}50%{transform:scale(1.05)}}
.lesson-custom-scope .bio-prokaryote .af-inner-core{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:36px;height:36px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#a7f3d0,#10b981);box-shadow:0 0 12px rgba(16,185,129,.7)}
.lesson-custom-scope .bio-prokaryote .af-chlorophyll{position:absolute;width:8px;height:8px;border-radius:50%;background:radial-gradient(circle,#16a34a,#065f46);box-shadow:0 0 8px rgba(22,101,52,.8);animation:chloroGlow 3s ease-in-out infinite}
.lesson-custom-scope .bio-prokaryote .af-chlorophyll.ch1{top:14px;left:14px}
.lesson-custom-scope .bio-prokaryote .af-chlorophyll.ch2{top:14px;right:14px;animation-delay:.4s}
.lesson-custom-scope .bio-prokaryote .af-chlorophyll.ch3{bottom:14px;left:14px;animation-delay:.8s}
.lesson-custom-scope .bio-prokaryote .af-chlorophyll.ch4{bottom:14px;right:14px;animation-delay:1.2s}
@keyframes chloroGlow{0%,100%{box-shadow:0 0 8px rgba(22,101,52,.8)}50%{box-shadow:0 0 16px rgba(22,101,52,1)}}
.lesson-custom-scope .bio-prokaryote .af-cyano-dots{position:absolute;width:3px;height:3px;border-radius:50%;background:#fef3c7;box-shadow:0 0 4px #fef3c7}
.lesson-custom-scope .bio-prokaryote .af-cyano-dots.cd1{top:8px;left:36px}
.lesson-custom-scope .bio-prokaryote .af-cyano-dots.cd2{bottom:8px;left:36px}
.lesson-custom-scope .bio-prokaryote .af-cyano-dots.cd3{top:36px;right:6px}

.lesson-custom-scope .bio-prokaryote .fv-example-name{font-size:.72rem;font-weight:700;color:var(--em-d);line-height:1.3}
.lesson-custom-scope .bio-prokaryote .fv-example-sub{font-size:.62rem;color:#94a3b8;font-style:italic}
.lesson-custom-scope .bio-prokaryote .fv-example-plus{font-size:1.5rem;font-weight:800;color:var(--gold);flex-shrink:0}

/* Responsive */
@media(max-width:1024px){
  .lesson-custom-scope .bio-prokaryote .feature{grid-template-columns:60px 1fr}
  .lesson-custom-scope .bio-prokaryote .f-body{grid-template-columns:1fr;gap:1rem}
  .lesson-custom-scope .bio-prokaryote .f-visual{height:200px}
  .lesson-custom-scope .bio-prokaryote .fv-organelle-grid{grid-template-columns:1fr 1fr;max-width:320px;margin:0 auto}
}
`;

(async () => {
  const id = 'lesson-g12-bio-1-1-05';
  const [rows] = await db.query(
    'SELECT content_json_published FROM school_lessons WHERE id = ?',
    [id]
  );
  const data = JSON.parse(rows[0].content_json_published);
  let html = data.layout.html;

  // Replace the features block
  const startMarker = '<div class="features">';
  const endMarker = '</div>\n    </div>\n  </section>\n\n  <!-- ═══════════ INTERACTIVE BACTERIAL CELL DIAGRAM';
  const startIdx = html.indexOf(startMarker);
  if (startIdx === -1) { console.error('✗ could not find features start'); process.exit(1); }
  const endIdx = html.indexOf('</section>', html.indexOf('band-features'));
  if (endIdx === -1) { console.error('✗ could not find band-features end'); process.exit(1); }

  // Find the exact end of the band-features section
  const bandStart = html.indexOf('<section class="band band-features">');
  const sectionEnd = html.indexOf('</section>', html.indexOf('<div class="features">'));
  if (sectionEnd === -1) { console.error('✗ could not find section end'); process.exit(1); }

  // Cut out the old features section and replace
  const before = html.substring(0, bandStart);
  const after = html.substring(sectionEnd + '</section>'.length);
  const newSection = `  <section class="band band-features">
    <div class="band-inner">
      <h2 class="band-title"><span class="bi-ico">🔍</span> خصائص الخلية بدائية النواة</h2>

${NEW_FEATURES_HTML}

    </div>
  </section>`;
  html = before + newSection + after;
  data.layout.html = html;

  // Append CSS (remove old feature CSS first if present)
  let css = data.layout.css;
  // Remove old feature block (from /* ═══════════ FEATURES BAND to the next ═══════════)
  css = css.replace(/\/\* ═══════════ FEATURES BAND[\s\S]*?(?=\/\* ═══════════ DIAGRAM BAND)/, '');
  // Remove any previous feature fix
  css = css.replace(/\/\* ═══ FEATURES — dense full-width ═══ \*\/[\s\S]*?(?=\/\* ═══|$)/, '');
  css = css + '\n' + NEW_FEATURES_CSS;
  data.layout.css = css;

  // Mirror in i18n.ar
  if (data.i18n && data.i18n.ar && data.i18n.ar.layout) {
    data.i18n.ar.layout.html = html;
    data.i18n.ar.layout.css = css;
  }

  const payload = JSON.stringify(data);
  await db.query(
    'UPDATE school_lessons SET content_json_published=?, content_json=? WHERE id=?',
    [payload, payload, id]
  );
  console.log('✓ Features section rebuilt for', id);
  console.log('✓ Payload size:', (payload.length / 1024).toFixed(1), 'KB');
  process.exit(0);
})().catch(e => { console.error('✗ FAILED:', e.message); process.exit(1); });
