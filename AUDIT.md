# Study Hub audit

## Repository and current product

- **Stack:** FastAPI/Python API, a vanilla JavaScript single-page interface, HTML/CSS, JSON content, and Vercel's Python runtime.
- **Content storage:** `app/content.json` keeps the ten lecture summaries, short explanations, takeaways, concepts, three multiple-choice questions per lecture, and a 29-term glossary in one JSON file. The original, image-based lecture PDFs are local and git-ignored.
- **Overview:** shows four featured lecture cards, content counts, and links to the library, practice, and exam.
- **Lecture library:** filters cards by their title, category, week, and short summary.
- **Lecture notes:** one short explanation, three takeaways, key concepts, and a link to a quiz.
- **Practice quiz:** samples up to five single-answer questions from a selected lecture or the mixed bank; answers and explanations appear after submission.
- **Mock exam:** samples up to 20 multiple-choice questions. It has no timer, navigation, flags, practical tasks, or exam analytics.
- **Glossary:** searches terms and definitions; entries do not yet include examples, contrast links, or self-test mode.
- **Progress/settings:** no accounts or server-side persistence; local study history, weak spots, streaks, and settings are not implemented.

## Lecture coverage gaps

Status describes coverage in the app before the exam-prep rebuild: **Shallow** means a brief mention or a small number of introductory questions; **Missing** means the listed application, detail, or practice is absent.

| Module/source deck | Current coverage | Missing or shallow concepts from the requested checklist |
|---|---|---|
| M1 · Week 1 · `IT_Management_Foundations.pdf` (15 slides) | Shallow | Full four-area/value model; all six manager responsibilities; strategic/tactical/operational examples; specialist-versus-manager decisions; diagnose-before-tools steps applied to the 50-employee case; vocabulary with examples. |
| M2 · Week 2 · `Architecting_IT_Accountability.pdf` (14 slides) | Shallow | Role-by-role responsibilities; project manager versus team lead; centralized/decentralized/hybrid trade-offs and selection factors; applied RACI with one accountable owner. |
| M3 · Week 3 · `IT_Strategy_and_Governance (1).pdf` (20 slides) | Shallow | Business-goal cascade, measurable outcomes, value/effort quadrants, all prioritization criteria, decision-right lifecycle, and a worked Smart University budget/decision case. |
| M4 · Week 4 · `IT_Infrastructure_Strategy.pdf` (20 slides) | Shallow | Complete infrastructure stack; deployment-model trade-offs; redundancy versus backups; ongoing TCO and elasticity; shared security responsibilities; weighted-matrix calculation and interpretation. |
| M5 · Week 5 · `IT_Project_Management_Fundamentals.pdf` (15 slides) | Shallow | Charter fields, scope boundaries, stakeholders/sponsor/deliverables, constraint trade-offs, risk response, predictive/adaptive comparison, WBS decomposition, and clear owned task-board items. |
| M6 · Week 6 · `Agile_Scrum_and_Kanban.pdf` (14 slides) | Shallow | Scrum accountabilities, events, artifacts, capacity-based planning and Sprint Goal; Kanban flow, WIP limits, bottlenecks, and context-based Scrum/Kanban selection. |
| M7 · Week 8 · `8 week.pdf` (12 slides) | Shallow | User/customer and service value; ticket fields and incident→problem→change lifecycle; Impact×Urgency matrix; both distinct illustrative SLA tables; workflow/escalation and service-management practices. |
| M8 · Week 9 · `IT Risk and Information Security Management.pdf` (14 slides) | Shallow | Likelihood/impact scales, correctly labeled 5×5 and 3×3 bands, risk-register fields, risk responses and control types, inherent/residual comparison, and the retailer case. |
| M9 · Week 10 · `IT_Team_Orchestration.pdf` (15 slides) | Shallow | Applied RACI/communication plans, supported delegation, structured conflict steps, motivation and psychological safety, actionable feedback, remote-team mitigations, and outage simulation. |
| M10 · Week 11 · `IT_Performance_Management.pdf` (15 slides) | Shallow | Response/resolution and SLA-compliance calculations; complete SLA blueprint; breach follow-up; CapEx/OpEx and cost classifications; TCO and break-even; variance; corrected spreadsheet formula and budget order. |

The provided decks cover Weeks 1-6 and 8-11. **Week 7 and material after Week 11 were not provided**; do not infer missing lecture content.

## Source review

All ten PDFs were OCR'd locally with Apple Vision because their slide pages are images and PDF text extraction returned no text. The source outline and relevant slide details were reviewed before expanding notes. Source tags on the new study sections identify the module, week, and slide range.
