"""Checks A and B in docs/02-series-planner.md. Run: .venv\\Scripts\\python -m unittest"""
import unittest
from collections import Counter

from app.build_cache import load_cache
from app.planner import series_detail, team_players

C9, LYON = "47351", "54198"


class Task2(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.data = load_cache()

    def before_game(self, series_id, number):
        """Returns (used champions, {team: {role: (player, games, left, total)}}, {player: data})."""
        series = series_detail(self.data, series_id)
        used = {p["champion"] for g in series["games"] if g["number"] < number
                for lineup in g["lineups"].values() for p in lineup.values()}
        lineups = next(g for g in series["games"] if g["number"] == number)["lineups"]
        table, people = {}, {}
        for team_id, lineup in lineups.items():
            pool = team_players(self.data, team_id, series["date"])
            for role, starter in lineup.items():
                p = next(x for x in pool[role] if x["player_id"] == starter["player_id"])
                left = [c["name"] for c in p["regular"] if c["name"] not in used]
                table.setdefault(team_id, {})[role] = (
                    p["name"], p["games"], len(left), len(p["regular"]))
                people[p["name"]] = {
                    "left": left,
                    "occasional_left": [c["name"] for c in p["occasional"] if c["name"] not in used],
                }
        return used, table, people

    def test_a_game_3_on_sep_19(self):
        used, table, people = self.before_game("3000372", 3)
        self.assertEqual(len(used), 20)
        self.assertEqual(table[C9], {
            "Top": ("Thanatos", 66, 5, 7), "Jungle": ("Blaber", 66, 8, 10),
            "Mid": ("Loki", 20, 3, 4), "Bot": ("Tactical", 20, 0, 2),
            "Support": ("Vulcan", 66, 5, 9)})
        self.assertEqual(table[LYON], {
            "Top": ("Dhokla", 50, 3, 5), "Jungle": ("Inspired", 53, 5, 8),
            "Mid": ("Saint", 53, 8, 10), "Bot": ("Berserker", 53, 6, 10),
            "Support": ("Isles", 53, 5, 8)})
        self.assertEqual(set(people["Berserker"]["left"]),
                         {"Ashe", "Caitlyn", "Lucian", "Aphelios", "Corki", "Sivir"})
        self.assertEqual(set(people["Tactical"]["occasional_left"]),
                         {"Caitlyn", "Ziggs", "Ashe", "Cassiopeia", "Lucian", "Viktor"})

    def test_b_game_4_on_oct_3(self):
        used, table, people = self.before_game("3000378", 4)
        self.assertEqual(len(used), 30)
        self.assertEqual(table[C9], {
            "Top": ("Thanatos", 74, 2, 7), "Jungle": ("Blaber", 74, 8, 11),
            "Mid": ("Loki", 28, 3, 6), "Bot": ("Tactical", 28, 3, 4),
            "Support": ("Vulcan", 74, 5, 9)})
        self.assertEqual(table[LYON], {
            "Top": ("Dhokla", 54, 1, 5), "Jungle": ("Inspired", 57, 8, 9),
            "Mid": ("Saint", 57, 6, 10), "Bot": ("Berserker", 57, 5, 10),
            "Support": ("Isles", 57, 5, 9)})
        self.assertEqual(people["Dhokla"]["left"], ["Renekton"])
        self.assertIn("Vi", people["Blaber"]["left"])
        self.assertIn("Vi", people["Inspired"]["left"])

    def test_custom_default_lineup_matches_a(self):
        for team, names in ((C9, ["Thanatos", "Blaber", "Loki", "Tactical", "Vulcan"]),
                            (LYON, ["Dhokla", "Inspired", "Saint", "Berserker", "Isles"])):
            pool = team_players(self.data, team, "2026-09-19")
            self.assertEqual([players[0]["name"] for players in pool.values()], names)

    def test_no_champion_picked_twice_in_a_series(self):
        picks = Counter((g["series_id"], p["champion"])
                        for g in self.data["games"] for t in g["teams"] for p in t["players"])
        self.assertEqual([k for k, n in picks.items() if n > 1], [])


if __name__ == "__main__":
    unittest.main()
