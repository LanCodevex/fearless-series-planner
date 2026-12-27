"""Checks A and B in docs/04-check-against-history.md. Run: .venv\\Scripts\\python -m unittest"""
import unittest
from collections import Counter

from app.build_cache import load_cache
from app.planner import pick_kind, series_detail, team_players, track_record


class Task4(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.data = load_cache()
        cls.record = track_record(cls.data)

    def series_kinds(self, series_id):
        """[(game number, champion, kind)] for all ten players."""
        series = series_detail(self.data, series_id)
        pools = {t["id"]: team_players(self.data, t["id"], series["date"]) for t in series["teams"]}
        return [
            (game["number"], pick["champion"], pick_kind(
                next(p for p in pools[team][role] if p["player_id"] == pick["player_id"]),
                pick["champion"]))
            for game in series["games"] for team, lineup in game["lineups"].items()
            for role, pick in lineup.items()
        ]

    def test_a_full_season(self):
        def numbers(row):
            return row["picks"], row["regular"], row["occasional"], row["new"]
        self.assertEqual(numbers(self.record["all"]), (661, 353, 202, 106))
        self.assertEqual(self.record["excluded"], 1459)
        self.assertEqual([numbers(r) for r in self.record["by_game"]], [
            (218, 131, 57, 30), (218, 118, 69, 31), (148, 72, 46, 30), (57, 28, 20, 9), (20, 4, 10, 6)])
        for rows in (self.record["by_game"], self.record["by_role"]):
            self.assertEqual(sum(r["picks"] for r in rows), 661)
        self.assertEqual(len(self.record["misses"]), 106)
        self.assertEqual(self.record["counted"], {"series": 32, "players": 29, "teams": 6})

    def test_comparison_list(self):
        """The range comes from separate code: 544 to 563, with all tied champions left out or all counted."""
        self.assertAlmostEqual(self.record["average_listed"], 14.70, places=2)
        self.assertAlmostEqual(self.record["average_open"], 10.81, places=2)
        self.assertTrue(544 <= self.record["same_length_list"] <= 563)

    def test_b_main_cases(self):
        expected = {
            "3000372": (19, 16, {"Kalista", "Skarner", "Jayce", "Kennen", "Corki"}),
            "3000378": (21, 12, {"Syndra", "Kha'Zix", "Qiyana", "Garen", "Vex", "Taliyah", "Aphelios"}),
        }
        for series_id, (regular, occasional, new) in expected.items():
            kinds = self.series_kinds(series_id)
            count = Counter(k for _, _, k in kinds)
            self.assertEqual((count["regular"], count["occasional"]), (regular, occasional))
            self.assertEqual({c for _, c, k in kinds if k == "new"}, new)
        last = Counter(k for n, _, k in self.series_kinds("3000378") if n == 4)
        self.assertEqual((last["regular"], last["occasional"], last["new"]), (4, 3, 3))

    def test_missed_champion_was_never_played_before(self):
        """A second way to check: go through the earlier matches and confirm the champion was never used."""
        for miss in self.record["misses"]:
            for game in self.data["games"]:
                if game["date"] >= miss["date"]:
                    continue
                for team in game["teams"]:
                    for p in team["players"]:
                        same = (team["team_name"], p["role"], p["name"]) == (
                            miss["team"], miss["role"], miss["player"])
                        self.assertFalse(same and p["champion"] == miss["champion"], miss)


if __name__ == "__main__":
    unittest.main()
