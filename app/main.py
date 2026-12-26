import json
import random
from pathlib import Path
from typing import Any

from fastapi import FastAPI, HTTPException, Query
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from app.models import StudyGuide


CONTENT: dict[str, Any] = json.loads(
    Path(__file__).with_name("content.json").read_text(encoding="utf-8")
)
STUDY_GUIDES = {
    guide.lecture_id: guide
    for guide in (
        StudyGuide.model_validate(item)
        for item in json.loads(
            Path(__file__).with_name("study_guides.json").read_text(encoding="utf-8")
        )
    )
}
LECTURES = {lecture["id"]: lecture for lecture in CONTENT["lectures"]}


def fact_label(text: str) -> str:
    for separator in (" = ", ": ", ";"):
        if separator in text:
            return text.split(separator, 1)[0].strip()
    words = text.split()
    return " ".join(words[:7])


QUESTION_BANK = {}
LECTURE_QUESTION_BANK: dict[str, list[dict[str, Any]]] = {}
for lecture in CONTENT["lectures"]:
    lecture_id = lecture["id"]
    guide = STUDY_GUIDES[lecture_id]
    LECTURE_QUESTION_BANK[lecture_id] = []
    for question in lecture["questions"]:
        question["lecture_id"] = lecture_id
        question.setdefault("source", guide.concepts_source)
        question.setdefault("concept", lecture["concepts"][0]["term"])
        question.setdefault("difficulty", "recall")
        QUESTION_BANK[question["id"]] = question
        LECTURE_QUESTION_BANK[lecture_id].append(question)

    facts = [
        {
            "label": concept["term"],
            "text": concept["definition"],
            "source": guide.concepts_source,
        }
        for concept in lecture["concepts"]
    ]
    facts.extend(
        {
            "label": fact_label(item.text),
            "text": item.text,
            "source": item.source,
        }
        for item in guide.must_memorize
    )
    facts.extend(
        {
            "label": note.title,
            "text": note.body.split(". ", 1)[0].rstrip(".") + ".",
            "source": note.source,
        }
        for note in guide.notes
    )
    unique_facts = []
    seen_labels = set()
    for fact in facts:
        normalized_label = fact["label"].casefold().strip().rstrip(".:")
        if normalized_label in seen_labels:
            continue
        seen_labels.add(normalized_label)
        unique_facts.append(fact)
        if len(unique_facts) == 10:
            break
    if len(unique_facts) < 10:
        raise ValueError(f"{lecture_id} needs at least 10 distinct sourced quiz facts")

    templates = (
        "What best describes “{label}”?",
        "Which statement matches the lecture’s guidance on “{label}”?",
        "A student is reviewing “{label}”. Which point should they remember?",
    )
    for fact_index, fact in enumerate(unique_facts):
        distractors = [
            item
            for index, item in enumerate(unique_facts)
            if index != fact_index
        ]
        for template_index, template in enumerate(templates):
            selected_distractors = [
                distractors[(fact_index + template_index + offset) % len(distractors)]
                for offset in range(3)
            ]
            options = [fact["text"], *(item["text"] for item in selected_distractors)]
            answer_index = (fact_index + template_index) % len(options)
            options[0], options[answer_index] = options[answer_index], options[0]
            question_id = f"{lecture_id}-guide-{fact_index + 1:02d}-{template_index + 1}"
            question = {
                "id": question_id,
                "lecture_id": lecture_id,
                "prompt": template.format(label=fact["label"]),
                "choices": options,
                "answer": answer_index,
                "explanation": f"{fact['text']} (Source: {fact['source']})",
                "source": fact["source"],
                "concept": fact["label"],
                "difficulty": ("recall", "understanding", "application")[template_index],
            }
            QUESTION_BANK[question_id] = question
            LECTURE_QUESTION_BANK[lecture_id].append(question)

app = FastAPI(
    title="IT Management Study Hub",
    description="Lecture notes, practice quizzes, mock exams, and a glossary.",
    version="1.0.0",
)


class QuizSubmission(BaseModel):
    question_ids: list[str] = Field(min_length=1, max_length=50)
    answers: dict[str, int] = Field(default_factory=dict)


def public_question(question: dict[str, Any]) -> dict[str, Any]:
    return {
        "id": question["id"],
        "lecture_id": question["lecture_id"],
        "prompt": question["prompt"],
        "choices": question["choices"],
        "source": question.get("source"),
        "concept": question.get("concept"),
        "difficulty": question.get("difficulty"),
    }


@app.get("/", include_in_schema=False)
def home() -> FileResponse:
    return FileResponse(Path(__file__).parent / "static" / "index.html")


@app.get("/health", tags=["service"])
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.get("/api/lectures", tags=["study"])
def list_lectures() -> list[dict[str, Any]]:
    return [
        {
            "id": lecture["id"],
            "title": lecture["title"],
            "week": lecture["week"],
            "category": lecture["category"],
            "summary": lecture["summary"],
            "question_count": len(LECTURE_QUESTION_BANK[lecture["id"]]),
        }
        for lecture in CONTENT["lectures"]
    ]


@app.get("/api/lectures/{lecture_id}", tags=["study"])
def get_lecture(lecture_id: str) -> dict[str, Any]:
    lecture = LECTURES.get(lecture_id)
    if lecture is None:
        raise HTTPException(status_code=404, detail="Lecture not found")
    guide = STUDY_GUIDES.get(lecture_id)
    if guide is None:
        raise HTTPException(status_code=500, detail="Study guide is not configured")
    public_guide = guide.model_dump()
    for prompt in public_guide["explain_prompts"]:
        prompt.pop("model_answer")
    return {
        **{key: value for key, value in lecture.items() if key != "questions"},
        "study_guide": public_guide,
    }


@app.get("/api/lectures/{lecture_id}/explanations/{prompt_index}", tags=["study"])
def get_model_answer(lecture_id: str, prompt_index: int) -> dict[str, str]:
    guide = STUDY_GUIDES.get(lecture_id)
    if guide is None:
        raise HTTPException(status_code=404, detail="Lecture not found")
    if prompt_index < 0 or prompt_index >= len(guide.explain_prompts):
        raise HTTPException(status_code=404, detail="Explanation not found")
    return {"model_answer": guide.explain_prompts[prompt_index].model_answer}


@app.get("/api/glossary", tags=["study"])
def get_glossary(search: str = Query(default="", max_length=100)) -> list[dict[str, str]]:
    query = search.strip().casefold()
    return [
        item
        for item in CONTENT["glossary"]
        if not query
        or query in item["term"].casefold()
        or query in item["definition"].casefold()
    ]


@app.get("/api/quiz", tags=["practice"])
def get_quiz(
    lecture_id: str | None = None,
    limit: int = Query(default=5, ge=1, le=50),
) -> dict[str, Any]:
    if lecture_id is not None:
        lecture = LECTURES.get(lecture_id)
        if lecture is None:
            raise HTTPException(status_code=404, detail="Lecture not found")
        pool = LECTURE_QUESTION_BANK[lecture_id]
        mode = "lecture"
    else:
        pool = list(QUESTION_BANK.values())
        mode = "practice"

    selected = random.sample(pool, k=min(limit, len(pool)))
    return {"mode": mode, "questions": [public_question(item) for item in selected]}


@app.get("/api/mock-exam", tags=["practice"])
def get_mock_exam(
    count: int = Query(default=20, ge=10, le=50),
) -> dict[str, Any]:
    selected = [
        random.choice(LECTURE_QUESTION_BANK[lecture_id])
        for lecture_id in LECTURES
    ]
    remaining = [
        question
        for question in QUESTION_BANK.values()
        if question not in selected
    ]
    selected.extend(random.sample(remaining, k=min(count - len(selected), len(remaining))))
    random.shuffle(selected)
    return {
        "mode": "mock_exam",
        "suggested_minutes": 30,
        "questions": [public_question(item) for item in selected],
    }


@app.post("/api/quiz/grade", tags=["practice"])
def grade_quiz(submission: QuizSubmission) -> dict[str, Any]:
    if len(set(submission.question_ids)) != len(submission.question_ids):
        raise HTTPException(status_code=400, detail="Question IDs must be unique")

    unknown_ids = set(submission.question_ids) - QUESTION_BANK.keys()
    if unknown_ids:
        raise HTTPException(status_code=400, detail="Submission contains unknown questions")

    unexpected_answers = set(submission.answers) - set(submission.question_ids)
    if unexpected_answers:
        raise HTTPException(status_code=400, detail="Answers must match submitted questions")

    results = []
    score = 0
    for question_id in submission.question_ids:
        question = QUESTION_BANK[question_id]
        selected_answer = submission.answers.get(question_id)
        if selected_answer is not None and not 0 <= selected_answer < len(question["choices"]):
            raise HTTPException(status_code=400, detail="Answer choice is out of range")

        correct_answer = question["answer"]
        is_correct = selected_answer == correct_answer
        score += int(is_correct)
        results.append(
            {
                **public_question(question),
                "selected_answer": selected_answer,
                "correct_answer": correct_answer,
                "correct_choice": question["choices"][correct_answer],
                "explanation": question["explanation"],
                "is_correct": is_correct,
            }
        )

    return {"score": score, "total": len(results), "results": results}


app.mount(
    "/static",
    StaticFiles(directory=Path(__file__).parent / "static"),
    name="static",
)
