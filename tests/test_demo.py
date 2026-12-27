"""Checks that the online demo holds only what was agreed, see docs/07-online-demo.md. Run: .venv\\Scripts\\python -m unittest"""
import json
import tempfile
import unittest
from pathlib import Path

from app.build_cache import load_cache
from app.export_demo import SERIES_IDS, demo_data, export
from app.pool import list_teams


class Demo(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.data = load_cache()
        cls.answers = json.loads(json.dumps(demo_data(cls.data)))

    def test_only_the_two_series(self):
        self.assertEqual([s["id"] for s in self.answers["/api/planner/options"]["series"]], SERIES_IDS)
        self.assertEqual({m["series_id"] for m in self.answers["/api/track-record"]["misses"]} - set(SERIES_IDS), set())
        text = json.dumps(self.answers)
        for series_id in {g["series_id"] for g in self.data["games"]} - set(SERIES_IDS):
            self.assertNotIn(f'"{series_id}"', text)
        for team in list_teams(self.data):
            if team["id"] not in ("47351", "54198"):
                self.assertNotIn(json.dumps(team["name"]), text)

    def test_checked_numbers(self):
        """The same numbers as checked in docs/03 and docs/04."""
        def regular(team, role, before):
            return len(self.answers[f"/api/planner/teams/{team}?before={before}"][role][0]["regular"])
        self.assertEqual(regular("47351", "Bot", "2026-10-03"), 4)
        self.assertEqual(regular("54198", "Bot", "2026-10-03"), 10)
        self.assertEqual(regular("54198", "Bot", "2026-09-19"), 10)
        record = self.answers["/api/track-record"]
        self.assertEqual((record["all"]["picks"], record["all"]["new"]), (661, 106))

    def test_files(self):
        with tempfile.TemporaryDirectory() as folder:
            site = export(Path(folder))
            for page in site.glob("*.html"):
                html = page.read_text("utf-8")
                self.assertIn("data-demo", html)
                self.assertIn('id="demo-note"', html)
            allowed = {".html", ".css", ".js", ".json", ""}
            self.assertEqual({f.suffix for f in site.iterdir()} - allowed, set())
            self.assertEqual({f.name for f in site.glob("*.json")}, {"demo-data.json", "worlds-final.json", "portraits.json"})
            self.assertEqual(len(list((site / "fonts").glob("*.woff2"))), 6)


if __name__ == "__main__":
    unittest.main()
