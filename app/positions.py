"""推算一局里一支队伍 5 名上场选手的位置（规则见 docs/01-team-pool.md）。"""
from statistics import median

ROLES = ["Top", "Jungle", "Mid", "Bot", "Support"]


def is_active(player):
    """替补也会出现在名单里，但状态是 inactive，也没有英雄。"""
    champion = (player.get("character") or {}).get("name")
    return player.get("participationStatus") == "active" and bool(champion)


def unit_kills(player, unit_name):
    return sum(
        u.get("count") or 0
        for u in player.get("unitKills") or []
        if u.get("unitName") == unit_name
    )


def assign_roles(players, lane_samples):
    """players: 上场选手；lane_samples: {选手 id: [x - y, ...]}。

    返回 {选手 id: 位置}。判断不了时抛出 ValueError，不去猜。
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
