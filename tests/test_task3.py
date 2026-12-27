"""Checks A and B in docs/03-use-save-ban.md. Run: .venv\\Scripts\\python -m unittest"""
import unittest
from collections import Counter

from app.build_cache import load_cache
from app.planner import COMBOS, all_champions, pairs_together, series_detail, team_players

C9, LYON = "47351", "54198"


class Task3(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.data = load_cache()

    def regular_left(self, series_id, number, banned=()):
        """{player: regular picks still open}; banned holds the bans of this game."""
        series = series_detail(self.data, series_id)
        gone = {p["champion"] for g in series["games"] if g["number"] < number
                for lineup in g["lineups"].values() for p in lineup.values()} | set(banned)
        lineups = next(g for g in series["games"] if g["number"] == number)["lineups"]
        result = {}
        for team_id, lineup in lineups.items():
            pool = team_players(self.data, team_id, series["date"])
            for role, starter in lineup.items():
                p = next(x for x in pool[role] if x["player_id"] == starter["player_id"])
                result[p["name"]] = sum(c["name"] not in gone for c in p["regular"])
        return result

    def test_a_ryze_on_sep_19(self):
        before = self.regular_left("3000372", 2)
        banned = self.regular_left("3000372", 2, ["Ryze"])
        self.assertEqual((before["Saint"], before["Loki"]), (10, 4))
        self.assertEqual((banned["Saint"], banned["Loki"]), (9, 3))

    def test_b_actual_bans_on_oct_3(self):
        series = series_detail(self.data, "3000378")
        self.assertEqual(series["best_of"], 5)
        bans = series["games"][3]["bans"]
        by_team = {t: {b["champion"] for b in bans if b["team_id"] == t} for t in (C9, LYON)}
        self.assertEqual(by_team, {
            C9: {"Olaf", "Caitlyn", "Annie", "Volibear", "Corki"},
            LYON: {"Seraphine", "Nocturne", "Ziggs", "Rakan", "Neeko"}})
        self.assertEqual(self.regular_left("3000378", 4, [b["champion"] for b in bans]), {
            "Thanatos": 2, "Blaber": 7, "Loki": 3, "Tactical": 1, "Vulcan": 2,
            "Dhokla": 1, "Inspired": 7, "Saint": 6, "Berserker": 3, "Isles": 3})

    def test_every_game_has_sane_bans(self):
        names = set(all_champions(self.data))
        for game in self.data["games"]:
            where = (game["series_id"], game["game_number"])
            teams = {t["team_id"] for t in game["teams"]}
            bans = [b["champion"] for b in game["bans"]]
            picks = {p["champion"] for t in game["teams"] for p in t["players"]}
            self.assertEqual(len(bans), len(set(bans)), where)
            self.assertFalse(picks & set(bans), where)
            self.assertLessEqual(set(bans), names, where)
            self.assertLessEqual({b["team_id"] for b in game["bans"]}, teams, where)
            self.assertLessEqual(max(Counter(b["team_id"] for b in game["bans"]).values()), 5, where)
            self.assertIn(game["best_of"], (1, 3, 5), where)
            self.assertLessEqual(game["game_number"], game["best_of"], where)

    def test_pairs_played_together_before_sep_19(self):
        together = {tuple(p["champions"]): p["games"]
                    for p in pairs_together(self.data, LYON, "2026-09-19")}
        self.assertNotIn(("Ryze", "Nocturne"), together)
        self.assertEqual(together["Ryze", "Pantheon"], 1)
        self.assertEqual(together["Ashe", "Seraphine"], 4)

    def test_combo_names_exist(self):
        names = set(all_champions(self.data))
        for combo in COMBOS:
            for champions in combo["champions"].values():
                self.assertLessEqual(set(champions), names)


if __name__ == "__main__":
    unittest.main()
