"""系列赛中途：每名选手的常用英雄，以及打过的系列赛里每局谁用了什么。

规则见 docs/02-series-planner.md 和 docs/03-use-save-ban.md。哪些英雄已用掉由网页计算，这样点一下就能马上更新。
"""
from collections import Counter

from app.positions import ROLES

REGULAR_MIN_GAMES = 3  # 至少用过几局才算“常用英雄”，只在这里改
SMALL_SAMPLE_GAMES = 30  # 总局数少于这个数就提示样本少
STALE_MONTHS = 3  # 超过几个月没用就标出来
HOME_TEAM_ID = "47351"  # Cloud9：默认打开它最近的系列赛，并放在左边

# 对位影响大、默认突出的位置，和互相牵动的位置。来自用户的判断，见 docs/03-use-save-ban.md。
# 上单和 AD 谁更重要，看队伍打哪种体系，教练可以一键切换。
FOCUS_PRESETS = [
    {"label": "Top side", "roles": ["Top", "Jungle", "Mid"]},
    {"label": "Bot side", "roles": ["Jungle", "Mid", "Bot", "Support"]},
]
FOCUS_ROLES = FOCUS_PRESETS[1]["roles"]  # 默认
LINKED_ROLES = [["Jungle", "Mid"], ["Bot", "Support"]]

# 用户确认过的组合，只在这里加。每个位置列出的英雄会两两搭配。
COMBOS = [
    {"label": "Side-lane picks", "champions": {"Mid": ["Ryze"], "Jungle": ["Nocturne", "Pantheon"]}},
    {"label": "Bot lane pair", "champions": {"Bot": ["Ashe"], "Support": ["Seraphine"]}},
    {"label": "Bot lane pair", "champions": {"Bot": ["Lucian"], "Support": ["Milio"]}},
    {"label": "Bot lane pair", "champions": {"Bot": ["Kalista"], "Support": ["Renata Glasc"]}},
    {"label": "Bot lane pair", "champions": {"Bot": ["Yunara"], "Support": ["Lulu"]}},
]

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
            "best_of": game["best_of"],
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
            "bans": game["bans"],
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
                entry = players.setdefault((p["role"], p["player_id"]),
                                           {"champions": Counter(), "wins": Counter(), "dates": {}})
                entry.update(name=p["name"], last=order)
                entry["champions"][p["champion"]] += 1
                entry["wins"][p["champion"]] += game["winner"] == team_id
                entry["dates"][p["champion"]] = game["date"]  # 按时间排好，留下的是最近一次

    result = {role: [] for role in ROLES}
    for (role, player_id), entry in sorted(players.items(), key=lambda x: -x[1]["last"]):
        champions = [
            {"name": name, "games": n, "wins": entry["wins"][name], "last": entry["dates"][name]}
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


def pairs_together(data, team_id, before=None):
    """COMBOS 里的组合，每两名队友在同一局里一起用过几次。before 当天的比赛不算。"""
    wanted = {
        (role_a, a, role_b, b)
        for combo in COMBOS
        for (role_a, names_a), (role_b, names_b) in [combo["champions"].items()]
        for a in names_a for b in names_b
    }
    counts = Counter()
    for game in data["games"]:
        if before and game["date"] >= before:
            continue
        for team in game["teams"]:
            if team["team_id"] != team_id:
                continue
            picks = {p["role"]: p for p in team["players"]}
            for role_a, a, role_b, b in wanted:
                if picks[role_a]["champion"] == a and picks[role_b]["champion"] == b:
                    counts[a, b, picks[role_a]["player_id"], picks[role_b]["player_id"]] += 1
    return [{"champions": [a, b], "players": [x, y], "games": n}
            for (a, b, x, y), n in sorted(counts.items())]


def bans_against(data, team_id, before=None):
    """对手在这支战队的比赛里禁过什么、各多少局。before 当天的比赛不算。"""
    games, counts = 0, Counter()
    for game in data["games"]:
        if (before and game["date"] >= before) or all(t["team_id"] != team_id for t in game["teams"]):
            continue
        games += 1
        counts.update(b["champion"] for b in game["bans"] if b["team_id"] != team_id)
    return {"games": games, "champions": [
        {"name": name, "games": n} for name, n in sorted(counts.items(), key=lambda c: (-c[1], c[0]))]}


def pick_kind(player, champion):
    """这次选择在开局前的记录里算哪一类：regular、occasional 或 new（没用过）。"""
    for kind in ("regular", "occasional"):
        if any(c["name"] == champion for c in player[kind]):
            return kind
    return "new"


def role_champions(data, before):
    """{位置: {选手: 用过的英雄和局数}}，所有战队，只算 before 之前的比赛。"""
    result = {role: {} for role in ROLES}
    for game in data["games"]:
        if game["date"] >= before:
            continue
        for team in game["teams"]:
            for p in team["players"]:
                result[p["role"]].setdefault(p["player_id"], Counter())[p["champion"]] += 1
    return result


def track_record(data):
    """每次实际选择和开局前记录的对照。只算开局前至少有 SMALL_SAMPLE_GAMES 局的选手。

    规则见 docs/04-check-against-history.md。
    """
    counts = {"all": Counter(), "game": {}, "role": {role: Counter() for role in ROLES}}
    excluded, misses = 0, []
    listed = still_open = same_length = 0
    seen = {"series": set(), "players": set(), "teams": set()}
    for series in list_series(data):  # 最近的在前
        detail = series_detail(data, series["id"])
        pools = {t["id"]: team_players(data, t["id"], series["date"]) for t in series["teams"]}
        by_role = role_champions(data, series["date"])
        used = set()
        for game in detail["games"]:
            gone = used | {b["champion"] for b in game["bans"]}
            for team in series["teams"]:
                for role in ROLES:
                    pick = game["lineups"][team["id"]][role]
                    player = next((p for p in pools[team["id"]][role]
                                   if p["player_id"] == pick["player_id"]), None)
                    if player is None or player["games"] < SMALL_SAMPLE_GAMES:
                        excluded += 1
                        continue
                    seen["series"].add(series["id"])
                    seen["players"].add(pick["player_id"])
                    seen["teams"].add(team["id"])
                    names = {c["name"] for c in player["regular"] + player["occasional"]}
                    listed += len(names)
                    still_open += len(names - gone)
                    # 对比用：同位置其他选手最常用的英雄，列同样多个，能不能也包含这次选择
                    others = Counter()
                    for player_id, champions in by_role[role].items():
                        if player_id != pick["player_id"]:
                            others.update(champions)
                    top = sorted(others, key=lambda c: (-others[c], c))[:len(names)]
                    same_length += pick["champion"] in top
                    kind = pick_kind(player, pick["champion"])
                    for counter in (counts["all"], counts["role"][role],
                                    counts["game"].setdefault(game["number"], Counter())):
                        counter[kind] += 1
                    if kind == "new":
                        opponent = next(t for t in series["teams"] if t is not team)
                        misses.append({
                            "series_id": series["id"], "date": series["date"], "team_id": team["id"],
                            "game": game["number"], "team": team["name"],
                            "opponent": opponent["name"], "role": role,
                            "player": pick["name"], "champion": pick["champion"],
                            "games_on_record": player["games"],
                        })
            used |= {p["champion"] for lineup in game["lineups"].values() for p in lineup.values()}

    def row(label, counter):
        kinds = {kind: counter[kind] for kind in ("regular", "occasional", "new")}
        return {"label": label, "picks": counter.total(), **kinds}

    return {
        "min_games": SMALL_SAMPLE_GAMES,
        "regular_min_games": REGULAR_MIN_GAMES,
        "series": len(list_series(data)),
        "excluded": excluded,
        "counted": {name: len(ids) for name, ids in seen.items()},
        "average_listed": listed / counts["all"].total(),
        "average_open": still_open / counts["all"].total(),
        "same_length_list": same_length,
        "all": row("All games", counts["all"]),
        "by_game": [row(f"Game {n}", c) for n, c in sorted(counts["game"].items())],
        "by_role": [row(role, c) for role, c in counts["role"].items()],
        "misses": misses,
    }
