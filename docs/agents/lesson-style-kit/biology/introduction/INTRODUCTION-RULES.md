# Biology Introduction — approved extension

Owner approval on 2026-10-08: “Yes — add an introduction template”.

This is Type I for the page-50 tissues introduction. Existing Type S and the original 36-file kit remain unchanged. Common typography, allowed HTML/attributes, Arabic-only content, own-word book coverage and publishing safeguards apply.

Fixed order: p_intro, p_single, p_many, p_cells, c_definition, p_histology, p_summary. Six paragraph blocks and one info callout; 0 exercises, 0 labs, 0 videos, 0 new art. Hero, three objectives, four numbered sections. CSS rules are copied from the reference; unused diagram rules are omitted. Mobile title and metadata rules are copied unchanged.

Scope: single-cell examples, specialized cells/tissues/organs, tissue coordination, varied cells, intercellular material, tissue definition, histology. No page-51 plant-tissue content.

Generate: python3 gen.py <output-directory>
Audit: node audit-introduction.js <lesson.json>
Mechanical gates: python3 gates.py <lesson.json> bio

The introduction audits replace only the Type-S block/order/exercise expectations and general gold-lesson minimum interaction requirements. They retain safety/schema/style/text checks. The unchanged platform audit reports two expected quality-bar failures (7<12 blocks, 0<6 interactive types); its platform-validator portion reports no errors. This does not claim the original Type-S audit passes.

Before publication: owner reviews the introduction preview and explicitly authorizes this lesson to be published; take a database backup. Teacher review and real phone/app spot-check remain separate.
