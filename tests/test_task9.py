"""The numbers to check in docs/09-champion-history.md. Run: .venv\\Scripts\\python -m unittest"""
import unittest

from app.build_cache import load_cache
from app.planner import bans_against, team_players

C9, LYON, DAY = "47351", "54198", "2026-10-03"


class Task9(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.data = load_cache()

    def test_wins_and_last_date(self):
        player = team_players(self.data, LYON, DAY)["Bot"][0]
        self.assertEqual(player["name"], "Berserker")
        got = {c["name"]: (c["wins"], c["games"], c["last"]) for c in player["regular"]}
        self.assertEqual({n: got[n] for n in ("Sivir", "Ashe", "Aphelios")}, {
            "Sivir": (2, 4, "2026-09-19"), "Ashe": (3, 4, "2026-04-19"), "Aphelios": (2, 3, "2026-03-01")})

    def test_bans_against(self):
        for team, games, top in [
            (LYON, 57, [("Varus", 24), ("Akali", 17), ("Pantheon", 16), ("Nocturne", 13)]),
            (C9, 74, [("Ziggs", 33), ("Cassiopeia", 24), ("Bard", 22), ("Nocturne", 20)]),
        ]:
            result = bans_against(self.data, team, DAY)
            self.assertEqual(result["games"], games)
            self.assertEqual([(c["name"], c["games"]) for c in result["champions"][:4]], top)

    def test_every_game_has_a_winner(self):
        for game in self.data["games"]:
            self.assertIn(game["winner"], {t["team_id"] for t in game["teams"]})


if __name__ == "__main__":
    unittest.main()
