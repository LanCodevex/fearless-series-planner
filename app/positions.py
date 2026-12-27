"""Works out the roles of a team's five active players in one game. Rules: docs/01-team-pool.md."""
from statistics import median

ROLES = ["Top", "Jungle", "Mid", "Bot", "Support"]


def is_active(player):
    """Substitutes are listed too, but they are inactive and have no champion."""
    champion = (player.get("character") or {}).get("name")
    return player.get("participationStatus") == "active" and bool(champion)


def unit_kills(player, unit_name):
    return sum(
        u.get("count") or 0
        for u in player.get("unitKills") or []
        if u.get("unitName") == unit_name
    )


def assign_roles(players, lane_samples):
    """players: the active players; lane_samples: {player id: [x - y, ...]}.

    Returns {player id: role}. Raises ValueError when a role is not clear, instead of guessing.
    """
    if len(players) != 5:
        raise ValueError(f"expected 5 active players, found {len(players)}")

    rest = list(players)

    by_jungle = sorted(rest, key=lambda p: unit_kills(p, "neutralMinion"), reverse=True)
    if unit_kills(by_jungle[0], "neutralMinion") == unit_kills(by_jungle[1], "neutralMinion"):
        raise ValueError("jungler is ambiguous")
    jungle = by_jungle[0]
    rest.remove(jungle)

    by_minions = sorted(rest, key=lambda p: unit_kills(p, "minion"))
    if unit_kills(by_minions[0], "minion") == unit_kills(by_minions[1], "minion"):
        raise ValueError("support is ambiguous")
    support = by_minions[0]
    rest.remove(support)

    if any(not lane_samples.get(p["id"]) for p in rest):
        raise ValueError("no early-game position samples")
    top, mid, bot = sorted(rest, key=lambda p: median(lane_samples[p["id"]]))

    return {
        top["id"]: "Top",
        jungle["id"]: "Jungle",
        mid["id"]: "Mid",
        bot["id"]: "Bot",
        support["id"]: "Support",
    }
