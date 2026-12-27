import csv
import json
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


class DashboardDataTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.payload = json.loads((ROOT / "data" / "dashboard.json").read_text(encoding="utf-8"))
        with (ROOT / "data" / "metrics.csv").open(newline="", encoding="utf-8") as fh:
            cls.metric_rows = list(csv.DictReader(fh))

    def test_eleven_metrics(self):
        self.assertEqual(len(self.payload["metrics"]), 11)
        self.assertEqual(len(self.metric_rows), 11)

    def test_known_displayed_values(self):
        by_id = {m["metric_id"]: m for m in self.payload["metrics"]}
        self.assertEqual(by_id["total_distance"]["match_total"], 10967)
        self.assertEqual(by_id["total_distance"]["player_rank"], 14)
        self.assertEqual(by_id["total_distance"]["team_rank"], 3)
        self.assertEqual(by_id["top_speed"]["match_total"], 9.4)
        self.assertEqual(by_id["top_speed"]["player_rank"], 1)
        self.assertEqual(by_id["recovery_time"]["match_total"], 37)

    def test_one_current_dot_per_metric(self):
        current = [o for o in self.payload["observations"] if o["group"] == "current"]
        self.assertEqual(len(current), 11)
        self.assertEqual(len({o["metric_id"] for o in current}), 11)

    def test_observation_groups_and_positions(self):
        allowed = {"current", "previous_5", "rest_of_season"}
        for obs in self.payload["observations"]:
            self.assertIn(obs["group"], allowed)
            self.assertGreaterEqual(obs["normalised_position"], -1.05)
            self.assertLessEqual(obs["normalised_position"], 1.05)
            self.assertGreaterEqual(obs["estimated_dot_count"], 1)

    def test_detail_chart_data(self):
        charts = self.payload["detail_charts"]
        self.assertEqual(len(charts["dots"]), len(self.payload["observations"]))
        self.assertEqual(len(charts["ranks"]), 11)
        top = next(row for row in charts["ranks"] if row["metric_id"] == "top_speed")
        self.assertEqual((top["player_rank"], top["player_rank_of"]), (1, 17))
        self.assertEqual((top["team_rank"], top["team_rank_of"]), (6, 21))
        for row in charts["dots"]:
            self.assertIn(row["group"], {"current", "previous_5", "rest_of_season"})
            self.assertGreaterEqual(row["estimated_dot_count"], 1)

    def test_detail_chart_dots_match_observations(self):
        def core(row):
            return (
                row["metric_id"],
                row["group"],
                round(float(row["normalised_position"]), 4),
                int(row["estimated_dot_count"]),
            )

        observed = {core(row) for row in self.payload["observations"]}
        charted = {core(row) for row in self.payload["detail_charts"]["dots"]}
        self.assertEqual(observed, charted)

    def test_requested_score_is_present(self):
        self.assertEqual(self.payload["metadata"]["score_label"], "7 - 0")

    def test_anonymisation_is_documented(self):
        self.assertTrue(self.payload["metadata"]["anonymised"])
        self.assertIn("anonymous", self.payload["metadata"]["provenance"])


if __name__ == "__main__":
    unittest.main()
