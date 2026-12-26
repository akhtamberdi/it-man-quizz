import unittest

from fastapi import HTTPException

from app.main import (
    CONTENT,
    STUDY_GUIDES,
    QUESTION_BANK,
    get_glossary,
    get_lecture,
    get_model_answer,
    get_mock_exam,
    get_quiz,
    grade_quiz,
    list_lectures,
)
from app.main import QuizSubmission


class StudyApiTests(unittest.TestCase):
    def test_lecture_catalog_and_notes_do_not_expose_answer_keys(self):
        lectures = list_lectures()
        self.assertEqual(len(lectures), 10)
        notes = get_lecture("itsm")
        self.assertIn("explanation", notes)
        self.assertNotIn("questions", notes)
        self.assertEqual(notes["id"], "itsm")
        self.assertIn("study_guide", notes)
        self.assertEqual(notes["study_guide"]["module"], "M7")
        self.assertNotIn("model_answer", notes["study_guide"]["explain_prompts"][0])

    def test_self_explanation_answer_is_loaded_on_request(self):
        answer = get_model_answer("foundations", 0)
        self.assertIn("connects people", answer["model_answer"])
        for lecture_id, prompt_index in (("unknown", 0), ("foundations", 99)):
            with self.subTest(lecture_id=lecture_id, prompt_index=prompt_index):
                with self.assertRaises(HTTPException):
                    get_model_answer(lecture_id, prompt_index)

    def test_all_modules_have_sourced_complete_study_sections(self):
        self.assertEqual(set(STUDY_GUIDES), {lecture["id"] for lecture in CONTENT["lectures"]})
        for guide in STUDY_GUIDES.values():
            with self.subTest(module=guide.module):
                allowed_source_modules = {guide.module}
                if guide.module == "M7":
                    allowed_source_modules.add("M10")
                self.assertGreaterEqual(len(guide.notes), 3)
                sourced_items = [
                    *guide.notes,
                    *guide.must_memorize,
                    *guide.worked_examples,
                    *guide.confusing_pairs,
                    *guide.exam_traps,
                    *guide.explain_prompts,
                ]
                self.assertTrue(
                    all(
                        any(item.source.startswith(module) for module in allowed_source_modules)
                        for item in sourced_items
                    )
                )
                self.assertGreaterEqual(len(guide.worked_examples), 1)

    def test_quiz_is_scoped_to_selected_lecture_and_hides_answers(self):
        quiz = get_quiz(lecture_id="agile", limit=20)
        self.assertEqual(quiz["mode"], "lecture")
        self.assertEqual(len(quiz["questions"]), 20)
        self.assertTrue(all(item["lecture_id"] == "agile" for item in quiz["questions"]))
        self.assertTrue(all("answer" not in item for item in quiz["questions"]))
        self.assertTrue(all(item["source"] for item in quiz["questions"]))

    def test_every_lecture_has_at_least_thirty_unique_questions(self):
        lectures = list_lectures()
        self.assertTrue(all(lecture["question_count"] >= 30 for lecture in lectures))
        for lecture in lectures:
            quiz = get_quiz(lecture_id=lecture["id"], limit=50)
            questions = quiz["questions"]
            with self.subTest(lecture=lecture["id"]):
                self.assertGreaterEqual(len(questions), 30)
                self.assertEqual(len({item["id"] for item in questions}), len(questions))
                self.assertTrue(all(item["source"] for item in questions))
                self.assertTrue(
                    all(len(item["choices"]) == len(set(item["choices"])) for item in questions)
                )

    def test_mock_exam_mixes_topics_and_respects_requested_count(self):
        exam = get_mock_exam(count=20)
        self.assertEqual(len(exam["questions"]), 20)
        self.assertEqual(len({item["lecture_id"] for item in exam["questions"]}), 10)

    def test_shortest_mock_exam_still_covers_every_lecture(self):
        exam = get_mock_exam(count=10)
        self.assertEqual(len(exam["questions"]), 10)
        self.assertEqual(
            {item["lecture_id"] for item in exam["questions"]},
            {lecture["id"] for lecture in CONTENT["lectures"]},
        )

    def test_grading_reports_score_and_explanation(self):
        question = QUESTION_BANK["itsm-1"]
        result = grade_quiz(
            QuizSubmission(
                question_ids=[question["id"]],
                answers={question["id"]: question["answer"]},
            )
        )
        self.assertEqual((result["score"], result["total"]), (1, 1))
        self.assertTrue(result["results"][0]["is_correct"])
        self.assertTrue(result["results"][0]["explanation"])

    def test_missing_answer_is_incorrect_and_does_not_break_grading(self):
        result = grade_quiz(QuizSubmission(question_ids=["itsm-1"]))
        self.assertEqual(result["score"], 0)
        self.assertIsNone(result["results"][0]["selected_answer"])
        self.assertFalse(result["results"][0]["is_correct"])

    def test_grading_rejects_duplicate_or_unknown_questions(self):
        for question_ids in (["itsm-1", "itsm-1"], ["not-a-question"]):
            with self.subTest(question_ids=question_ids), self.assertRaises(HTTPException):
                grade_quiz(QuizSubmission(question_ids=question_ids))

    def test_grading_rejects_answers_outside_question_set_and_choice_range(self):
        with self.assertRaises(HTTPException):
            grade_quiz(
                QuizSubmission(
                    question_ids=["itsm-1"],
                    answers={"agile-1": 0},
                )
            )
        with self.assertRaises(HTTPException):
            grade_quiz(
                QuizSubmission(
                    question_ids=["itsm-1"],
                    answers={"itsm-1": len(QUESTION_BANK["itsm-1"]["choices"])},
                )
            )

    def test_glossary_search_matches_terms_and_definitions(self):
        self.assertEqual([item["term"] for item in get_glossary("RACI")], ["RACI"])
        self.assertTrue(get_glossary("underlying cause"))
        self.assertEqual(get_glossary("not a real concept"), [])

    def test_all_glossary_links_point_to_known_lectures(self):
        lecture_ids = {lecture["id"] for lecture in CONTENT["lectures"]}
        self.assertTrue(
            all(item["lecture_id"] in lecture_ids for item in CONTENT["glossary"])
        )


if __name__ == "__main__":
    unittest.main()
