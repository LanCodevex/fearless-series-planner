"""Reads the LCS 2026 match files, works out every player's role in every game, and saves the result in cache/.

Run it alone to rebuild the cache:  .venv\\Scripts\\python -m app.build_cache
The match data is only read, never changed or copied.
"""
import csv
import json
import os
from collections import defaultdict
from concurrent.futures import ProcessPoolExecutor
from datetime import datetime
from pathlib import Path
from zoneinfo import ZoneInfo

import zstandard

from app.positions import assign_roles, is_active

PROJECT_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = Path(
    os.environ.get("STL_DATA_DIR") or PROJECT_DIR.parent / "stl-hackathon-2026-grid-starter"
)
CACHE_FILE = PROJECT_DIR / "cache" / "lcs2026_games.json"
CACHE_VERSION = 4  # add 1 when the method or the format changes; old caches are then rebuilt

LANE_START, LANE_END = 150, 600  # game time in seconds
# Match days use US Pacific time. In UTC, one evening's series would be split over two days.
LEAGUE_TZ = ZoneInfo("America/Los_Angeles")


def read_csv(path):
    with open(path, encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))


def lcs_2026_series():
    return [
        s for s in read_csv(DATA_DIR / "lol" / "series.csv")
        if s["event"].startswith("LCS") and "2026" in s["event"]
    ]


def scan_series(path):
    """Read one match file. Returns (last full state of each game, early positions per game and player, format such as best-of-5)."""
    final_games = {}
    series_format = None
    samples = defaultdict(lambda: defaultdict(list))
    with zstandard.open(path, "rt", encoding="utf-8") as f:
        for line in f:
            for event in json.loads(line)["events"]:
                state = event.get("seriesState") or {}
                if state.get("format"):
                    series_format = state["format"]
                for game in state.get("games") or []:
                    if event.get("includesFullState"):
                        final_games[game["id"]] = game
                    seconds = (game.get("clock") or {}).get("currentSeconds")
                    if seconds is None or not LANE_START <= seconds <= LANE_END:
                        continue
                    for team in game.get("teams") or []:
                        for player in team.get("players") or []:
                            pos = player.get("position")
                            if pos:
                                samples[game["id"]][player["id"]].append(pos["x"] - pos["y"])
    return final_games, samples, series_format


def best_of_number(series_format):
    """"best-of-5" -> 5, or None if it is not recognized."""
    name = series_format.get("name", "") if isinstance(series_format, dict) else series_format or ""
    number = name.rsplit("-", 1)[-1]
    return int(number) if name.startswith("best-of-") and number.isdigit() else None


def read_bans(game):
    """The bans of this game, in order: [{champion, team_id}]."""
    bans = [a for a in game.get("draftActions") or [] if a["type"] == "ban"]
    bans.sort(key=lambda a: int(a["sequenceNumber"]))
    return [{"champion": a["draftable"]["name"], "team_id": a["drafter"]["id"]} for a in bans]


def process_series(series, valid_games):
    """Returns (finished games, games that could not be worked out and why)."""
    final_games, samples, series_format = scan_series(DATA_DIR / series["file"])
    best_of = best_of_number(series_format)
    start = datetime.fromisoformat(series["scheduled_start"].replace("Z", "+00:00"))
    done, skipped = [], []
    for meta in valid_games:
        game_id = meta["game_id"]
        base = {
            "series_id": series["series_id"],
            "game_id": game_id,
            "game_number": int(meta["game_number"]),
            "event": series["event"],
            "start": series["scheduled_start"],
            "date": start.astimezone(LEAGUE_TZ).date().isoformat(),
            "best_of": best_of,
            "winner": meta["winner_team_id"],
        }
        game = final_games.get(game_id)
        if game is None:
            skipped.append({**base, "team_id": None, "reason": "game missing from feed"})
            continue
        teams = []
        for team in game["teams"]:
            players = [p for p in team["players"] if is_active(p)]
            try:
                roles = assign_roles(players, samples[game_id])
            except ValueError as error:
                skipped.append({**base, "team_id": team["id"], "reason": str(error)})
                continue
            teams.append({
                "team_id": team["id"],
                "team_name": team["name"].strip(),
                "players": [
                    {
                        "player_id": p["id"],
                        "name": p["name"].strip(),
                        "champion": p["character"]["name"],
                        "role": roles[p["id"]],
                    }
                    for p in players
                ],
            })
        done.append({**base, "teams": teams, "bans": read_bans(game)})
    return done, skipped


def build_cache():
    if not (DATA_DIR / "lol" / "series.csv").exists():
        raise SystemExit(f"Match data not found: {DATA_DIR}\nSet STL_DATA_DIR to the data folder.")

    series_list = lcs_2026_series()
    valid_games = defaultdict(list)
    for g in read_csv(DATA_DIR / "meta" / "games.csv"):
        if g["title"] == "lol" and g["finished"] == "True" and g["session_valid"] == "True":
            valid_games[g["series_id"]].append(g)

    print(f"Reading {len(series_list)} LCS 2026 series ...", flush=True)
    games, skipped = [], []
    workers = max(1, min(4, (os.cpu_count() or 2) // 2))
    with ProcessPoolExecutor(workers) as pool:
        jobs = [pool.submit(process_series, s, valid_games[s["series_id"]]) for s in series_list]
        for job in jobs:
            done, bad = job.result()
            games += done
            skipped += bad

    games.sort(key=lambda g: (g["start"], g["series_id"], g["game_number"]))
    champions = sorted(
        c["name"] for c in read_csv(DATA_DIR / "meta" / "characters.csv") if c["title"] == "lol"
    )
    data = {
        "version": CACHE_VERSION,
        "champions": champions,
        "series_count": len(series_list),
        "games": games,
        "skipped": skipped,
    }
    CACHE_FILE.parent.mkdir(exist_ok=True)
    temp = CACHE_FILE.with_suffix(".tmp")
    temp.write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")
    temp.replace(CACHE_FILE)  # replaced only when complete, so stopping halfway leaves no broken cache
    print(f"Done: {len(games)} games, {len(skipped)} team-games skipped.")
    for s in skipped:
        print("  skipped:", s)
    return data


def load_cache():
    """Read the cache if it is usable, otherwise build it."""
    if CACHE_FILE.exists():
        data = json.loads(CACHE_FILE.read_text(encoding="utf-8"))
        if data.get("version") == CACHE_VERSION:
            return data
    return build_cache()


if __name__ == "__main__":
    build_cache()
