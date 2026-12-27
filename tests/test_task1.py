"""The numbers to check in docs/01-team-pool.md. Run: .venv\\Scripts\\python -m unittest"""
import csv
import unittest
from collections import defaultdict

from app.build_cache import DATA_DIR, load_cache
from app.pool import list_teams, team_pool


class Task1(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.data = load_cache()
        cls.teams = {t["name"]: t["id"] for t in list_teams(cls.data)}

    def roles(self, team, before=None):
        pool = team_pool(self.data, self.teams[team], before)
        return {r["role"]: {p["name"]: p for p in r["players"]} for r in pool["roles"]}

    def test_lyon_starters(self):
        roles = self.roles("LYON")
        main = {role: next(iter(players)) for role, players in roles.items()}
        self.assertEqual(main, {
            "Top": "Dhokla", "Jungle": "Inspired", "Mid": "Saint",
            "Bot": "Berserker", "Support": "Isles",
        })

    def test_berserker(self):
        p = self.roles("LYON")["Bot"]["Berserker"]
        counts = {c["name"]: c["games"] for c in p["champions"]}
        self.assertEqual(p["games"], 61)
        self.assertEqual(list(counts.items())[:4],
                         [("Yunara", 11), ("Ezreal", 6), ("Jhin", 5), ("Lucian", 5)])
        self.assertEqual(counts["Jayce"], 1)

    def test_cloud9_mid(self):
        mid = self.roles("Cloud9 Kia")["Mid"]
        self.assertEqual({n: p["games"] for n, p in mid.items()}, {"APA": 46, "Loki": 32})

    def test_nothing_skipped_and_matches_rosters(self):
        """Compared line by line with the official rosters.csv: player, game and champion must all match."""
        self.assertEqual(self.data["skipped"], [])
        ours = {(g["game_id"], t["team_id"], p["player_id"], p["champion"])
                for g in self.data["games"] for t in g["teams"] for p in t["players"]}
        ids = {g["game_id"] for g in self.data["games"]}
        with open(DATA_DIR / "meta" / "rosters.csv", encoding="utf-8", newline="") as f:
            official = {(r["game_id"], r["team_id"], r["player_id"], r["character_name"])
                        for r in csv.DictReader(f)
                        if r["game_id"] in ids and r["participation_status"] == "active"}
        self.assertEqual(ours, official)

    def test_each_player_keeps_one_role(self):
        roles = defaultdict(set)
        for g in self.data["games"]:
            for t in g["teams"]:
                for p in t["players"]:
                    roles[p["player_id"], p["name"]].add(p["role"])
        self.assertEqual({k: v for k, v in roles.items() if len(v) > 1}, {})

    def test_cutoff_excludes_that_day(self):
        day = next(g["date"] for g in self.data["games"][100:]
                   if any(t["team_name"] == "LYON" for t in g["teams"]))
        pool = team_pool(self.data, self.teams["LYON"], day)
        self.assertLess(pool["last"], day)
        expected = sum(1 for g in self.data["games"] if g["date"] < day
                       for t in g["teams"] if t["team_name"] == "LYON")
        self.assertEqual(pool["games"], expected)


if __name__ == "__main__":
    unittest.main()
