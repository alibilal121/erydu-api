# Educational content and public distribution

Maintainer decision (13 December 2026): retain original educational content, including Iraqi sixth scientific/preparatory curriculum, language lessons, exercises, vocabulary, scientific simulations, assessments and educational numeric values. Do not remove numbers that carry educational meaning.

## Data boundaries

- Preserve original lesson text, question/answer pairs, educational media references, curriculum hierarchy and non-personal identifiers.
- Never include learner or staff records, emails, personal phone numbers, authentication data, payments, private messages, operational logs, deployment settings or production service credentials.
- Use local, independently configured services in a future public source distribution. Do not expose production endpoints or operational configuration. Keep configuration templates distinct from real configuration.
- Retain public project URL https://erydu.com for the demonstration.
- Original educational materials are intended for sharing; separate third-party textbook scans, recordings, fonts and other assets still need documented redistribution rights.
- A checked-in SQL migration is executable code, not automatically a safe data export. Review statements and literals before including it; never execute an unreviewed seed on production.

## Current status

A separate private review copy of 23 tracked educational files (20,653,685 bytes) was prepared and verified byte-for-byte against Git using SHA-256. Gitleaks reported zero findings and the email-pattern check reported no matches. It contains school seeds, language stories, level-two language content, English A2 content and sixth-grade biology materials. Some migrations also define learner-progress or review tables; these must be separated from distributable educational data before release. No migration was executed. This is not a production database export. No production data has been deleted or modified. Full educational database export and verification remain incomplete.

Public release requires a new clean-history distribution, explicit review of educational content and privacy, and a successful clean build. A zero-finding secret scan alone cannot establish that personal data or third-party material is absent.
