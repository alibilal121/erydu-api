# Grade 7 Science structure draft — proposal

Status: proposal
Agent: school-curriculum-architect
Scope: Grade 7 / الأول المتوسط, Intermediate/Middle band, Science / العلوم
Source baseline: current repository seed inventory in `docs/agents/reports/school-curriculum-architect/current-state.md`.
Reason selected: Grade 7 Science is assigned in the current seed but still uses the generic four-unit fallback, making it the largest obvious subject-level curriculum gap in the current-state report.
Live data: not verified. This draft does not change school data.

## Bundle rows

| status | stage_en | stage_ar | grade | grade_title_en | grade_title_ar | subject_code | subject_en | subject_ar | term | term_title_en | term_title_ar | unit | unit_title_en | unit_title_ar | lesson_title_en | lesson_title_ar | aim | skills |
|---|---|---|---:|---|---|---|---|---|---:|---|---|---:|---|---|---|---|---|---|
| proposal | Intermediate | المتوسط | 7 | Grade 7 | الأول المتوسط | science | Science | العلوم | 1 | Term 1 | الفصل الأول | 1 | Scientific Inquiry & Measurement | الاستقصاء العلمي والقياس | Asking Questions, Measuring, and Recording Evidence | طرح الأسئلة والقياس وتسجيل الأدلة | Build a reliable foundation for asking testable questions, measuring safely, and recording evidence. | scientific_questioning; measurement; evidence_recording |
| proposal | Intermediate | المتوسط | 7 | Grade 7 | الأول المتوسط | science | Science | العلوم | 1 | Term 1 | الفصل الأول | 2 | Matter & Its Properties | المادة وخصائصها | Classifying Matter by Observable Properties | تصنيف المادة بحسب خصائصها الظاهرة | Distinguish substances and mixtures using observable and measurable properties. | classification; observation; properties_of_matter |
| proposal | Intermediate | المتوسط | 7 | Grade 7 | الأول المتوسط | science | Science | العلوم | 1 | Term 1 | الفصل الأول | 3 | Particles & Changes of State | الجسيمات وتغيرات الحالة | Explaining Changes of State | تفسير تغيرات الحالة | Use a particle model to explain melting, freezing, evaporation, and condensation. | particle_model; cause_effect; scientific_explanation |
| proposal | Intermediate | المتوسط | 7 | Grade 7 | الأول المتوسط | science | Science | العلوم | 1 | Term 1 | الفصل الأول | 4 | Forces & Motion | القوى والحركة | Describing Motion and Forces | وصف الحركة والقوى | Relate motion to forces and represent simple observations with measurements. | motion; force; data_interpretation |
| proposal | Intermediate | المتوسط | 7 | Grade 7 | الأول المتوسط | science | Science | العلوم | 1 | Term 1 | الفصل الأول | 5 | Energy Transfer | انتقال الطاقة | Tracking Energy Changes | تتبع تغيرات الطاقة | Identify common forms of energy and describe transfers in familiar systems. | energy_forms; energy_transfer; systems_thinking |
| proposal | Intermediate | المتوسط | 7 | Grade 7 | الأول المتوسط | science | Science | العلوم | 1 | Term 1 | الفصل الأول | 6 | Earth Materials & Resources | مواد الأرض ومواردها | Investigating Earth Materials | استقصاء مواد الأرض | Connect common Earth materials with their properties, uses, and responsible resource use. | earth_materials; evidence; resource_stewardship |
| proposal | Intermediate | المتوسط | 7 | Grade 7 | الأول المتوسط | science | Science | العلوم | 2 | Term 2 | الفصل الثاني | 7 | Cells & Organization of Life | الخلايا وتنظيم الحياة | Seeing Cells as Units of Life | فهم الخلايا كوحدات للحياة | Explain that cells are basic units of living things and compare simple cell structures. | cell_structure; comparison; biological_models |
| proposal | Intermediate | المتوسط | 7 | Grade 7 | الأول المتوسط | science | Science | العلوم | 2 | Term 2 | الفصل الثاني | 8 | Human Body Systems | أجهزة جسم الإنسان | Connecting Body Systems | الربط بين أجهزة جسم الإنسان | Describe how major body systems work together to maintain basic life functions. | body_systems; systems_thinking; structure_function |
| proposal | Intermediate | المتوسط | 7 | Grade 7 | الأول المتوسط | science | Science | العلوم | 2 | Term 2 | الفصل الثاني | 9 | Ecosystems & Interdependence | الأنظمة البيئية والاعتماد المتبادل | Mapping Ecosystem Relationships | تمثيل العلاقات في النظام البيئي | Model relationships among organisms, resources, and environmental conditions. | ecosystems; interdependence; modeling |
| proposal | Intermediate | المتوسط | 7 | Grade 7 | الأول المتوسط | science | Science | العلوم | 2 | Term 2 | الفصل الثاني | 10 | Earth, Sun & Moon | الأرض والشمس والقمر | Modeling Earth-Space Patterns | نمذجة أنماط الأرض والفضاء | Use models to explain observable patterns involving Earth, the Sun, and the Moon. | earth_space; modeling; pattern_recognition |
| proposal | Intermediate | المتوسط | 7 | Grade 7 | الأول المتوسط | science | Science | العلوم | 2 | Term 2 | الفصل الثاني | 11 | Weather & Climate | الطقس والمناخ | Comparing Weather Data | مقارنة بيانات الطقس | Interpret simple weather records and distinguish short-term weather from longer-term climate patterns. | data_interpretation; patterns; weather_climate |
| proposal | Intermediate | المتوسط | 7 | Grade 7 | الأول المتوسط | science | Science | العلوم | 2 | Term 2 | الفصل الثاني | 12 | Environment & Sustainable Use | البيئة والاستخدام المستدام | Evaluating Human Impact | تقييم أثر الإنسان | Evaluate simple human impacts on environments and propose evidence-based stewardship actions. | human_impact; evidence_based_reasoning; stewardship |

## Numbering and import conventions

- All rows are explicitly marked `proposal`; none represent published or imported school data.
- Grade numbering follows the existing 1–12 scheme; Grade 7 is `الأول المتوسط`.
- Terms remain `term1` and `term2`, matching the existing seed convention.
- Unit numbering is contiguous 1–12 across the subject draft. If the importer requires term-local unit ranks, map units 1–6 to ranks 1–6 in Term 1 and 7–12 to ranks 1–6 in Term 2; this is a proposal and must be checked against the actual import contract before loading.
- One lesson is proposed per unit only to keep the draft structurally complete; lesson content is not authored here.
- No official skill IDs were found in the available school-skill-graph report location, so the skills above are proposed stable names, not verified IDs.
- Arabic titles are original curriculum labels drafted for this proposal, not copied from a national curriculum or textbook.

## Review gates

- School QA review is required before this draft counts as complete.
- school-skill-graph review is required for the proposed skills.
- Owner approval/go is required before any import or publication.
- Live curriculum state, existing lesson inventory, and import execution are not verified.
