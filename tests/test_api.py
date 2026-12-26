import unittest

from fastapi import HTTPException

from app.main import (
    CONTENT,
    QUESTION_BANK,
    get_glossary,
    get_lecture,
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

    def test_quiz_is_scoped_to_selected_lecture_and_hides_answers(self):
        quiz = get_quiz(lecture_id="agile", limit=20)
        self.assertEqual(quiz["mode"], "lecture")
        self.assertEqual(len(quiz["questions"]), 3)
        self.assertTrue(all(item["lecture_id"] == "agile" for item in quiz["questions"]))
        self.assertTrue(all("answer" not in item for item in quiz["questions"]))

    def test_mock_exam_mixes_topics_and_respects_requested_count(self):
        exam = get_mock_exam(count=20)
        self.assertEqual(len(exam["questions"]), 20)
        self.assertGreater(len({item["lecture_id"] for item in exam["questions"]}), 1)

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
