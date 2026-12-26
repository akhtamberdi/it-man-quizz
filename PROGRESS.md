# Exam-prep rebuild progress

Updated: 2026-12-26

## Completed phases

### 1. Audit and gap table

- Read the existing FastAPI/vanilla-JavaScript app, JSON content, API, tests, and deployment configuration.
- OCR'd all 10 local image-based lecture decks with Apple Vision: 154 slides total.
- Added `AUDIT.md` with the current stack, page behavior, and a module-by-module present/shallow/missing table.
- Recorded that the supplied course materials cover Weeks 1-6 and 8-11; Week 7 materials were not provided.

### 2. Slide-sourced module guides

- Added structured, Pydantic-validated guides for all 10 modules in `app/study_guides.json`.
- Each guide includes a 60-second summary, source-tagged notes, memorization points, worked examples, confusing pairs, exam traps, and self-explanation prompts with hidden model answers.
- Added source references to every guide section and a warning that Week 8 and Week 11 illustrative SLA targets differ.
- Updated lecture pages to render the full guide and added a Week 7 coverage notice.
- Calculation examples are checked in automated tests.

## Remaining phases

### 3. Question bank and quiz engine

- Current bank is still the original 30 single-answer multiple-choice questions (three per module).
- Create at least 40 distinct tagged questions per module plus 60 cross-module questions, meeting the requested difficulty mix and question-type variety.
- Include per-option rationales, calculation tolerance, partial-credit multi-select, ordering/matching/classification, case sets, and rubrics for short answers.
- Randomize safely and validate counts, answer keys, source references, explanations, tags, duplicates, and calculations.

### 4. Mock exams and analytics

- Current exam remains a randomized 20-question set without a timer or practical section.
- Add three fixed exams and adjustable randomized exams with theory and practical parts, timer, navigator, flags, and auto-submit.
- Add module/difficulty/concept results, time-per-question, and links to targeted revision.
- State clearly that the real final format is unknown.

### 5. Study experience and progress

- Redesign the dashboard as the requested command center, including user-set exam date, readiness, module status, weak concepts, and module connections.
- Add light/dark themes, keyboard command palette, accessible diagrams, and non-interruptive mastery/streak indicators.
- Add resilient localStorage progress/settings with export, import, reset, and deep links.
- Implement weak-spots repetition, flashcards, printable cram sheet, 7-day/1-day plans, and the oral defense trainer.
- Extend glossary entries with examples, contrast links, filtering, and self-test mode.

### 6. Interactive labs

- Build the nine requested labs: help-desk triage, RACI builder, risk heat map, SLA/availability calculator, TCO comparer, weighted decision matrix, Kanban board, Smart University budget game, and incident-commander simulation.
- Ensure tap/keyboard operation as well as pointer interaction.

### 7. Release validation

- Run content-integrity and calculation checks, API tests, and desktop/mobile UI checks for both themes.
- Check browser console errors and production deployment after each release.
- Report completed question counts and difficulty mix, plus any remaining work.

## Current checkpoint

The original API, glossary, quizzes, and mock exam remain available. No placeholder questions or labs were added. The next implementation phase is the tagged question bank and quiz engine.
