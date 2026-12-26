"""从缓存统计一支战队每个位置、每名选手用过的英雄。"""
from collections import Counter

from app.positions import ROLES


def list_teams(data):
    """名字用最近一次出现的；按局数从多到少排。"""
    names, games = {}, Counter()
    for game in data["games"]:
        for team in game["teams"]:
            names[team["team_id"]] = team["team_name"]
            games[team["team_id"]] += 1
    teams = [{"id": i, "name": names[i], "games": n} for i, n in games.items()]
    return sorted(teams, key=lambda t: (-t["games"], t["name"].lower()))


def team_pool(data, team_id, before=None):
    """before: 'YYYY-MM-DD'，只统计这一天之前的比赛（不含当天）。"""
    players = {}  # (位置, 选手 id) -> 统计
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
        # 最近上场的排最前（换人后先看现役选手），同一天的再比局数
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
