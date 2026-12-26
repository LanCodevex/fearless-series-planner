"""系列赛中途：每名选手的常用英雄，以及打过的系列赛里每局谁用了什么。

规则见 docs/02-series-planner.md。哪些英雄已用掉由网页计算，这样点一下就能马上更新。
"""
from collections import Counter

from app.positions import ROLES

REGULAR_MIN_GAMES = 3  # 至少用过几局才算“常用英雄”，只在这里改
SMALL_SAMPLE_GAMES = 30  # 总局数少于这个数就提示样本少
HOME_TEAM_ID = "47351"  # Cloud9：默认打开它最近的系列赛，并放在左边

# 比赛数据里没人用过的英雄，手工补上，这样真实比赛中选到时也能搜到。出了新英雄加在这里。
EXTRA_CHAMPIONS = [
    "Akshan", "Bel'Veth", "Briar", "Evelynn", "Fizz", "Graves", "Heimerdinger", "Illaoi",
    "Katarina", "Kayle", "Kayn", "Master Yi", "Nunu & Willump", "Rengar", "Samira", "Shaco",
    "Teemo", "Vel'Koz",
]


def all_champions(data):
    return sorted(set(data["champions"]) | set(EXTRA_CHAMPIONS))


def list_series(data):
    """所有打过的系列赛，最近的在前。"""
    series = {}
    for game in data["games"]:
        entry = series.setdefault(game["series_id"], {
            "id": game["series_id"],
            "date": game["date"],
            "event": game["event"],
            "teams": home_first(
                [{"id": t["team_id"], "name": t["team_name"]} for t in game["teams"]]
            ),
            "games": 0,
        })
        entry["games"] = max(entry["games"], game["game_number"])
    return list(reversed(series.values()))


def home_first(teams):
    return sorted(teams, key=lambda t: t["id"] != HOME_TEAM_ID)


def series_detail(data, series_id):
    """一场系列赛每局双方的首发和英雄；没有这场就返回 None。"""
    info = next((s for s in list_series(data) if s["id"] == series_id), None)
    if info is None:
        return None
    games = [
        {
            "number": game["game_number"],
            "lineups": {
                team["team_id"]: {
                    p["role"]: {
                        "player_id": p["player_id"], "name": p["name"], "champion": p["champion"],
                    }
                    for p in team["players"]
                }
                for team in game["teams"]
            },
        }
        for game in data["games"] if game["series_id"] == series_id
    ]
    return {**info, "games": games}


def team_players(data, team_id, before=None):
    """每个位置的选手和常用英雄，最近上场的在前。before 当天的比赛不算。"""
    players = {}
    for order, game in enumerate(data["games"]):  # 已按时间排好
        if before and game["date"] >= before:
            continue
        for team in game["teams"]:
            if team["team_id"] != team_id:
                continue
            for p in team["players"]:
                entry = players.setdefault((p["role"], p["player_id"]), {"champions": Counter()})
                entry.update(name=p["name"], last=order)
                entry["champions"][p["champion"]] += 1

    result = {role: [] for role in ROLES}
    for (role, player_id), entry in sorted(players.items(), key=lambda x: -x[1]["last"]):
        champions = [
            {"name": name, "games": n}
            for name, n in sorted(entry["champions"].items(), key=lambda c: (-c[1], c[0]))
        ]
        result[role].append({
            "player_id": player_id,
            "name": entry["name"],
            "games": entry["champions"].total(),
            "regular": [c for c in champions if c["games"] >= REGULAR_MIN_GAMES],
            "occasional": [c for c in champions if c["games"] < REGULAR_MIN_GAMES],
        })
    return result
