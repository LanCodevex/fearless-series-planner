"""Check A in docs/05-worlds-final.md. Run: .venv\\Scripts\\python -m unittest"""
import json
import unittest
from pathlib import Path

from app.build_cache import load_cache
from app.planner import FOCUS_PRESETS, FOCUS_ROLES, all_champions
from app.positions import ROLES

FILE = Path(__file__).parent.parent / "app" / "static" / "worlds-final.json"


class Task5(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.final = json.loads(FILE.read_text(encoding="utf-8"))
        cls.picked, cls.banned = {}, {}
        for number, game in enumerate(cls.final["games"], 1):
            for team, names in game["picks"].items():
                for name in names:
                    cls.picked.setdefault(name, []).append((number, team))
            for team, names in game["bans"].items():
                for name in names:
                    cls.banned.setdefault(name, []).append((number, team))

    def test_results(self):
        self.assertEqual([g["winner"] for g in self.final["games"]], ["GEN", "BLG", "BLG", "BLG"])
        self.assertEqual([g["first_pick"] for g in self.final["games"]], ["GEN", "BLG", "GEN", "GEN"])
        self.assertEqual(self.final["roles"], ROLES)

    def test_counts_and_fearless_rule(self):
        for game in self.final["games"]:
            for names in [*game["picks"].values(), *game["bans"].values()]:
                self.assertEqual(len(names), 5)
        self.assertEqual(len(self.picked), 40)  # no champion was picked twice
        self.assertEqual((sum(map(len, self.banned.values())), len(self.banned)), (40, 24))
        for name, bans in self.banned.items():
            if name in self.picked:
                self.assertLess(max(n for n, _ in bans), self.picked[name][0][0], name)

    def test_paths(self):
        self.assertEqual(set(self.banned) & set(self.picked), {
            "Cassiopeia", "Lulu", "Ezreal", "Nocturne", "Orianna", "Vi", "Jax", "Camille",
            "Viktor", "Akali", "Xayah"})
        self.assertEqual([n for n, b in self.banned.items() if len(b) == 4], ["Qiyana"])
        self.assertEqual((self.banned["Cassiopeia"], self.picked["Cassiopeia"]), ([(1, "BLG")], [(2, "BLG")]))
        self.assertNotIn("Gwen", self.banned)
        self.assertEqual(self.picked["Gwen"], [(4, "BLG")])

    def test_names_exist(self):
        self.assertLessEqual(set(self.picked) | set(self.banned), set(all_champions(load_cache())))

    def test_focus_presets(self):
        self.assertEqual({p["label"]: p["roles"] for p in FOCUS_PRESETS}, {
            "Top side": ["Top", "Jungle", "Mid"],
            "Bot side": ["Jungle", "Mid", "Bot", "Support"]})
        self.assertIn(FOCUS_ROLES, [p["roles"] for p in FOCUS_PRESETS])


if __name__ == "__main__":
    unittest.main()
