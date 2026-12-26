const appRoot = document.querySelector("#app");
const sectionLabel = document.querySelector("#current-section");
const state = {
  lectures: [],
  view: "home",
  quiz: null,
  graded: null,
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

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[char]);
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
  return questions.map((question, index) => {
    const gradedResult = result?.results.find((item) => item.id === question.id);
    const selected = gradedResult?.selected_answer ?? state.quiz.answers[question.id];
    return `
      <article class="question-card" data-question="${escapeHtml(question.id)}">
        <p class="question-title"><span class="question-number">${String(index + 1).padStart(2, "0")}</span>${escapeHtml(question.prompt)}</p>
        <div class="answer-list">${question.choices.map((choice, choiceIndex) => {
          const isCorrect = gradedResult && choiceIndex === gradedResult.correct_answer;
          const isIncorrect = gradedResult && selected === choiceIndex && !gradedResult.is_correct;
          const disabled = result ? "disabled" : "";
          return `<label class="answer-option${isCorrect ? " correct" : ""}${isIncorrect ? " incorrect" : ""}">
            <input type="radio" name="${escapeHtml(question.id)}" value="${choiceIndex}" ${selected === choiceIndex ? "checked" : ""} ${disabled}>
            <span>${escapeHtml(choice)}</span>
          </label>`;
        }).join("")}</div>
        ${gradedResult ? `<div class="answer-feedback"><strong>${gradedResult.is_correct ? "That's right." : `Correct answer: ${escapeHtml(gradedResult.correct_choice)}`}</strong> ${escapeHtml(gradedResult.explanation)}</div>` : ""}
      </article>`;
  }).join("");
}

function renderQuiz() {
  if (!state.quiz) return renderPracticeSetup();
  const isExam = state.quiz.mode === "mock_exam";
  const title = isExam ? "Mock exam" : state.quiz.mode === "lecture" ? "Lecture quiz" : "Practice quiz";
  const result = state.graded;
  appRoot.innerHTML = `
    <div class="quiz-header"><div><span class="eyebrow">${isExam ? "MIXED COURSE REVIEW" : "QUICK KNOWLEDGE CHECK"}</span><h1>${title}</h1><p class="page-intro" style="margin:5px 0 0">${isExam ? `A mixed set of ${state.quiz.questions.length} questions from across the course. Suggested time: 30 minutes.` : `${state.quiz.questions.length} questions. Choose an answer for each, then check your understanding.`}</p></div><div class="quiz-progress"><strong>${state.quiz.questions.length}</strong> questions</div></div>
    ${result ? `<div class="result-banner"><span class="result-score">${result.score}/${result.total}</span><div><strong>${result.score === result.total ? "Excellent work!" : result.score / result.total >= .7 ? "Good progress." : "Keep practicing."}</strong><p>Review the explanations below, then try another set if you like.</p></div></div>` : ""}
    <section class="question-list">${renderQuestions(state.quiz.questions, result)}</section>
    <div class="page-actions">${result ? `<button class="primary-btn" data-action="${isExam ? "new-exam" : "new-quiz"}">Try another set&nbsp; →</button>` : `<button class="primary-btn" data-action="submit-quiz">Check answers&nbsp; →</button>`}<button class="secondary-btn" data-view="${isExam ? "home" : "practice"}">${isExam ? "Exit exam" : "Back to quiz setup"}</button></div>`;
}

function renderPracticeSetup() {
  appRoot.innerHTML = `
    <span class="eyebrow">RETRIEVAL PRACTICE</span><h1>Practice quiz</h1>
    <p class="page-intro">Focus on a lecture or mix questions from across the course. You'll see an explanation after you submit your answers.</p>
    <article class="content-card" style="max-width:650px">
      <h2>Choose what to practice</h2><p style="margin:0 0 15px">Select a lecture for a focused set, or practice across all topics.</p>
      <div class="toolbar" style="margin-bottom:13px"><select class="select-input" id="practice-lecture" aria-label="Choose a lecture"><option value="">All lecture topics</option>${state.lectures.map((item) => `<option value="${escapeHtml(item.id)}">${escapeHtml(item.title)}</option>`).join("")}</select><button class="primary-btn" data-action="start-quiz">Start quiz&nbsp; →</button></div>
      <span class="week-tag">Practice questions are sampled from the topic question bank.</span>
    </article>`;
}

async function startQuiz(lectureId = null, mode = "practice") {
  const endpoint = mode === "mock_exam" ? "/api/mock-exam?count=20" : `/api/quiz?limit=5${lectureId ? `&lecture_id=${encodeURIComponent(lectureId)}` : ""}`;
  state.quiz = await api(endpoint);
  state.quiz.answers = {};
  state.graded = null;
  setView(mode === "mock_exam" ? "exam" : "practice");
  renderQuiz();
}

async function submitQuiz() {
  const answers = {};
  appRoot.querySelectorAll(".question-card").forEach((card) => {
    const selected = card.querySelector('input[type="radio"]:checked');
    if (selected) answers[card.dataset.question] = Number(selected.value);
  });
  state.quiz.answers = answers;
  state.graded = await api("/api/quiz/grade", {
    method: "POST",
    body: JSON.stringify({
      question_ids: state.quiz.questions.map((question) => question.id),
      answers,
    }),
  });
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
      if (view === "exam") { state.quiz = null; state.graded = null; renderQuiz(); }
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
