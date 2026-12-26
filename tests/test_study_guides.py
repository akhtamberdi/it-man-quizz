import json
import unittest
from decimal import Decimal
from pathlib import Path

from app.models import StudyGuide


GUIDE_PATH = Path(__file__).parents[1] / "app" / "study_guides.json"


class StudyGuideContentTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        raw_guides = json.loads(GUIDE_PATH.read_text(encoding="utf-8"))
        cls.guides = [StudyGuide.model_validate(item) for item in raw_guides]
        cls.by_id = {guide.lecture_id: guide for guide in cls.guides}

    def test_ten_guides_cover_provided_course_modules_with_unique_ids(self):
        self.assertEqual(len(self.guides), 10)
        self.assertEqual(len(self.by_id), 10)
        self.assertNotIn("week-7", {guide.week.lower().replace(" ", "-") for guide in self.guides})

    def test_each_content_section_has_its_module_source(self):
        for guide in self.guides:
            with self.subTest(module=guide.module):
                allowed_source_modules = {guide.module}
                if guide.module == "M7":
                    allowed_source_modules.add("M10")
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
                self.assertTrue(all("slide" in item.source for item in sourced_items))

    def test_every_guide_has_teaching_and_self_check_sections(self):
        for guide in self.guides:
            with self.subTest(module=guide.module):
                self.assertTrue(guide.summary_60s)
                self.assertTrue(guide.summary_source.startswith(guide.module))
                self.assertTrue(guide.concepts_source.startswith(guide.module))
                self.assertIn("slide", guide.summary_source)
                self.assertIn("slide", guide.concepts_source)
                self.assertGreaterEqual(len(guide.notes), 3)
                self.assertGreaterEqual(len(guide.must_memorize), 3)
                self.assertGreaterEqual(len(guide.worked_examples), 1)
                self.assertGreaterEqual(len(guide.confusing_pairs), 2)
                self.assertGreaterEqual(len(guide.exam_traps), 2)
                self.assertGreaterEqual(len(guide.explain_prompts), 2)

    def test_weighted_infrastructure_example(self):
        weights = [Decimal("0.30"), Decimal("0.25"), Decimal("0.25"), Decimal("0.20")]
        ratings = {
            "on-premises": [3, 2, 2, 5],
            "cloud": [4, 4, 5, 3],
            "hybrid": [4, 3, 4, 4],
        }
        scores = {
            name: sum(Decimal(score) * weight for score, weight in zip(values, weights))
            for name, values in ratings.items()
        }
        self.assertEqual(scores, {
            "on-premises": Decimal("2.90"),
            "cloud": Decimal("4.05"),
            "hybrid": Decimal("3.75"),
        })

    def test_smart_university_candidate_portfolio_totals(self):
        prices = {
            "cybersecurity": 30_000,
            "wifi": 25_000,
            "chatbot": 15_000,
            "lms": 25_000,
            "documents": 20_000,
        }
        candidates = [
            ("cybersecurity", "lms", "chatbot"),
            ("cybersecurity", "lms", "documents"),
            ("cybersecurity", "wifi", "documents"),
        ]
        totals = [sum(prices[item] for item in group) for group in candidates]
        self.assertEqual(totals, [70_000, 75_000, 75_000])
        self.assertEqual(sum(total <= 70_000 for total in totals), 1)

    def test_availability_example_excludes_maintenance_and_misses_target(self):
        counted_outage_minutes = 25 + 40
        scheduled_minutes = 720 * 60
        availability = (
            Decimal(scheduled_minutes - counted_outage_minutes)
            / Decimal(scheduled_minutes)
            * Decimal(100)
        )
        allowed_downtime_minutes = Decimal("0.001") * Decimal(scheduled_minutes)
        self.assertEqual(allowed_downtime_minutes, Decimal("43.200"))
        self.assertEqual(availability.quantize(Decimal("0.01")), Decimal("99.85"))
        self.assertGreater(counted_outage_minutes, allowed_downtime_minutes)

    def test_tco_examples_and_budget_variance(self):
        option_a_3 = 8_000 + 3 * 2_000
        option_b_3 = 1_000 + 3 * 4_000
        option_a_4 = 8_000 + 4 * 2_000
        option_b_4 = 1_000 + 4 * 4_000
        self.assertEqual((option_a_3, option_b_3), (14_000, 13_000))
        self.assertEqual((option_a_4, option_b_4), (16_000, 17_000))
        self.assertEqual(11_200 - 10_000, 1_200)

    def test_sprint_capacity_and_risk_scores(self):
        self.assertEqual(2 + 3 + 5, 10)
        inherent = 4 * 4
        residual = 2 * 4
        self.assertEqual((inherent, residual), (16, 8))
        self.assertEqual((1 * 4, 5 * 5), (4, 25))


if __name__ == "__main__":
    unittest.main()
