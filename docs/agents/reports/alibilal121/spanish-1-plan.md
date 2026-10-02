# Proposal: Spanish 1 (A1) Course Plan

Status: proposal
Repository: alibilal121/erydu-api
Branch: agent/alibilal121/spanish-1-course
Scope: Spanish A1 only. A2-C2 are out of scope for this proposal.

## Level and framework

The course targets CEFR/MCER A1 and uses the Instituto Cervantes Plan Curricular / Niveles de Referencia para el Español (PCIC/NRE) as the Spanish-specific curricular reference. DELE A1 is used as an assessment/reference target, not as copied exam content.

A1 learner outcome: handle very basic personal information and everyday interactions, understand familiar words and simple phrases when spoken clearly, read short simple texts, and produce simple memorized/controlled language for immediate needs.

This is an original Daybook course proposal. It does not reproduce textbook lessons, DELE exam items, or verbatim copyrighted source material.

## Course architecture

- Proposal: 12 thematic units.
- Proposal: 4 lessons per unit = 48 lessons.
- Proposal: 504 exercises total after live-course QA.
- Proposal: 144 vocabulary items.
- Proposal: 12 unit guidebooks.
- Proposal: mixed practice across multiple choice, fill-blank, matching, listening, speaking, word order, true/false, and sentence building.
- Proposal: checkpoint lesson at the end of every unit.
- Proposal: all lessons contain exercises and the published live build passed structural QA.
- Proposal: course name: Spanish A1 — Acceso.
- Proposal: course ID: spanish-explorer.

## Unit and lesson list

### Unit 1 — Hola y mucho gusto
1. Saludos básicos
2. Presentarse
3. Tú y usted
4. Repaso de saludos

Focus: greetings, introductions, courtesy, name questions, informal/formal address.

### Unit 2 — Información personal
1. Edad
2. Teléfono
3. País y ciudad
4. Correo electrónico

Focus: age, numbers, phone numbers, email, country/city, ser/tener.

### Unit 3 — Familia y personas
1. Mi familia
2. Hermanos
3. Describir personas
4. Repaso familiar

Focus: family relationships, tener, possessives, singular/plural, basic adjectives.

### Unit 4 — La vida diaria
1. Por la mañana
2. Trabajo y estudio
3. Frecuencia
4. Rutina completa

Focus: routine verbs, present tense, time expressions, frequency, word order.

### Unit 5 — Mi casa
1. Habitaciones
2. La mesa
3. Aquí y allí
4. Mi casa

Focus: rooms, furniture, hay/estar, location expressions, articles.

### Unit 6 — Comida y café
1. Pedir una bebida
2. Hablar de gustos
3. Una comida sencilla
4. En el café

Focus: food/drink, quiero, me gusta, polite requests, meals, menu interaction.

### Unit 7 — La ciudad y las direcciones
1. Preguntar dónde
2. A la derecha
3. Cerca y lejos
4. Moverse por la ciudad

Focus: places in town, asking where, directions, cerca/lejos, practical movement.

### Unit 8 — Compras y ropa
1. Elegir una prenda
2. Preguntar el precio
3. La talla
4. Colores y precio

Focus: clothing, prices, colors, sizes, adjective agreement, shopping language.

### Unit 9 — Tiempo libre y planes
1. Aficiones
2. Invitar a alguien
3. Habilidad
4. Plan

Focus: hobbies, invitations, gustar, querer, poder, ir a + infinitive, weekend plans.

### Unit 10 — Salud y necesidades
1. Síntomas
2. Pedir ayuda
3. En la farmacia
4. Hablar con el médico

Focus: basic symptoms, me duele, necesitar, asking for help, pharmacy/doctor situations.

### Unit 11 — Viajes y situaciones reales
1. En el hotel
2. En la estación
3. Encontrar la salida
4. Viajar mañana

Focus: reservations, tickets, passport, hotel/station/airport language, practical travel needs.

### Unit 12 — Repaso A1 y situaciones reales
1. Presentación A1
2. Vida diaria A1
3. Necesidades A1
4. Situación final

Focus: interleaved A1 retrieval, porque/pero/también, sequencing, asking for repetition, integrated scenarios.

## Skills taught

### Listening
Proposal: recognize familiar greetings, names, personal details, places, prices, routines, food, travel and health phrases when spoken clearly.
Proposal: identify key words in short A1 utterances.
Proposal: distinguish closely related everyday phrases through repeated listening practice.

### Speaking
Proposal: reproduce short personal and everyday phrases.
Proposal: introduce oneself, state origin/age, ask simple questions, order food, ask directions, shop, describe needs and handle basic travel interactions.
Proposal: use the speaking exercise type for controlled production and pronunciation practice.

### Reading
Proposal: interpret short, familiar words and simple everyday sentences.
Proposal: connect menus, signs, basic travel language, personal information and simple descriptions to meaning through exercise contexts.

### Writing / controlled production
Proposal: produce short sentences using modelled A1 patterns.
Proposal: practise sentence order, verbs, articles, pronouns, adjectives and common connectors through word-order, fill-blank and sentence-builder activities.

### Grammar
Proposal: ser, tener, hay, estar, common present-tense verbs, gustar, querer, poder, ir a + infinitive, basic adjective agreement, articles, possessives, questions, negation, location expressions, porque/pero/también and simple sequencing.

### Vocabulary and functions
Proposal: personal identity, family, home, routine, food, city, shopping, leisure, health, travel and practical service interactions.

### Learning design
Proposal: spaced/retrieval-style repetition across units.
Proposal: interleaving of previously learned vocabulary with new material.
Proposal: multimodal practice where listening and speaking support the same target language.
Proposal: checkpoint lesson at each unit boundary.

## Audio proposal

Proposal: Spanish (Spain) voice target (es-ES) for consistency across the A1 course.
Proposal: current live build contains 192 course audio files: 144 vocabulary recordings and 48 lesson-phrase recordings.
Proposal: current files are MP3, approximately 24 kHz, mono, 64 kbps.
Proposal: every listening exercise in the live build has a non-empty audio URL, and all checked audio references resolve to files.
Proposal: no audio binaries are included in this GitHub PR.
Proposal: current live audio was generated through a Google Translate TTS endpoint because the attempted Microsoft Edge neural endpoint returned HTTP 403 from the server. Long-term production audio rights/service suitability remain a review item.
Proposal: a higher-end licensed neural TTS provider should replace the current source before treating the audio layer as final production master audio.

## Sources and licence / rights status

| Source | Use in proposal | Rights / licence status |
|---|---|---|
| Council of Europe — CEFR | Level descriptors and A1 proficiency framework | Copyright © Council of Europe. The Council states that citing is permitted, while reproduction/republication/translation of publication material may require permission. This proposal does not reproduce CEFR text verbatim. |
| Instituto Cervantes — Plan Curricular / NRE | Spanish-specific curriculum scope: grammar, pronunciation, functions, discourse, notions, culture and learning categories | Instituto Cervantes content is protected by intellectual-property rights; the institute's legal notices state that access does not grant reproduction/distribution rights. Used here as a curriculum reference; no source text is copied into the course. |
| Instituto Cervantes — DELE | Assessment/reference target for A1 | DELE service/exam content is protected by Instituto Cervantes terms. This proposal does not include or reproduce DELE exam items. |
| Instituto Cervantes Vienna — Niveles y manuales | External textbook/reference check for real-world A1 sequencing | The page identifies Aula internacional Plus A1 (ISBN 978-3-12-515811-5) for A1.1/A1.2. The textbook is a commercial copyrighted work and is reference-only here; no textbook lessons or pages are copied. |
| Daybook Spanish A1 content | Learner-facing course draft | Original proposal content authored for Daybook. No third-party textbook or exam content is intentionally reproduced. |
| Current live TTS audio | Audio references in the live course | Generated from an online TTS endpoint; service/licensing and long-term redistribution suitability are not fully verified in this proposal. |

Official references:
- CEFR: https://www.coe.int/en/web/common-european-framework-reference-languages/cefr
- Council of Europe copyright/licensing: https://www.coe.int/it/web/portal/copyright-licensing-permissions
- Instituto Cervantes PCIC/NRE: https://cvc.cervantes.es/ensenanza/biblioteca_ele/plan_curricular/indice.htm
- Instituto Cervantes PCIC introduction: https://cvc.cervantes.es/ensenanza/biblioteca_ele/plan_curricular/introduccion.htm
- DELE: https://examenes.cervantes.es/es/dele
- Instituto Cervantes Vienna levels/materials: https://viena.cervantes.es/es/cursos/niveles_y_materiales.htm

## Verification performed

Proposal data was derived from the finished live Spanish A1 course rather than manually retyped. Live structural checks reported:
- 12 units.
- 48 lessons.
- 504 exercises.
- 144 vocabulary records.
- 12 guidebooks.
- 10–12 exercises per lesson.
- 0 empty lessons.
- 0 listening exercises missing audio URLs.
- Word-order and sentence-builder records passed the data-shape check.
- Course publication state was verified after final QA.

## Not verified

Proposal: this documentation does not claim a human pedagogical review, CEFR certification, DELE endorsement, textbook publisher endorsement, or legal clearance.
Proposal: this documentation does not claim that the current TTS voice is a licensed commercial master suitable for unrestricted redistribution.
Proposal: this GitHub draft is documentation/data for review; it does not by itself change the live course database.
