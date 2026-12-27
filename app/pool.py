"""Counts the champions each player of a team used, by role, from the cache."""
from collections import Counter

from app.positions import ROLES


def list_teams(data):
    """Uses the latest team name. Most games first."""
    names, games = {}, Counter()
    for game in data["games"]:
        for team in game["teams"]:
            names[team["team_id"]] = team["team_name"]
            games[team["team_id"]] += 1
    teams = [{"id": i, "name": names[i], "games": n} for i, n in games.items()]
    return sorted(teams, key=lambda t: (-t["games"], t["name"].lower()))


def team_pool(data, team_id, before=None):
    """before: 'YYYY-MM-DD'. Only matches before that day count, not the day itself."""
    players = {}  # (role, player id) -> counts
    dates = []
    for game in data["games"]:
        if before and game["date"] >= before:
            continue
        for team in game["teams"]:
            if team["team_id"] != team_id:
                continue
            dates.append(game["date"])
            for p in team["players"]:
                entry = players.setdefault(
                    (p["role"], p["player_id"]),
                    {"champions": Counter(), "first": game["date"]},
                )
                entry["name"] = p["name"]
                entry["last"] = game["date"]
                entry["champions"][p["champion"]] += 1

    roles = []
    for role in ROLES:
        rows = []
        for (r, player_id), entry in players.items():
            if r != role:
                continue
            total = entry["champions"].total()
            champions = sorted(entry["champions"].items(), key=lambda c: (-c[1], c[0]))
            rows.append({
                "player_id": player_id,
                "name": entry["name"],
                "games": total,
                "first": entry["first"],
                "last": entry["last"],
                "champions": [
                    {"name": name, "games": n, "share": n / total} for name, n in champions
                ],
            })
        # Latest to play comes first, so current players lead after a change; then by games
        rows.sort(key=lambda p: (p["last"], p["games"]), reverse=True)
        roles.append({"role": role, "players": rows})

    skipped = sum(
        1 for s in data["skipped"]
        if s.get("team_id") in (team_id, None) and not (before and s["date"] >= before)
    )
    return {
        "games": len(dates),
        "first": min(dates, default=None),
        "last": max(dates, default=None),
        "skipped": skipped,
        "roles": roles,
    }
