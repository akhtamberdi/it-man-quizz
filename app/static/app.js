const appRoot = document.querySelector("#app");
const sectionLabel = document.querySelector("#current-section");
const state = {
  lectures: [],
  view: "home",
  quiz: null,
  graded: null,
  questionIndex: 0,
  resultQuestionIds: [],
  feedbackByQuestion: {},
  checkingAnswers: {},
  lecture: null,
};

const viewLabels = {
  home: "Overview",
  lectures: "Lecture library",
  study: "Lecture notes",
  practice: "Practice quiz",
  exam: "Mock exam",
  glossary: "Glossary",
};

const lessonDiagrams = {
  foundations: [
    { title: "Four parts create business value", kind: "cards", items: ["People", "Technology", "Processes", "Business needs", "Business value"], caption: "Technology works best when it fits the people, processes, and goals around it." },
    { title: "A manager’s decision path", kind: "flow", items: ["Understand the need", "Check impact and risk", "Prioritize", "Choose a response", "Review the value"], caption: "Diagnose before choosing a tool or spending money." },
  ],
  accountability: [
    { title: "Roles have different accountabilities", kind: "cards", items: ["CIO · strategy and investment", "CTO · technology direction", "Project manager · delivery", "Team lead · daily coordination"], caption: "The organization’s structure should make ownership visible." },
    { title: "Make ownership explicit with RACI", kind: "flow", items: ["Define the activity", "Name who performs it", "Assign one owner", "Share advice and updates"], caption: "Responsible does the work; Accountable owns the outcome." },
  ],
  "strategy-governance": [
    { title: "Turn goals into measurable outcomes", kind: "flow", items: ["Business goal", "IT goal", "Initiative", "Measure", "Business result"], caption: "Each step should connect back to the goal it supports." },
    { title: "Strategy and governance answer different questions", kind: "cards", items: ["Strategy · what and why", "Governance · who and how", "Portfolio · what comes first", "Measures · did value arrive?"], caption: "Clear decision rights help investments stay aligned." },
  ],
  infrastructure: [
    { title: "Think in service layers", kind: "flow", items: ["User devices", "Network", "Compute and storage", "Platform and software", "Service"], caption: "Security, monitoring, and backup support every layer." },
    { title: "Compare options with weighted criteria", kind: "cards", items: ["Availability · 30%", "Cost · 25%", "Scalability · 25%", "Security · 20%"], caption: "Score each option against the same criteria and weights." },
  ],
  "project-management": [
    { title: "A project moves from definition to delivery", kind: "flow", items: ["Charter the work", "Plan scope and risks", "Build the deliverable", "Check constraints", "Close and learn"], caption: "A project is temporary work that creates a unique result." },
    { title: "Project constraints affect each other", kind: "cards", items: ["Scope", "Time", "Cost", "Quality"], caption: "Changing one constraint can affect the others." },
  ],
  agile: [
    { title: "Agile uses short feedback loops", kind: "flow", items: ["Select useful work", "Build an increment", "Get feedback", "Adapt priorities"], caption: "Repeat the cycle to deliver value and learn." },
    { title: "Kanban makes flow visible", kind: "flow", items: ["To do", "In progress · WIP limit", "Review", "Done"], caption: "A crowded stage can reveal a bottleneck." },
  ],
  itsm: [
    { title: "A support ticket follows a clear path", kind: "flow", items: ["Report", "Classify", "Prioritize", "Respond and restore", "Review"], caption: "Keep the user informed while work moves through the process." },
    { title: "Classify before you act", kind: "cards", items: ["Incident · service disruption", "Request · standard need", "Problem · underlying cause", "Change · planned modification"], caption: "Different ticket types need different handling." },
  ],
  "risk-security": [
    { title: "Reason from a threat to a treatment", kind: "flow", items: ["Threat", "Vulnerability", "Risk to an objective", "Control", "Residual risk"], caption: "Controls reduce likelihood, impact, or both." },
    { title: "The CIA security objectives", kind: "cards", items: ["Confidentiality", "Integrity", "Availability"], caption: "A control should protect the objective at risk." },
  ],
  "team-orchestration": [
    { title: "Coordinate work with clear ownership", kind: "flow", items: ["Agree on the outcome", "Assign an owner", "Share the right update", "Escalate when needed"], caption: "Use a defined channel, owner, and escalation path." },
    { title: "A useful message answers five questions", kind: "cards", items: ["Who needs it?", "What do they need to know?", "When?", "Which channel?", "Who sends it?"], caption: "Match communication to the audience and urgency." },
  ],
  performance: [
    { title: "Measure, compare, improve", kind: "flow", items: ["Business goal", "Choose a KPI", "Measure consistently", "Compare with target", "Improve the service"], caption: "A useful measure supports a decision, not just a report." },
    { title: "Availability calculation", kind: "flow", items: ["Scheduled time", "Subtract counted downtime", "Divide by scheduled time", "Multiply by 100", "Availability %"], caption: "Define the period and what downtime counts before comparing results." },
  ],
};

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[char]);
}

function wrapSvgLabel(label, maxLength = 19) {
  const words = label.split(/\s+/);
  const lines = [];
  let line = "";
  for (const word of words) {
    if (line && `${line} ${word}`.length > maxLength) {
      lines.push(line);
      line = word;
    } else {
      line = line ? `${line} ${word}` : word;
    }
  }
  if (line) lines.push(line);
  return lines.slice(0, 3);
}

function renderLessonDiagram(lectureId, diagram, index, source) {
  const markerId = `arrow-${lectureId}-${index}`;
  const isFlow = diagram.kind === "flow";
  const nodeWidth = isFlow ? 170 : 460;
  const nodeHeight = 82;
  const columns = isFlow ? diagram.items.length : 2;
  const gap = isFlow ? (1000 - 44 - nodeWidth * diagram.items.length) / Math.max(1, diagram.items.length - 1) : 18;
  const positions = diagram.items.map((_, itemIndex) => isFlow
    ? 22 + itemIndex * (nodeWidth + gap)
    : 22 + (itemIndex % columns) * (nodeWidth + gap));
  const yPositions = diagram.items.map((_, itemIndex) => isFlow ? 57 : 22 + Math.floor(itemIndex / columns) * 92);
  const nodes = diagram.items.map((label, itemIndex) => {
    const x = positions[itemIndex];
    const y = yPositions[itemIndex];
    const lines = wrapSvgLabel(label, isFlow ? 18 : 42);
    const text = lines.map((line, lineIndex) =>
      `<tspan x="${x + nodeWidth / 2}" dy="${lineIndex === 0 ? 0 : 20}">${escapeHtml(line)}</tspan>`
    ).join("");
    const connector = isFlow && itemIndex < diagram.items.length - 1
      ? `<path d="M ${x + nodeWidth + 3} ${y + nodeHeight / 2} H ${x + nodeWidth + gap - 7}" class="diagram-arrow" marker-end="url(#${markerId})"/>`
      : "";
    return `${connector}<g><rect x="${x}" y="${y}" width="${nodeWidth}" height="${nodeHeight}" rx="16" class="diagram-node diagram-node-${itemIndex % 4}"/><circle cx="${x + 25}" cy="${y + 25}" r="13" class="diagram-number"/><text x="${x + 25}" y="${y + 30}" text-anchor="middle" class="diagram-number-text">${itemIndex + 1}</text><text x="${x + nodeWidth / 2}" y="${y + nodeHeight / 2 + (lines.length > 1 ? -5 : 6)}" text-anchor="middle" class="diagram-label">${text}</text></g>`;
  }).join("");
  const height = isFlow ? 190 : Math.ceil(diagram.items.length / columns) * 92 + 35;
  return `
    <figure class="lesson-diagram">
      <figcaption><span class="diagram-icon" aria-hidden="true">✦</span><div><h3>${escapeHtml(diagram.title)}</h3><p>${escapeHtml(diagram.caption)}</p></div></figcaption>
      <div class="diagram-scroll"><svg viewBox="0 0 1000 ${height}" role="img" aria-labelledby="${markerId}-title ${markerId}-desc">
        <title id="${markerId}-title">${escapeHtml(diagram.title)}</title>
        <desc id="${markerId}-desc">${escapeHtml(diagram.items.join(isFlow ? " then " : ", "))}</desc>
        <defs><marker id="${markerId}" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L0,6 L7,3 z" class="diagram-arrow-head"/></marker></defs>
        ${nodes}
      </svg></div>
      <span class="source-tag">SOURCE · ${escapeHtml(source)}</span>
    </figure>`;
}

async function api(path, options = {}) {
  const response = await fetch(path, {
    headers: { "Content-Type": "application/json", ...options.headers },
    ...options,
  });
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.detail || `Request failed (${response.status})`);
  }
  return response.json();
}

function setView(view) {
  state.view = view;
  sectionLabel.textContent = viewLabels[view] || "Study";
  document.querySelectorAll(".nav-item").forEach((item) => {
    item.classList.toggle("active", item.dataset.view === view || (view === "study" && item.dataset.view === "lectures"));
  });
}

function lectureCard(lecture) {
  return `
    <article class="lecture-card" tabindex="0" role="button" data-action="open-lecture" data-id="${escapeHtml(lecture.id)}" aria-label="Study ${escapeHtml(lecture.title)}">
      <div class="card-top"><span class="category-tag">${escapeHtml(lecture.category)}</span><span class="week-tag">${escapeHtml(lecture.week)}</span></div>
      <h3>${escapeHtml(lecture.title)}</h3>
      <p>${escapeHtml(lecture.summary)}</p>
      <div class="card-bottom"><span>${lecture.question_count} practice questions</span><strong>Study notes&nbsp; →</strong></div>
    </article>`;
}

function renderHome() {
  const featured = state.lectures.slice(0, 4);
  appRoot.innerHTML = `
    <section class="hero">
      <div>
        <span class="eyebrow">YOUR COURSE, AT A GLANCE</span>
        <h1>Make IT management<br>make sense.</h1>
        <p>Clear lecture notes, focused quizzes, and a mock exam to help you connect the concepts and feel ready.</p>
        <button class="primary-btn" data-view="lectures">Explore lecture library <span aria-hidden="true">→</span></button>
      </div>
      <div class="hero-visual" aria-hidden="true"><span>IT</span></div>
    </section>
    <section class="stats-row" aria-label="Study hub contents">
      <div class="stat-card"><span class="stat-icon">▤</span><div><strong>${state.lectures.length}</strong><span>lecture topics</span></div></div>
      <div class="stat-card"><span class="stat-icon">✳</span><div><strong>${state.lectures.reduce((sum, item) => sum + item.question_count, 0)}</strong><span>practice questions</span></div></div>
      <div class="stat-card"><span class="stat-icon">Aa</span><div><strong>29</strong><span>glossary terms</span></div></div>
    </section>
    <div class="section-heading"><h2>Pick up where you want</h2><button class="text-button" data-view="lectures">All lectures&nbsp; →</button></div>
    <section class="lecture-grid">${featured.map(lectureCard).join("")}</section>
    <section class="feature-grid">
      <article class="feature-card"><span class="eyebrow">PRACTICE</span><h3>One topic at a time</h3><p>Choose a lecture, answer a focused set, and review explanations for each question.</p><button class="secondary-btn" data-view="practice">Start a quiz&nbsp; →</button></article>
      <article class="feature-card"><span class="eyebrow">CHECK YOURSELF</span><h3>Try a mock exam</h3><p>Mix questions across the course for a broader review. Suggested time: 30 minutes.</p><button class="secondary-btn" data-view="exam">Take the mock exam&nbsp; →</button></article>
    </section>`;
}

function renderLibrary(filter = "") {
  const query = filter.trim().toLowerCase();
  const matches = state.lectures.filter((lecture) =>
    `${lecture.title} ${lecture.category} ${lecture.summary} ${lecture.week}`.toLowerCase().includes(query)
  );
  appRoot.innerHTML = `
    <span class="eyebrow">COURSE CONTENT</span><h1>Lecture library</h1>
    <p class="page-intro">Choose a topic to review slide-referenced notes, worked examples, key takeaways, and concepts worth remembering.</p>
    <aside class="coverage-note"><strong>Course coverage</strong><span>Provided materials cover Weeks 1–6 and 8–11. Week 7 and later materials were not provided.</span></aside>
    <div class="toolbar"><input class="search-input" id="lecture-search" placeholder="Search lectures or topics…" value="${escapeHtml(filter)}" aria-label="Search lectures"></div>
    <section class="lecture-grid">${matches.map(lectureCard).join("") || '<p class="empty-state">No lectures match that search. Try another topic.</p>'}</section>`;
}

async function openLecture(id) {
  const lecture = await api(`/api/lectures/${encodeURIComponent(id)}`);
  state.lecture = lecture;
  setView("study");
  const guide = lecture.study_guide;
  const sourceTag = (source) => `<span class="source-tag">SOURCE · ${escapeHtml(source)}</span>`;
  appRoot.innerHTML = `
    <button class="text-button" data-view="lectures">← Back to lecture library</button>
    <div class="module-heading"><span class="eyebrow">${escapeHtml(guide.module)} &nbsp;·&nbsp; ${escapeHtml(guide.week)} &nbsp;·&nbsp; ${escapeHtml(lecture.category)}</span><h1>${escapeHtml(lecture.title)}</h1><p class="page-intro">${escapeHtml(lecture.summary)}</p></div>
    <article class="content-card summary-card"><div class="section-title-row"><h2>60-second summary</h2><span class="reading-time">QUICK REVIEW</span></div><p>${escapeHtml(guide.summary_60s)}</p>${sourceTag(guide.summary_source)}</article>
    <section class="lesson-visuals" aria-label="Visual lesson diagrams">
      ${(lessonDiagrams[lecture.id] || []).map((diagram, index) => renderLessonDiagram(lecture.id, diagram, index, guide.concepts_source)).join("")}
    </section>
    <div class="guide-layout">
      <div class="guide-main">
        <section class="guide-section"><div class="section-heading"><h2>Full notes</h2><span class="week-tag">${guide.notes.length} sections</span></div>
          ${guide.notes.map((note) => `<article class="content-card guide-note"><h3>${escapeHtml(note.title)}</h3><p>${escapeHtml(note.body)}</p>${sourceTag(note.source)}</article>`).join("")}
        </section>
        <section class="memory-box"><div class="section-title-row"><h2>Must memorize</h2><span class="memory-icon" aria-hidden="true">!</span></div><ul class="memory-list">${guide.must_memorize.map((item) => `<li><span>${escapeHtml(item.text)}</span>${sourceTag(item.source)}</li>`).join("")}</ul></section>
        <section class="guide-section"><div class="section-heading"><h2>Worked examples</h2><span class="week-tag">Follow the working</span></div>
          ${guide.worked_examples.map((example) => `<article class="content-card example-card"><h3>${escapeHtml(example.title)}</h3><p class="example-problem">${escapeHtml(example.problem)}</p><ol class="step-list">${example.steps.map((step) => `<li>${escapeHtml(step)}</li>`).join("")}</ol><p class="example-answer"><strong>Answer:</strong> ${escapeHtml(example.answer)}</p>${sourceTag(example.source)}</article>`).join("")}
        </section>
        <section class="guide-section"><div class="section-heading"><h2>Confusing pairs</h2><span class="week-tag">Know the difference</span></div>
          <div class="table-scroll"><table class="comparison-table"><thead><tr><th>Concept</th><th>Do not confuse with</th><th>Difference</th><th>Source</th></tr></thead><tbody>${guide.confusing_pairs.map((pair) => `<tr><th scope="row">${escapeHtml(pair.first)}</th><td>${escapeHtml(pair.second)}</td><td>${escapeHtml(pair.difference)}</td><td>${sourceTag(pair.source)}</td></tr>`).join("")}</tbody></table></div>
        </section>
        <section class="guide-section"><div class="section-heading"><h2>Exam traps</h2></div><div class="content-card"><ul class="trap-list">${guide.exam_traps.map((item) => `<li><span>${escapeHtml(item.text)}</span>${sourceTag(item.source)}</li>`).join("")}</ul></div></section>
        <section class="guide-section"><div class="section-heading"><h2>Explain it yourself</h2><span class="week-tag">Try first, then reveal</span></div>
          ${guide.explain_prompts.map((item, index) => `<article class="content-card explain-card"><h3>Prompt ${index + 1}</h3><p>${escapeHtml(item.prompt)}</p><details><summary data-action="reveal-answer" data-id="${escapeHtml(lecture.id)}" data-index="${index}">Show model answer</summary><p class="model-answer"></p></details>${sourceTag(item.source)}</article>`).join("")}
        </section>
      </div>
      <aside class="guide-sidebar"><article class="content-card"><h3>Key concepts</h3><div class="concept-list">${lecture.concepts.map((item) => `<div class="concept-item"><strong>${escapeHtml(item.term)}</strong><span>${escapeHtml(item.definition)}</span></div>`).join("")}</div>${sourceTag(guide.concepts_source)}</article>
      <article class="source-note"><strong>Lecture source</strong><span>${escapeHtml(guide.module)} · ${escapeHtml(guide.week)}</span><p>Slide references identify the lecture material used for each section.</p></article></aside>
    </div>
    <div class="page-actions"><button class="primary-btn" data-action="start-lecture-quiz" data-id="${escapeHtml(lecture.id)}">Quiz yourself&nbsp; →</button><button class="secondary-btn" data-view="glossary">Open glossary</button></div>`;
}

function renderQuestions(questions, result = null) {
  const question = questions[state.questionIndex];
  if (!question) return "";
  const gradedResult = result?.results.find((item) => item.id === question.id);
  const feedback = gradedResult || state.feedbackByQuestion[question.id];
  const selected = feedback?.selected_answer ?? state.quiz.answers[question.id];
  const rationale = feedback?.explanation.replace(` (Source: ${question.source})`, "");
  const feedbackTitle = feedback?.is_correct
    ? "Correct!"
    : rationale?.includes(feedback.correct_choice)
      ? "Not quite."
      : `Not quite. The correct answer is: ${feedback?.correct_choice}`;
  return `
    <article class="question-card" data-question="${escapeHtml(question.id)}">
      <p class="question-title"><span class="question-number">${String(state.questionIndex + 1).padStart(2, "0")}</span>${escapeHtml(question.prompt)}</p>
      <div class="answer-list">${question.choices.map((choice, choiceIndex) => {
        const isCorrect = feedback && choiceIndex === feedback.correct_answer;
        const isIncorrect = feedback && selected === choiceIndex && !feedback.is_correct;
        const disabled = result || feedback || state.checkingAnswers[question.id] ? "disabled" : "";
        return `<label class="answer-option${isCorrect ? " correct" : ""}${isIncorrect ? " incorrect" : ""}">
          <input type="radio" name="${escapeHtml(question.id)}" value="${choiceIndex}" ${selected === choiceIndex ? "checked" : ""} ${disabled}>
          <span>${escapeHtml(choice)}</span>
        </label>`;
      }).join("")}</div>
      ${state.checkingAnswers[question.id] ? `<div class="answer-feedback pending" role="status">Checking your answer…</div>` : ""}
      ${feedback ? `<div class="answer-feedback${feedback.is_correct ? " correct-feedback" : " incorrect-feedback"}" role="status"><strong>${escapeHtml(feedbackTitle)}</strong> ${escapeHtml(rationale)}</div>` : ""}
      ${question.source ? `<span class="source-tag">SOURCE · ${escapeHtml(question.source)}</span>` : ""}
    </article>`;
}

function refreshQuestionCard() {
  const questionList = appRoot.querySelector(".question-list");
  if (!questionList || !state.quiz) return;
  const questions = state.graded
    ? state.quiz.questions.filter((question) => state.resultQuestionIds.includes(question.id))
    : state.quiz.questions;
  questionList.innerHTML = renderQuestions(questions, state.graded);
}

function renderQuiz() {
  if (!state.quiz) return renderPracticeSetup();
  const isExam = state.quiz.mode === "mock_exam";
  const questions = state.graded
    ? state.quiz.questions.filter((question) => state.resultQuestionIds.includes(question.id))
    : state.quiz.questions;
  state.questionIndex = Math.min(state.questionIndex, questions.length - 1);
  const answeredCount = Object.keys(state.quiz.answers).length;
  const title = isExam ? "Mock exam" : state.quiz.mode === "lecture" ? "Lecture quiz" : "Practice quiz";
  const result = state.graded;
  appRoot.innerHTML = `
    <div class="quiz-header">
      <div><span class="eyebrow">${result ? "YOUR RESULTS" : isExam ? "MIXED COURSE REVIEW · ALL TOPICS" : "QUICK KNOWLEDGE CHECK"}</span><h1>${title}</h1><p class="page-intro">${result ? `Your score uses only the ${result.total} question${result.total === 1 ? "" : "s"} you answered.` : isExam ? "One question at a time, with questions mixed from every lecture. End the test whenever you are ready." : "One question per page. Choose an answer to see its explanation right away."}</p></div>
      <div class="quiz-progress"><strong>${result ? result.total : answeredCount}</strong> / ${questions.length}<span>${result ? " answered questions" : " answered"}</span></div>
    </div>
    ${result ? `<div class="result-banner"><span class="result-score">${result.score}/${result.total}</span><div><strong>${result.score === result.total ? "Excellent work!" : result.score / result.total >= .7 ? "Good progress." : "Keep practicing."}</strong><p>Review your answered questions below. Unanswered questions were not included.</p></div></div>` : ""}
    <section class="question-list">${renderQuestions(questions, result)}</section>
    <div class="quiz-navigation">
      <button class="secondary-btn" data-action="previous-question" ${state.questionIndex === 0 ? "disabled" : ""}>← Previous</button>
      <span class="question-position">Question ${state.questionIndex + 1} of ${questions.length}</span>
      <button class="secondary-btn" data-action="next-question" ${state.questionIndex === questions.length - 1 ? "disabled" : ""}>Next →</button>
      ${result
        ? state.questionIndex === questions.length - 1
          ? `<button class="primary-btn end-test-btn" data-action="${isExam ? "new-exam" : "new-quiz"}">Try another set →</button>`
          : ""
        : `<button class="primary-btn end-test-btn" data-action="submit-quiz">${isExam ? "End test" : "Finish quiz"} · ${answeredCount} answered</button>`}
    </div>
    <nav class="question-palette" aria-label="Question navigation">${questions.map((question, index) => {
      const isAnswered = result ? state.resultQuestionIds.includes(question.id) : Object.hasOwn(state.quiz.answers, question.id);
      return `<button class="question-dot${index === state.questionIndex ? " current" : ""}${isAnswered ? " answered" : ""}" data-action="go-question" data-index="${index}" aria-label="Go to question ${index + 1}${isAnswered ? ", answered" : ", unanswered"}" aria-current="${index === state.questionIndex ? "step" : "false"}">${String(index + 1).padStart(2, "0")}</button>`;
    }).join("")}</nav>
    ${result ? `<div class="page-actions"><button class="secondary-btn" data-view="${isExam ? "home" : "practice"}">${isExam ? "Exit exam" : "Back to quiz setup"}</button></div>` : ""}`;
}

function renderPracticeSetup() {
  appRoot.innerHTML = `
    <span class="eyebrow">RETRIEVAL PRACTICE</span><h1>Practice quiz</h1>
    <p class="page-intro">Focus on a lecture or mix questions from across the course. Practice quizzes reveal an explanation as soon as you choose an answer.</p>
    <article class="content-card" style="max-width:650px">
      <h2>Choose what to practice</h2><p style="margin:0 0 15px">Select a lecture for a focused set, or practice across all topics.</p>
      <div class="toolbar" style="margin-bottom:13px"><select class="select-input" id="practice-lecture" aria-label="Choose a lecture"><option value="">All lecture topics</option>${state.lectures.map((item) => `<option value="${escapeHtml(item.id)}">${escapeHtml(item.title)}</option>`).join("")}</select><button class="primary-btn" data-action="start-quiz">Start quiz&nbsp; →</button></div>
      <span class="week-tag">Practice questions are sampled from the topic question bank.</span>
    </article>`;
}

async function startQuiz(lectureId = null, mode = "practice") {
  const endpoint = mode === "mock_exam" ? "/api/mock-exam?count=20" : `/api/quiz?limit=${lectureId ? 30 : 10}${lectureId ? `&lecture_id=${encodeURIComponent(lectureId)}` : ""}`;
  state.quiz = await api(endpoint);
  state.quiz.answers = {};
  state.graded = null;
  state.questionIndex = 0;
  state.resultQuestionIds = [];
  state.feedbackByQuestion = {};
  state.checkingAnswers = {};
  setView(mode === "mock_exam" ? "exam" : "practice");
  renderQuiz();
}

async function submitQuiz() {
  const questionIds = Object.keys(state.quiz.answers);
  if (!questionIds.length) {
    showError(new Error("Answer at least one question before ending; only answered questions are scored."));
    return;
  }
  state.resultQuestionIds = questionIds;
  state.graded = await api("/api/quiz/grade", {
    method: "POST",
    body: JSON.stringify({
      question_ids: questionIds,
      answers: state.quiz.answers,
    }),
  });
  state.questionIndex = 0;
  renderQuiz();
}

async function renderGlossary(search = "") {
  const terms = await api(`/api/glossary?search=${encodeURIComponent(search)}`);
  appRoot.innerHTML = `
    <span class="eyebrow">QUICK REFERENCE</span><h1>Glossary</h1>
    <p class="page-intro">A plain-language reference for the ideas and terms used throughout the lecture notes.</p>
    <div class="toolbar"><input class="search-input" id="glossary-search" placeholder="Search a term or definition…" value="${escapeHtml(search)}" aria-label="Search glossary"></div>
    <section class="glossary-list">${terms.map((item) => {
      const lecture = state.lectures.find((entry) => entry.id === item.lecture_id);
      return `<article class="glossary-item"><strong>${escapeHtml(item.term)}</strong><p>${escapeHtml(item.definition)}</p><button data-action="open-lecture" data-id="${escapeHtml(item.lecture_id)}">${escapeHtml(lecture?.title || "Lecture")} →</button></article>`;
    }).join("") || '<p class="empty-state">No terms found. Try a different search.</p>'}</section>`;
}

function showError(error) {
  const message = escapeHtml(error.message || "Something went wrong. Please try again.");
  appRoot.insertAdjacentHTML("afterbegin", `<div class="error-message" role="alert">${message}</div>`);
}

document.addEventListener("click", async (event) => {
  const nav = event.target.closest("[data-view]");
  const action = event.target.closest("[data-action]");
  try {
    if (nav) {
      const view = nav.dataset.view;
      setView(view);
      if (view === "home") renderHome();
      if (view === "lectures") renderLibrary();
      if (view === "practice") { state.quiz = null; state.graded = null; renderPracticeSetup(); }
      if (view === "exam") await startQuiz(null, "mock_exam");
      if (view === "glossary") await renderGlossary();
      return;
    }
    if (!action) return;
    if (action.dataset.action === "home") { setView("home"); renderHome(); }
    if (action.dataset.action === "reveal-answer") {
      const details = action.closest("details");
      if (details.dataset.loaded !== "true") {
        const answer = await api(`/api/lectures/${encodeURIComponent(action.dataset.id)}/explanations/${action.dataset.index}`);
        details.querySelector(".model-answer").textContent = answer.model_answer;
        details.dataset.loaded = "true";
      }
      return;
    }
    if (action.dataset.action === "open-lecture") await openLecture(action.dataset.id);
    if (action.dataset.action === "start-lecture-quiz") await startQuiz(action.dataset.id, "lecture");
    if (action.dataset.action === "start-quiz") {
      const id = document.querySelector("#practice-lecture").value || null;
      await startQuiz(id);
    }
    if (action.dataset.action === "submit-quiz") await submitQuiz();
    if (action.dataset.action === "new-quiz") { state.quiz = null; state.graded = null; setView("practice"); renderPracticeSetup(); }
    if (action.dataset.action === "new-exam") await startQuiz(null, "mock_exam");
    if (action.dataset.action === "previous-question") {
      state.questionIndex = Math.max(0, state.questionIndex - 1);
      renderQuiz();
    }
    if (action.dataset.action === "next-question") {
      const total = state.graded
        ? state.quiz.questions.filter((question) => state.resultQuestionIds.includes(question.id)).length
        : state.quiz.questions.length;
      state.questionIndex = Math.min(total - 1, state.questionIndex + 1);
      renderQuiz();
    }
    if (action.dataset.action === "go-question") {
      state.questionIndex = Number(action.dataset.index);
      renderQuiz();
    }
  } catch (error) {
    showError(error);
  }
});

document.addEventListener("input", async (event) => {
  try {
    if (event.target.id === "lecture-search") renderLibrary(event.target.value);
    if (event.target.id === "glossary-search") await renderGlossary(event.target.value);
    if (event.target.matches('.question-card input[type="radio"]') && state.quiz) {
      state.quiz.answers[event.target.name] = Number(event.target.value);
    }
  } catch (error) {
    showError(error);
  }
});

document.addEventListener("change", async (event) => {
  const answerInput = event.target;
  if (
    !answerInput.matches('.question-card input[type="radio"]')
    || !state.quiz
    || state.quiz.mode === "mock_exam"
    || state.graded
  ) return;

  const quiz = state.quiz;
  const questionId = answerInput.name;
  const selectedAnswer = Number(answerInput.value);
  quiz.answers[questionId] = selectedAnswer;
  state.checkingAnswers[questionId] = true;
  refreshQuestionCard();

  try {
    const result = await api("/api/quiz/grade", {
      method: "POST",
      body: JSON.stringify({
        question_ids: [questionId],
        answers: { [questionId]: selectedAnswer },
      }),
    });
    if (state.quiz === quiz) {
      state.feedbackByQuestion[questionId] = result.results[0];
    }
  } catch (error) {
    showError(error);
  } finally {
    if (state.quiz === quiz) {
      delete state.checkingAnswers[questionId];
      refreshQuestionCard();
    }
  }
});

document.addEventListener("keydown", (event) => {
  if ((event.key === "Enter" || event.key === " ") && event.target.matches(".lecture-card")) {
    event.preventDefault();
    event.target.click();
  }
});

async function initialize() {
  try {
    state.lectures = await api("/api/lectures");
    renderHome();
  } catch (error) {
    showError(error);
  }
}

initialize();
