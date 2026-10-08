# Native Biology continuation kit

Owner authorized continuing unfinished lessons, retaining the complete HTML/CSS kit and publishing to server/GitHub. Previously completed ch2-01–04 stay unchanged. Text comes from the supplied Biology textbook; no internet imagery or outside scientific facts.

`source-arabic.json` holds each source unit, page, exact Arabic text and explicit activity configurations. `engine.py` and `base-template.py` generate 31 blocks in the fixed kit array/slot order, 22 activities, 13 graded blocks, 12 interactive types, 3 labs, six scenes over 50 seconds with captions, pause, progress and chips. Source assertions check every teaching unit and caption. Latin glossary is omitted consistently with prior Arabic profiles. Comparisons and sorting do not invent chronological sequences.

Run `python3 engine.py all <output-directory>` or select a two-digit lesson number. Drawings are native CSS schematics, not microscopic images. Book figures marked للاطلاع are supplementary and not tested by graded image-identification questions. Prose previews verify layout only, not exercise behavior. The existing production React renderer supplies interactive activities.

Teacher and physical-device review pending. Writing records completion rather than scientific correctness. Server publication must inspect the exact row first, back it up privately and compare its locked baseline before updating. Never commit private row backups or credentials.
