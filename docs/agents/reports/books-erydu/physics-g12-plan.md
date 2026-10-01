# Grade 12 Scientific Physics — plan draft

> Status: DRAFT / proposal for owner and school review. This plan is source-grounded in the attached Iraqi Physics PDF and the repository spec. No live-platform import or publication is proposed here.

## Book record

| Field | Record |
|---|---|
| Title (Arabic) | الفيزياء |
| Title (English) | Physics |
| Edition / year as printed | الطبعة الحادية عشرة؛ 2025 / 1447 هـ — verified from the book (printed cover, p. 1) |
| Publisher | جمهورية العراق / وزارة التربية / المديرية العامة للمناهج — verified from the book (p. 1) |
| Grade | الصف السادس العلمي — verified from the book (p. 1) |
| Branch | Scientific — verified from the book (p. 1) |
| Subject | Physics — verified from the book (p. 1) |
| Main language | Arabic — verified from the book (pp. 1–6) |
| Number of pages | 284 printed pages — verified from the book (p. 284) |
| Source | Owner-attached PDF in this chat — verified as the source file used for this draft |
| Rights statement | Owner states the school uses only official Iraqi Ministry of Education textbooks and that he may use this book on his school platform. **Owner's statement, not verified by me.** |

The book's final contents page lists chapters 1–9 and their printed page ranges. Verified from the book (p. 284).

## Chapter list

| # | Arabic title as printed | English title | Printed pages | Aim |
|---|---|---|---:|---|
| 1 | المتسعات | Capacitors | 5–44 | Planning synthesis: model capacitance, dielectric effects, capacitor combinations, stored energy, and RC behaviour. **Not a quoted book aim.** |
| 2 | الحث الكهرومغناطيسي | Electromagnetic Induction | 45–90 | Planning synthesis: connect changing magnetic flux with induced emf/current and electrical machines. **Not a quoted book aim.** |
| 3 | التيار المتناوب | Alternating Current | 91–130 | Planning synthesis: analyze AC quantities, phase, reactance, impedance, power, resonance, and quality factor. **Not a quoted book aim.** |
| 4 | الموجات الكهرومغناطيسية | Electromagnetic Waves | 131–150 | Planning synthesis: explain generation, transmission, detection, modulation, propagation, and applications of EM waves. **Not a quoted book aim.** |
| 5 | البصريات الفيزيائية | Physical Optics | 151–174 | Planning synthesis: explain light-wave interference, diffraction, and polarization and use their core relations. **Not a quoted book aim.** |
| 6 | الفيزياء الحديثة | Modern Physics | 175–198 | Planning synthesis: introduce quantum ideas, photon/matter waves, uncertainty, special relativity, and mass-energy equivalence. **Not a quoted book aim.** |
| 7 | الالكترونات الحالة الصلبة | Solid-State Electronics | 199–226 | Planning synthesis: connect energy levels and semiconductor behaviour to pn junctions, diodes, and transistors. **Not a quoted book aim.** |
| 8 | الاطياف الذرية والليزر | Atomic spectra and Laser | 227–254 | Planning synthesis: build from atomic energy levels to spectra, X-rays, laser principles, systems, types, and applications. **Not a quoted book aim.** |
| 9 | الفيزياء النووية | Nuclear physics | 255–282 | Planning synthesis: describe nuclei, binding energy, radioactive decay, fission/fusion, and radiation hazards. **Not a quoted book aim.** |

## Lesson count and work order

Chapter lesson counts equal the numbered sections printed in each chapter:
- Ch. 1: 10 lessons — verified from the chapter contents page (p. 5).
- Ch. 2: 19 lessons — verified from the chapter contents page (p. 45).
- Ch. 3: 13 lessons — verified from the chapter contents page (p. 91).
- Ch. 4: 10 top-level lessons; 7-4, 9-4, and 6-4 contain numbered subsections in the book, so the school lesson graph should preserve those subsection numbers inside their parent lessons — verified from the chapter contents page (p. 131).
- Ch. 5: 8 lessons — verified from the chapter contents page (p. 151).
- Ch. 6: 12 lessons — verified from the chapter contents page (p. 175).
- Ch. 7: 10 lessons — verified from the chapter contents page (p. 199).
- Ch. 8: 15 lessons — verified from the chapter contents page (p. 227).
- Ch. 9: 8 top-level lessons, with 4-9 containing 3 numbered decay subsections — verified from the chapter contents page (p. 255).

**Estimated total lesson count: 105 top-level numbered lessons + 8 numbered subsections = 113 lesson nodes if the subsections are represented as their own learner lessons.** The safer platform mapping is one school lesson per numbered section shown in the contents, including 4-4-1, 4-4-2, 4-4-3, 4-4-1/2/3-style subsections and 4-9-1/2/3 as separate nodes where the section number is printed.

**First chapter to write:** Chapter 1, section 1-1 المتسعة, because it is the first numbered section of the first chapter and establishes the core definition C = Q/ΔV used immediately by later capacitor sections. The choice is procedural, not a quality ranking.

**Run estimate:** 1 planning run (this file) + approximately 10–12 lesson-authoring runs for Ch. 1 alone (one or two lessons per run with QA), then repeated chapter-by-chapter; roughly 60–75 authoring/QA runs for all 113 lesson nodes. This is a production estimate, not verified from the book.

## Chapter 1 — المتسعات (Capacitors), pp. 5–44

Sections, verified from p. 5:
1-1 المتسعة
2-1 المتسعة ذات الصفحتين المتوازيتين
3-1 السعة
4-1 العازل الكهربائي
5-1 العوامل المؤثرة في مقدار سعة المتسعة ذات الصفحتين المتوازيتين
6-1 ربط المتسعات (توازي، توالي)
7-1 الطاقة المختزنة في المجال الكهربائي للمتسعة
8-1 بعض أنواع المتسعات
9-1 دائرة تيار مستمر تتألف من مقاومة ومتسعة
10-1 بعض التطبيقات العملية للمتسعة

Key laws/formulas — verified from pp. 7–24 and 30–36:
- V = kQ/r.
- C = Q/ΔV.
- 1 F = 1 C/V; μF, nF, pF conversions are printed on p. 9.
- C = ε₀A/d.
- With dielectric: Cₖ = kC and Cₖ = kε₀A/d.
- Parallel: Cₑq = C₁ + C₂ + C₃ + ….
- Series: 1/Cₑq = 1/C₁ + 1/C₂ + …; for two capacitors Cₑq = C₁C₂/(C₁+C₂).
- Stored electric energy: PE(electric) = ½C(ΔV)².
- The chapter also develops RC charging/discharging qualitatively and through circuit relationships; exact time-constant treatment should be checked before lesson authoring.

Units used — verified from pp. 7–16 and examples: volt (V), coulomb (C), farad (F), microfarad (μF), nanofarad (nF), picofarad (pF), metre (m), newton (N), joule (J), ohm (Ω), ampere (A).

Figures/tables to redraw or recreate — planning list, verified presence from chapter pages:
- Fig. 1 charged isolated conductor.
- Fig. 2 capacitor concept.
- Fig. 4 parallel-plate capacitor and uniform electric field (p. 8).
- Fig. 5 voltage measurement between plates (p. 9).
- Fig. 11/12 variable-area/plate-separation demonstrations (p. 14–15).
- Fig. 13 capacitor construction example (p. 16).
- Fig. 14 charged capacitor with/without dielectric (p. 16).
- Circuit/combination diagrams around Figs. 15–22 (pp. 17–28).
- Figs. 29–30 capacitor discharge activity/curve.
- Fig. 36 touchscreen application.
- Table of dielectric materials and properties (p. 13).
- Table of practical capacitor types/ranges (p. 30).

End-of-chapter question types — verified from pp. 37–44: multiple-choice; explain/justify; conceptual dielectric questions; calculation of charge, capacitance, voltage, energy; series/parallel combination and circuit diagrams.

Prerequisite chapters: **not verified from the book**; basic electric charge, potential difference, and simple circuits are assumed from earlier study.

Skills: identify-capacitor; relate-Q-V; calculate-capacitance; analyze-dielectric; combine-series-parallel; calculate-stored-energy; interpret-RC; apply-to-device.

## Chapter 2 — الحث الكهرومغناطيسي (Electromagnetic Induction), pp. 45–90

Sections, verified from p. 45:
1-2 مقدمة في المغناطيسية
2-2 تأثير كل من المجالين الكهربائي والمغناطيسي في الجسيمات المشحونة المتحركة خلاله.
3-2 الحث الكهرومغناطيسي
4-2 اكتشاف فراداي
5-2 القوة الدافعة الكهربائية الحركية
6-2 التيار المحتث
7-2 الحث الكهرومغناطيسي ومبدأ حفظ الطاقة
8-2 الفيض المغناطيسي
9-2 قانون فراداي
10-2 قانون لنز
11-2 التيارات الدوامة
12-2 المولدات الكهربائية
13-2 المحركات الكهربائية للتيار المستمر
14-2 المحاثة
15-2 الحث الذاتي
16-2 الطاقة المختزنة في المحث
17-2 الحث المتبادل
18-2 المجالات الكهربائية المحتثة
19-2 بعض التطبيقات العملية لظاهرة الحث الكهرومغناطيسي

Key laws/formulas — verified from pp. 47–85:
- Fₑ = qE.
- Fᵦ = q(v × B).
- F_Lorentz = Fₑ + Fᵦ.
- ε_motional = Bℓv for the perpendicular sliding-rod case.
- I_ind = ε_ind/R for the resistive circuit.
- Φ_B = BA cosθ.
- ε_ind = -NΔΦ_B/Δt.
- ε_ind = -L(ΔI/Δt) for self-induction.
- M relation is developed for mutual induction; exact special-case relation M = √(L₁L₂) is shown later in the chapter.
- Energy stored in an inductor is developed in section 16; use the exact printed form when authoring that lesson.

Units: tesla (T), weber (Wb), volt (V), ampere (A), ohm (Ω), henry (H), metre (m), second (s), newton (N), coulomb (C).

Figures/tables:
- Figs. 1–7 field/charge-force demonstrations and Lorentz-force diagrams (pp. 47–49).
- Figs. 8–16 induction, rod-motion, and Faraday activity diagrams (pp. 50–58).
- Figs. 17–22 magnetic-flux/geometry diagrams (pp. 58–64).
- Figs. 23–32 generators and motors (chapter middle).
- Figs. 33–48 self-induction and applications (through p. 79).
- Figs. 49–62 mutual induction/self-induction examples and end questions (pp. 79–90).

End-of-chapter question types — verified from the chapter end (pp. 86–90): multiple-choice; conceptual force/induction questions; diagram interpretation; numerical problems on emf, current, flux, Faraday/Lenz, generators/motors, inductance.

Prerequisite chapters: **not verified**; Chapter 1 is a planning dependency for electric circuits, but the book does not state a prerequisite map.

Skills: vector-force; magnetic-force; induce-emf; compute-flux; apply-Faraday; apply-Lenz; analyze-generator; analyze-motor; calculate-inductance; energy-in-inductor; mutual-induction; interpret-application.

## Chapter 3 — التيار المتناوب (Alternating Current), pp. 91–130

Sections, verified from p. 91:
1-3 المقدمة
2-3 دوائر التيار المتناوب
3-3 دائرة تيار متناوب الحمل فيها مقاومة صرف
4-3 القدرة في دائرة تيار متناوب تحتوي مقاومة صرف
5-3 المقدار المؤثر للتيار المتناوب
6-3 دائرة تيار متناوب الحمل فيها محث صرف
7-3 دائرة تيار متناوب الحمل فيها متسعة ذات سعة صرف
8-3 دائرة تيار متناوب متوالية الربط تحتوي مقاومة صرف ومحث صرف ومتسعة ذات سعة صرف
9-3 عامل القدرة
10-3 الاهتزاز الكهرومغناطيسي
11-3 الرنين في دوائر التيار المتناوب
12-3 عامل النوعية
13-3 دائرة تيار متناوب متوازية الربط تحتوي مقاومة صرف ومحث صرف ومتسعة ذات سعة صرف

Key laws/formulas — verified from pp. 95–120:
- v = V_m sin(ωt), i = I_m sin(ωt) for the sinusoidal form.
- ω = 2πf.
- For pure resistance: V_R = I_RR.
- I_eff / RMS relations are developed in section 5; preserve the book's exact form.
- X_L = 2πfL.
- X_C = 1/(2πfC).
- Z = √(R² + (X_L − X_C)²) for the series RLC case.
- tanΦ = (X_L − X_C)/R.
- I = V/Z.
- P_real = VI cosΦ; P_app = VI; PF = cosΦ.
- Resonance: ω_r = 1/√(LC).
- Quality factor is defined from resonance bandwidth; exact printed form should be used in the lesson.

Units: volt, ampere, hertz, rad/s, ohm, henry, farad, watt.

Figures/tables:
- AC waveform and phase-angle figures (pp. 92–96).
- Pure-R, pure-C, pure-L phasor/waveform figures (pp. 95–109).
- Series RLC phasor and impedance diagrams (pp. 110–114).
- Resonance and quality-factor curves/figures (pp. 117–120).
- Parallel RLC diagrams (pp. 120 onward).

Question types — verified from pp. 128–130: multiple-choice/conceptual questions; phasor and phase questions; numerical AC circuit problems; resonance/quality-factor problems; power and impedance calculations.

Prerequisite chapters: **not verified**; planning dependency on Chapters 1–2 for capacitor/inductor circuit concepts.

Skills: read-sinusoid; convert-f-r-ω; calculate-RMS; calculate-reactance; construct-phasor; calculate-impedance; analyze-phase; compute-power-factor; solve-resonance; use-quality-factor; analyze-parallel-AC.

## Chapter 4 — الموجات الكهرومغناطيسية (Electromagnetic Waves), pp. 131–150

Sections, verified from p. 131:
1-4 مقدمة
2-4 ماكـسويل والنظرية الكهرومغناطيسية
3-4 توليد الموجات الكهرومغناطيسية من الشحنات المعجلة
4-4 مبادئ الارسال والتسلم للموجات الكهرومغناطيسية
5-4 كيفية عمل دائرة الارسال والتسلم
6-4 الكشف عن الموجات الكهرومغناطيسية ذات التردد الراديوي
1-6-4 الكشف عن الموجات الكهرومغناطيسية بواسطة مجالها الكهربائي
2-6-4 الكشف عن الموجات الكهرومغناطيسية بواسطة مجالها المغناطيسي
7-4 التضمين
1-7-4 التضمين السعوي
2-7-4 التضمين الترددي
3-7-4 التضمين الطوري
8-4 مدى الموجات الراديوية
9-4 انتشار الموجات الكهرومغناطيسية
1-9-4 الموجات الارضية
2-9-4 الموجات السماوية
3-9-4 الموجات الفضائية
10-4 بعض تطبيقات الموجات الكهرومغناطيسية

Key laws/formulas — verified from pp. 133–147:
- c = fλ for propagation in vacuum.
- The book describes EM waves as mutually perpendicular electric and magnetic fields and as transverse waves; verified from p. 135.
- Transmission/reception, detection, modulation, and propagation are handled conceptually; retain the book's wording for named modes and types.

Units: metre, hertz, m/s, rad/s where applicable; radio-frequency units shown in kHz/MHz in examples.

Figures/tables:
- Maxwell/EM-wave orientation diagrams (pp. 133–135).
- Transmission/reception oscillator and antenna figures (pp. 136–141).
- Detection diagrams for electric and magnetic fields (pp. 140–142).
- AM/FM/PM modulation waveform diagrams (pp. 142–143).
- Radio-wave range/propagation diagrams and application figures (pp. 144–147).
- No comprehensive table inventory verified beyond the visible chapter pages.

Question types — verified from pp. 149–150: conceptual explanation; compare/describe transmission and propagation modes; define modulation terms; short numerical wavelength/frequency questions; application-based questions.

Prerequisite chapters: **not verified**; Chapter 3 is a planning dependency for oscillatory/transmitter circuits.

Skills: describe-EM-wave; relate-c-f-λ; explain-generation; explain-transmitter-receiver; distinguish-detection; compare-modulation; classify-radio-propagation; connect-application.

## Chapter 5 — البصريات الفيزيائية (Physical Optics), pp. 151–174

Sections, verified from p. 151:
1-5 مقدمة
2-5 تداخل الموجات الضوئية
3-5 تجربة شقي يونك
4-5 التداخل في الاغشية الرقيقة
5-5 حيود موجات الضوء
6-5 محزز الحيود
7-5 استقطاب الضوء
8-5 استنارة الضوء

Key laws/formulas — verified from pp. 155–170:
- Young/double-slit relation d sinθ = mλ.
- Screen-fringe relation y_m = mλL/d is used in the worked examples around p. 160.
- Diffraction-grating relation is developed in section 6; use the exact printed equation from the lesson page.
- Polarization/Brewster relation appears in section 7; preserve the textbook's exact form during authoring.
- Scattering is treated qualitatively in the final section.

Units: metre, nanometre, degree, radian where shown, dimensionless order m.

Figures/tables:
- Two-source interference setup (p. 153).
- Young double-slit path/fringe diagrams and worked-example geometry (pp. 156–160).
- Thin-film interference diagrams.
- Diffraction-pattern/grating diagrams (pp. 161–166).
- Polarizer/analyzer/Brewster figures (pp. 167–170).
- Worked-example data tables/graphs where printed.

Question types — verified from pp. 171–174: conceptual interference questions; numerical fringe-spacing and wavelength problems; diffraction and grating calculations; polarization concepts; compare interference/diffraction; application questions.

Prerequisite chapters: **not verified**; wave basics are assumed, with Chapter 4 useful as a planning dependency.

Skills: explain-interference; apply-Young; solve-fringe-spacing; explain-thin-film; analyze-diffraction; use-grating-equation; distinguish-polarization; apply-Brewster; interpret-scattering.

## Chapter 6 — الفيزياء الحديثة (Modern Physics), pp. 175–198

Sections, verified from p. 175:
1-6 مقدمة.
2-6 نظرية الكم (إشعاع الجسم الأسود وفرضية بلانك).
3-6 الظاهرة الكهروضوئية.
4-6 الجسيمات (الدقائق) والموجات.
5-6 الموجات المادية.
6-6 مدخل إلى مفهوم ميكانيك الكم ودالة الموجة.
7-6 مبدأ الالدقة لهايزنبرك.
8-6 النظرية النسبية.
9-6 فرضيتا اينشتين في النظرية النسبية الخاصة.
10-6 تحويالت لورنتز.
11-6 اهم النتائج المترتبة على النظرية النسبية الخاصة.
12-6 تكافؤ الكتله والطاقة.

Key laws/formulas — verified from pp. 177–195:
- E = hf.
- c = fλ.
- KE_max = hf − W.
- λ = h/p for matter/photon momentum relation as developed in the chapter.
- Uncertainty relation is developed in section 7; use the exact printed inequality.
- γ = 1/√(1 − v²/c²).
- Time dilation and length contraction relations are developed in sections 11.
- E = mc².

Units: joule, electron-volt (eV), nanometre, metre, hertz, kilogram, m/s, second.

Figures/tables:
- Blackbody and spectral-distribution figures (pp. 177–179).
- Photoelectric setup and graph figures (pp. 180–186).
- Matter-wave/wave-packet figures (pp. 187–191).
- Heisenberg uncertainty illustration (pp. 191–193).
- Lorentz-factor/time/length diagrams and graph (pp. 194–195).
- Work-function table for metals (p. 184/185 area).

Question types — verified from pp. 196–198: multiple-choice; conceptual explanations; photon/threshold/photoelectric calculations; de Broglie problems; uncertainty calculations; special-relativity calculations; mass-energy numerical problems.

Prerequisite chapters: **not verified**; Chapters 4–5 are planning dependencies for wave/light context, but the book does not state them as prerequisites.

Skills: explain-quantum; use-E-hf; photoelectric-calculate; relate-f-λ; deBroglie-calculate; interpret-wave-function; apply-uncertainty; compute-Lorentz; analyze-relativity; compute-mass-energy.

## Chapter 7 — الالكترونات الحالة الصلبة (Solid-State Electronics), pp. 199–226

Sections, verified from p. 199:
1-7 مقدمة
2-7 الدارات الالكترونية ومستويات الطاقة
3-7 الموصلات والعوازل وأشباه الموصلات
4-7 حزم الطاقة في المواد الصلبة
5-7 أشباه الموصلات النقية
6-7 أشباه الموصلات المطعمة
7-7 الثنائي pn
8-7 فولتية الانحياز للثنائي pn
9-7 بعض أنواع الترانزستورات
10-7 الترانزستور

Key laws/formulas — planning list based on chapter content, **individual equations to be verified from the exact lesson pages before authoring**:
- Relations among energy levels/bands and conductivity.
- pn-junction forward/reverse bias relationships.
- Diode-current/rectification relations where printed.
- Transistor current/voltage/gain relations where printed.

Units: volt, ampere, ohm, electron-volt and material/semiconductor quantities as printed; exact unit list should be confirmed lesson-by-lesson.

Figures/tables:
- Energy-level/band diagrams (pp. 201–205).
- Pure/doped semiconductor lattice and carrier diagrams (pp. 207–213).
- pn-junction/depletion/forward/reverse-bias figures (pp. 214–219).
- Diode/rectifier application figures and transistor circuit diagrams (pp. 219–225).
- Semiconductor/energy-level tables visible around the chapter.

Question types — verified from pp. 223–226: definitions; compare conductors/insulators/semiconductors; pn-junction concept questions; diode-bias questions; transistor circuit/quantity calculations; interpretation of circuit diagrams.

Prerequisite chapters: **not verified**; basic circuits/electric potential from earlier study are assumed. Chapter 6 is a planning dependency for solid-state band concepts, not an explicit book statement.

Skills: classify-materials; read-energy-bands; distinguish-intrinsic-extrinsic; explain-doping; analyze-pn-junction; compare-biasing; explain-rectification; interpret-transistor; solve-device-problems.

## Chapter 8 — الاطياف الذرية والليزر (Atomic spectra and Laser), pp. 227–254

Sections, verified from p. 227:
1-8 مقدمة.
2-8 مستويات الطاقة وانموذج بور للذرة.
3-8 طيف ذرة الهيدروجين.
4-8 الاطياف.
5-8 انواع الاطياف.
6-8 الاشعة السينية.
7-8 تأثير كومبتن.
8-8 الليزر والميزر.
9-8 خصائص أشعة الليزر.
10-8 آلية عمل الليزر.
11-8 توزيع بولتزمان والتوزيع المعكوس.
12-8 مكونات جهاز الليزر.
13-8 منظومات ومستويات الليزر.
14-8 انواع الليزر.
15-8 بعض تطبيقات الليزر.

Key laws/formulas — planning list, **exact lesson-page verification required before writing**:
- Bohr energy-level relations.
- Hydrogen spectral-series/wavelength relations.
- Photon-energy relations.
- Compton-scattering relation.
- Laser/Boltzmann population relations where printed.

Units: joule, eV, nanometre, metre, hertz, wavelength/frequency units used in spectroscopy/X-ray examples.

Figures/tables:
- Rutherford/Bohr atom figures (pp. 229–231).
- Hydrogen spectrum diagrams/tables (pp. 231–235).
- Continuous/line spectra examples and X-ray figures (pp. 234–239).
- Compton-effect diagrams/graphs (pp. 239–241).
- Laser/maser energy-level and device diagrams (pp. 242–250).
- Laser-type/application images (pp. 248–251).

Question types — verified from pp. 252–254: conceptual spectrum identification; numerical wavelength/frequency/energy problems; Compton calculations; laser principles and properties; system/component identification; application questions.

Prerequisite chapters: **not verified**; Chapter 6 is a planning dependency for photon/quantum energy.

Skills: model-atom; analyze-energy-levels; calculate-spectrum; distinguish-spectra; solve-Xray; apply-Compton; explain-laser; compare-laser-types; interpret-population; identify-components.

## Chapter 9 — الفيزياء النووية (Nuclear physics), pp. 255–282

Sections, verified from p. 255:
1-9 مقدمة.
2-9 تركيب النواة وخصائصها.
3-9 طاقة الربط (الارتباط) النووية.
4-9 الاضمحلال الاشعاعي.
1-4-9 انحلال الفا.
2-4-9 انحلال بيتا.
3-4-9 انحلال كاما.
5-9 التفاعلات النووية.
6-9 الانشطار النووي.
7-9 الاندماج النووي.
8-9 مخاطر وفوائد الاشعاع النووي.

Key laws/formulas — verified/visible in chapter examples, pp. 257–282:
- Nuclear composition uses atomic number Z, mass number A, and neutron number.
- Mass/energy and binding-energy calculations are developed numerically.
- Radioactive-decay equations are developed for α, β, and γ.
- Nuclear reaction-energy calculations are used.
- The chapter also treats fission/fusion energy and radiation effects.
- Exact decay-law/time relations should be checked against the lesson page before authoring each numerical lesson.

Units: atomic mass unit (u), joule, electron-volt/eV, keV/MeV, kilogram, metre, second.

Figures/tables:
- Nuclear composition/models (pp. 257–260).
- Binding-energy/mass-defect diagrams and tables (pp. 260–263).
- Alpha/beta/gamma decay diagrams and decay-chain figures (pp. 264–271).
- Fission/fusion/reactor diagrams (pp. 272–276).
- Radiation-benefit/hazard/application figures (pp. 276–277).

Question types — verified from pp. 278–282: numerical mass-defect and binding-energy problems; identify decay type; balance/interpret nuclear reactions; fission/fusion problems; radiation application and hazard questions.

Prerequisite chapters: **not verified**; Chapter 6 is a planning dependency for mass-energy concepts, not an explicit book statement.

Skills: identify-nucleus; calculate-Z-A-N; mass-defect; binding-energy; classify-decay; balance-nuclear-reaction; compute-reaction-energy; analyze-fission; analyze-fusion; assess-radiation.

## Terminology — Arabic as printed, with English term

The following terms are copied only as short terminology labels from the book's terminology tables. Verified from the cited terminology pages.

### Ch. 1 terminology — verified p. 6
| Arabic | English |
|---|---|
| السعة | Capacitance |
| المتسعة | Capacitor |
| ربط المتسعات على التوالي | Capacitors in series combination |
| ربط المتسعات على التوازي | Capacitors in parallel combination |
| الشحنة الكهربائية | Electric charge |
| المتسعة ذات الصفحتين المتوازيتين | Parallel plates capacitor |
| العازل الكهربائي | Dielectric |
| ثابت السماحية | Permittivity constant |
| المجال الكهربائي | Electric field |
| فرق الجهد الكهربائي | Electric difference potential |
| الطاقة الكامنة الكهربائية | Electric potential energy |
| شحن المتسعة | Charging capacitor |
| انحدار الجهد الكهربائي | Electric potential gradient |
| كثافة الطاقة | Energy density |
| سماحية الفراغ | Vacuum permittivity |
| صدمة كهربائية | Electric shock |
| ثابت العزل الكهربائي | Dielectric constant |
| عازل كهربائي قطبي | Polar Dielectric |
| قوة العزل الكهربائي | Dielectric strength |
| عازل كهربائي غير قطبي | Non polar dielectric |
| السعة المكافئة | Equivalent capacitance |
| السماحية النسبية | Relative permittivity |
| تفريغ المتسعة | Discharging capacitor |

### Ch. 2 terminology — verified p. 46
| Arabic | English |
|---|---|
| الحث الكهرومغناطيسي | Electromagnetic Induction |
| القوة الدافعة الكهربائية | Electromotive Force |
| التيارات المحتثة | Induced Currents |
| الفيض المغناطيسي | Magnetic Flux |
| القوة الدافعة الكهربائية الحركية | Motional emf |
| التيارات الدوامة | Eddy Currents |
| قانون فراداي | Faraday’s Law |
| قانون لنز | Lenz’s Law |
| المولد الكهربائي | Electric Generator |
| المحرك الكهربائي | Electric Motor |
| القوة الدافعة الكهربائية المحتثة | Induced Electromotive Force |
| المجالات الكهربائية المحتثة | Induced Electric Fields |
| الحث الذاتي | Self-Inductance |
| الحث المتبادل | Mutual Induction |
| المحاثات | Inductors |
| كاشفات المعادن | Metal Detectors |
| المجال المغناطيسي | Magnetic Field |
| الشحنات المتحركة | Moving Charges |
| القوة المغناطيسية | Magnetic Force |
| قوة لورنتز | Lorentz Force |
| الطباخ الحثي | Induction Stove |
| اكتشاف فراداي | Faraday’s Discovery |

### Ch. 3 terminology — verified p. 92
التيار المتناوب — Alternating current; التيار المستمر — Direct current; التيار المؤثر — Effective current; جذر معدل مربع التيار — Root mean square current; التيار الآني — Instantaneous current; فرق الجهد الآني — Instantaneous potential difference; فرق الجهد الاعظم — Maximum potential difference; فرق الجهد جيبي الشكل — Sinusoidal potential difference; زاوية الطور — Phase angle; زاوية فرق الطور — Phase difference angle; التردد الزاوي — Angular frequency; التردد — Frequency; المخطط الطوري — Pharos diagram; مقاومة صرف — Pure resistance; محث صرف — Pure inductor; الرادة — Reactance; رادة السعة — Capacitive reactance; رادة الحث — Inductive reactance; القدرة المتوسطة — Average power; القدرة المستهلكة — Dissipated power; الرنين — Resonance; عامل القدرة — Power factor; عامل النوعية — Quality factor.

### Ch. 4 terminology — verified p. 132
تيار الازاحة — Displacement current; مولد ذبذبات — Oscillator; مرسل — Transmitter; مستقبل — Receiver; ثنائي قطب كهربائي — Electric dipole; هوائي — Antenna; دائرة مهتزة — Oscillation circuit; مضخم — Amplifier; تضمين — Modulation; تضمين تماثلي — Analog Modulation; تضمين سعوي — Amplitude Modulation; تضمين ترددي — Frequency Modulation; تضمين طوري — Phase Modulation; موجة ارضية — Ground wave; موجة سماوية — Sky wave; موجة فضائية — Space wave; كشف — Detection.

### Ch. 5 terminology — verified p. 152
تداخل الموجات الضوئية — Interference of light waves; تجربة شقي يونك — Young double Slits Experiment; الشق المزدوج — Double Slit; التداخل بالاغشية الرقيقة — Interference in thin Films; حيود موجات الضوء — Wave Light Diffraction; محزز الحيود — Diffraction grating; استقطاب الضوء — Polarization of light; موجات مستقطبة — Polarized waves; المستقطب — polarizer; المحلل — Analyzer; اتجاهات عشوائية — Random directions; استقطاب الضوء بالانعكاس — Polarization of Light by Reflection; زاوية بروستر — Brewster angle; استنارة الضوء — Scattering of Light.

### Ch. 6 terminology — verified p. 176
الفيزياء الحديثة — Modern physics; الميكانيك الكلاسيكي (التقليدي) — Classical mechanics; الميكانيك الكمي — Quantum mechanics; الالكترونات الضوئية — Photoelectrons; جهد الايقاف (القطع) — Stopping potential; تردد العتبة — Threshold frequency; خلية كهروضوئية — Photocell; مكمأة — Quantized; دالة الموجة — Wave function; احتمالية — Probability; موجات مادية — Matter waves; خواص موجية — Wave properties; خواص جسيمية (دقائقية) — Particle properties; سلوك ثنائي — Dual behavior; طول موجة العتبة — Threshold wavelength; نسبية الزمن — Time Dilation; نسبية الطول (انكماش الطول) — Length Contraction; تكافؤ الكتلة والطاقة — Mass Energy Equivalence; دالة الشغل — Work function; النسبية — Relativity; أطر الاسناد القصورية — Inertial frames of reference; عامل لورنتز — Lorentz factor.

### Ch. 7 terminology — verified p. 200
مستويات الطاقة — Energy Levels; الموصلات — Conductors; العوازل — Insulators; أشباه الموصلات — Semiconductors; حزم الطاقة — Energy Bands; حزمة التوصيل — Conduction Band; حزمة التكافؤ — Valence Band; فجوة الطاقة المحظورة — Forbidden Energy Gap; الاصرة التساهمية — Covalent Bond; الالكترون التكافؤ — Valence Electron; الذرة المانحة — Donor Atom; الذرة القابلة — Acceptor Atom; الزوج الالكتروني-فجوة — Electron-Hole Pair; التشويب — Doping; منطقة الاستنزاف — Depletion Region; الثنائي pn — pn diode; المفصل (الملتحم) — Junction; الانحياز الامامي — Forward Bias; الانحياز العكسي — Reverse Bias; المقوم — rectifier; الثنائي الباعث للضوء — Light-Emitting Diode; الثنائي الضوئي — The Photodiode; الترانزستور — Transistor.

### Ch. 8 terminology — verified p. 228
انموذج بور للذرة — Bohr Model of the Atom; مستويات الطاقة — Energy Levels; مستوى مثار — Excited State; مستوى ارضي — Ground State; طيف ذرة الهيدروجين — Spectrum of Hydrogen Atom; الاطياف — Spectra; الطيف المستمر — Continuous Spectrum; الطيف الخطي — Line Spectrum; الاشعة السينية — X-rays; تأثير كومبتن — Compton Effect; الميـزر — Maser; الليزر — Laser; الامتصاص المستحث — Induced Absorption; الانبعاث التلقائي — Spontaneous emission; الانبعاث المحفز — Stimulated emission; الضخ — Pumping; ليزر الاكسايمر — Excimer Laser; ليزر الحالة الصلبة — Solid-state Laser; توزيع بولتزمان — Boltzmann Distribution; التوزيع المعكوس — Inversion population; منظومة رباعية المستوى — Four-Level system; منظومة ثلاثية المستوى — Three-Level system.

### Ch. 9 terminology — verified p. 256
العدد الذري — atomic number; مضاد النيوترينو — antineutrino; مضاد الالكترون — antielectron; النواة الوليدة (البنت) — daughter nucleus; التفاعل المتسلسل — chain reaction; نصف قطر النواة — radius of nucleus; التفاعل الماص للطاقة — endoergic reaction; التفاعل المصدر للطاقة — exoergic reaction; حجم النواة — size of nucleus; كتلة النواة — mass of nucleus; عدد النيوترونات — neutron number; معدل طاقة الربط النووية لكل نيوكليون — average binding energy per nucleon; القوة النووية — nuclear force; النقص (الفرق) الكتلي — mass defect; دورة (بروتون — بروتون) — (proton-proton) cycle; النواة الأم — parent nucleus; طاقة التفاعل النووي — nuclear reaction energy; النيوترينو — neutrino; العدد الكتلي — mass number; البوزترون — positron; الاشعاع النووي الخلفي الطبيعي — natural background radiation.

## Numbers and symbols

- Digits: the book predominantly prints **Western/Latin digits** in section numbers, page numbers, numeric examples, and formulas (for example 1-1, 2-1, 12V, 20μF, 10⁻⁶); verified from pp. 5–44 and throughout the book.
- Formula/unit typography: formulas are printed with Latin symbols and SI units, with units such as V, C, F, Ω, H, T, Wb, Hz, J, m/s and prefixes such as μ, n, p; verified from pp. 7–16, 47–85, 95–120, and later numerical examples.
- Arabic prose remains RTL while equations, symbols and units visually use Latin notation — verified by inspection of the printed pages. Platform lessons should keep equations/units in LTR spans per the repository spec.

## Skills graph seed

Chapter 1: identify-capacitor; relate-Q-V; calculate-capacitance; analyze-dielectric; combine-series-parallel; calculate-stored-energy; interpret-RC; apply-to-device.
Chapter 2: vector-force; magnetic-force; induce-emf; compute-flux; apply-Faraday; apply-Lenz; analyze-generator; analyze-motor; calculate-inductance; energy-in-inductor; mutual-induction; interpret-application.
Chapter 3: read-sinusoid; convert-f-r-ω; calculate-RMS; calculate-reactance; construct-phasor; calculate-impedance; analyze-phase; compute-power-factor; solve-resonance; use-quality-factor; analyze-parallel-AC.
Chapter 4: describe-EM-wave; relate-c-f-λ; explain-generation; explain-transmitter-receiver; distinguish-detection; compare-modulation; classify-radio-propagation; connect-application.
Chapter 5: explain-interference; apply-Young; solve-fringe-spacing; explain-thin-film; analyze-diffraction; use-grating-equation; distinguish-polarization; apply-Brewster; interpret-scattering.
Chapter 6: explain-quantum; use-E-hf; photoelectric-calculate; relate-f-λ; deBroglie-calculate; interpret-wave-function; apply-uncertainty; compute-Lorentz; analyze-relativity; compute-mass-energy.
Chapter 7: classify-materials; read-energy-bands; distinguish-intrinsic-extrinsic; explain-doping; analyze-pn-junction; compare-biasing; explain-rectification; interpret-transistor; solve-device-problems.
Chapter 8: model-atom; analyze-energy-levels; calculate-spectrum; distinguish-spectra; solve-Xray; apply-Compton; explain-laser; compare-laser-types; interpret-population; identify-components.
Chapter 9: identify-nucleus; calculate-Z-A-N; mass-defect; binding-energy; classify-decay; balance-nuclear-reaction; compute-reaction-energy; analyze-fission; analyze-fusion; assess-radiation.

## Figures, rights, and QA risks

- No book figure is to be copied into a lesson. Any learner-facing diagram must be redrawn or described in the lesson bundle, with a caption, alt text, and source line — required by the repository spec.
- Short terminology labels are retained because the repository spec requires use of the book's Arabic scientific terms; substantive explanations and examples will be rewritten.
- OCR/scan confidence: the attached PDF is visually readable in the rendered pages inspected, but some extracted text contains encoding/OCR corruption. Where extracted text is unreliable, the rendered page image was used; no uncertain text was silently reconstructed.
- Exact equation transcription should be rechecked on the lesson page before each lesson is authored, especially Chapters 7–9.

## Risks and owner questions

1. **Edition/curriculum alignment:** the attached book says 11th edition, 2025/1447; verify that this is the exact edition adopted by the school before owner approval. The printed book evidence is verified, school adoption is not independently verified.
2. **Subsection mapping:** Chapters 4 and 9 contain numbered nested subsections. Confirm whether the platform wants nested subsections as separate lesson nodes or child content under the parent section.
3. **App rendering:** repository spec says the Flutter app may not render custom HTML layout; verify app behaviour before relying on layout for mobile.
4. **Formula renderer decision:** repository spec says no LaTeX renderer is guaranteed. Confirm whether plain-text/Unicode formulas are the required cross-client form.
5. **School skill-graph semantics:** the short skill names above are a proposed seed, not a verified existing school taxonomy; school-skill-graph should normalize them before use.
6. **Rights status:** the owner's rights statement is not independently verified by me; book-rights-safety must clear before any import.
7. **OCR/page extraction:** some PDF text extraction is garbled; page-image inspection should remain the source of truth for ambiguous terms/formulas.
8. **Exact lesson count:** total 113 assumes every numbered nested subsection becomes a learner node; owner confirmation is needed for the platform mapping.

## Ingestion gates

Per BOOK-INGESTION.md, the process must stop at:
- Gate A: structure approval.
- Gate B: rights/safety clearance.
- Gate C: QA approval before any scratch import.

This file is a planning draft only; no live import, publish, merge, or main-branch change is part of this draft.
