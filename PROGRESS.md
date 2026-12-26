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

- Expanded the bank to 330 source-tagged single-answer questions (33 per lecture); lecture quizzes offer 30 at a time.
- Quiz pages show one question at a time with a navigator. Practice quizzes reveal feedback immediately after each answer; mock exams reveal it at end-of-test review.
- Mobile quiz controls use larger touch targets and a horizontal question navigator. Finishing grades only answered questions and reviews only those answers.
- Remaining: build the broader 460+ tagged bank, varied question types, per-option rationales, calculation tolerance, partial credit, case sets, and short-answer rubrics.

### 4. Mock exams and analytics

- The randomized 20-question exam now samples across all ten lectures, guaranteeing at least one question from each topic; the minimum exam size is ten.
- Remaining: add fixed exams, timer, practical sections, flags/auto-submit, detailed analytics, and targeted revision links.
- State clearly that the real final format is unknown.

### 5. Study experience and progress

- Enlarged the interface and reading typography; added two accessible SVG diagrams to every lecture guide. Mobile quiz pages have larger answer targets and no page-level horizontal overflow.
- Remaining: complete the dashboard, themes, local progress/settings, weak-spots practice, flashcards, study plans, and the rest of the learning tools below.
- Redesign the dashboard as the requested command center, including user-set exam date, readiness, module status, weak concepts, and module connections.
- Add light/dark themes, keyboard command palette, and non-interruptive mastery/streak indicators.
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

The lecture guide improvements, larger type scale, visual diagrams, one-question quiz navigation, immediate practice feedback, and all-topic mock exam coverage are implemented. The question bank currently has 330 questions (33 per lecture); the broader question-type and analytics requirements remain unfinished.
