# Approved chapter 2 classification and ground-tissue profile

Owner approval: 2026-10-08, “Ok I agree now go ahead and do them”, in response to the request to extend the meristem profile for classification and ground tissues, preserving videos, labs, Arabic content and activities. Publication follows the owner's explicit ongoing server-publication instructions for the next Biology lessons.

Scope: ch2-03, page 52 classification heading and table 2-1; ch2-04, pages 55–56 ending before epidermis, plus the ground-tissue row of referenced table 2-3 on page 58.

Keep the original common rules and reference files unchanged. Copy the prior chapter2 generator as base-template.py, with its original reference imports, typography, scoped CSS, timeline windows, pause, captions, progress and chips. gen.py fills topic-specific content and provides CSS diagrams for the three ground tissues and two sclerenchyma subtypes. No external illustrations, scripts in lesson layouts or additional scientific sources.

Keep 31 blocks in the exact reference array and slot order, 22 activities, 13 graded blocks, three independent-details labs, six 50-second video scenes, five concept cards, four concept/role cards, and three comparative states. Comparative states are explicitly NOT chronological transformations between tissue types. The four ground-tissue cards are concepts, not four invented functions or four tissue types. Sorting tests book heading order only.

Question facts come from the stated book pages. Every graded question names its source page. Drawings 2-2, 2-3 and 2-4 remain labelled للاطلاع; no graded visual-identification questions. Arabic lesson content follows the approved kit's Arabic-only requirement; printed Latin glosses are omitted. Book teaching paragraphs and table cells are transcribed in source-arabic.json and checked for inclusion; interface wording and interactive question transformations follow the kit.

Writing allows 2,400 characters, a minimum of 30 and six rows so the requested comparison fits. The writing renderer records completion and shows a model answer; it does not judge scientific correctness.

Generation: python3 gen.py 03 <outdir> / python3 gen.py 04 <outdir>. Mechanical gates: original ../tools/gates.py <lesson.json> bio (or the original kit tools path). React student-reader previews are separate from the standalone prose/diagram HTML previews.

Teacher science/art approval and physical-phone review: NOT DONE. Browser viewport checks are not physical-device review. This profile approval must not be described as teacher review.
