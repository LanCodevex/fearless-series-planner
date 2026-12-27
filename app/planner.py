"""During a series: every player's regular champions, and who used what in each played game.

Rules: docs/02-series-planner.md and docs/03-use-save-ban.md. The page itself works out which champions
are used up, so a click updates it at once.
"""
from collections import Counter

from app.positions import ROLES

REGULAR_MIN_GAMES = 3  # games needed to count as a regular pick; change it only here
SMALL_SAMPLE_GAMES = 30  # fewer games than this are marked as a small sample
STALE_MONTHS = 3  # a champion not played for longer than this is marked
HOME_TEAM_ID = "47351"  # Cloud9: its latest series opens first, and it is shown first

# Roles that stand out by default, and roles that affect each other. The author's judgment, see docs/03-use-save-ban.md.
# Whether top or bot matters more depends on how the team plays, so the coach can switch with one click.
FOCUS_PRESETS = [
    {"label": "Top side", "roles": ["Top", "Jungle", "Mid"]},
    {"label": "Bot side", "roles": ["Jungle", "Mid", "Bot", "Support"]},
]
FOCUS_ROLES = FOCUS_PRESETS[1]["roles"]  # default
LINKED_ROLES = [["Jungle", "Mid"], ["Bot", "Support"]]

# Pairs confirmed by the author; add them only here. Every champion listed for one role is paired with every one of the other.
COMBOS = [
    {"label": "Side-lane picks", "champions": {"Mid": ["Ryze"], "Jungle": ["Nocturne", "Pantheon"]}},
    {"label": "Bot lane pair", "champions": {"Bot": ["Ashe"], "Support": ["Seraphine"]}},
    {"label": "Bot lane pair", "champions": {"Bot": ["Lucian"], "Support": ["Milio"]}},
    {"label": "Bot lane pair", "champions": {"Bot": ["Kalista"], "Support": ["Renata Glasc"]}},
    {"label": "Bot lane pair", "champions": {"Bot": ["Yunara"], "Support": ["Lulu"]}},
]

# Champions nobody used in the match data, added by hand so they can still be found. Add new champions here.
EXTRA_CHAMPIONS = [
    "Akshan", "Bel'Veth", "Briar", "Evelynn", "Fizz", "Graves", "Heimerdinger", "Illaoi",
    "Katarina", "Kayle", "Kayn", "Master Yi", "Nunu & Willump", "Rengar", "Samira", "Shaco",
    "Teemo", "Vel'Koz",
]


def all_champions(data):
    return sorted(set(data["champions"]) | set(EXTRA_CHAMPIONS))


def list_series(data):
    """All played series, latest first."""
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
    """Both teams' players and champions in every game of a series, or None if there is no such series."""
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
    """Players and their champions by role, latest to play first. Matches on the `before` day do not count."""
    players = {}
    for order, game in enumerate(data["games"]):  # already in time order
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
                entry["dates"][p["champion"]] = game["date"]  # in time order, so the latest date stays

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
    """How often two teammates used a pair from COMBOS in the same game. Matches on the `before` day do not count."""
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
    """What opponents banned against this team, and in how many games. Matches on the `before` day do not count."""
    games, counts = 0, Counter()
    for game in data["games"]:
        if (before and game["date"] >= before) or all(t["team_id"] != team_id for t in game["teams"]):
            continue
        games += 1
        counts.update(b["champion"] for b in game["bans"] if b["team_id"] != team_id)
    return {"games": games, "champions": [
        {"name": name, "games": n} for name, n in sorted(counts.items(), key=lambda c: (-c[1], c[0]))]}


def pick_kind(player, champion):
    """What this pick was on the record before the series: regular, occasional or new (never used)."""
    for kind in ("regular", "occasional"):
        if any(c["name"] == champion for c in player[kind]):
            return kind
    return "new"


def role_champions(data, before):
    """{role: {player: champions and games}} for all teams, only matches before `before`."""
    result = {role: {} for role in ROLES}
    for game in data["games"]:
        if game["date"] >= before:
            continue
        for team in game["teams"]:
            for p in team["players"]:
                result[p["role"]].setdefault(p["player_id"], Counter())[p["champion"]] += 1
    return result


def track_record(data):
    """Compares every real pick with the record before the series, for players with at least SMALL_SAMPLE_GAMES games.

    Rules: docs/04-check-against-history.md.
    """
    counts = {"all": Counter(), "game": {}, "role": {role: Counter() for role in ROLES}}
    excluded, misses = 0, []
    listed = still_open = same_length = 0
    seen = {"series": set(), "players": set(), "teams": set()}
    for series in list_series(data):  # latest first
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
                    # For comparison: would an equally long list of other players' most used champions in this role also hold the pick?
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
