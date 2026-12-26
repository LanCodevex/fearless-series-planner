"""导出公开的在线演示，放到 site/。运行：.venv\\Scripts\\python -m app.export_demo

只放 Cloud9 对 LYON 两场系列赛，和这两队选手的汇总英雄池。规则见 docs/07-online-demo.md。
网页和本机版是同一份，区别只是数据从 demo-data.json 读，不需要后端。
"""
import json
import shutil
from pathlib import Path

from app import main, planner
from app.build_cache import load_cache
from app.pool import list_teams, team_pool

SERIES_IDS = ["3000378", "3000372"]
STATIC = Path(__file__).parent / "static"
SITE = Path(__file__).parent.parent / "site"

HEAD = '  <meta name="robots" content="noindex">\n</head>'
NOTE = """  <p id="demo-note">Online demo: the two Cloud9 vs LYON series of September 19 and October 3, 2026. The full version runs on your computer with the hackathon’s GRID data.</p>
  <main>"""


def demo_data(data):
    """{网页请求的地址: 回答}。只列出演示需要的，别的比赛一概不放。"""
    series = [planner.series_detail(data, i) for i in SERIES_IDS]
    team_ids = {t["id"] for s in series for t in s["teams"]}
    main.app.state.data = data
    main.app.state.teams = teams = [t for t in list_teams(data) if t["id"] in team_ids]

    options = main.get_planner_options()
    options["series"] = [s for s in options["series"] if s["id"] in SERIES_IDS]
    record = planner.track_record(data)  # 全年的汇总数字保留，逐条例子只留这两场
    record["misses"] = [m for m in record["misses"] if m["series_id"] in SERIES_IDS]

    answers = {
        "/api/planner/options": options,
        "/api/track-record": record,
        "/api/teams": {"teams": teams},
    }
    for s in series:
        answers[f"/api/planner/series/{s['id']}"] = s
    for team in teams:
        answers[f"/api/teams/{team['id']}/pool"] = {"team": team, **team_pool(data, team["id"])}
        for before in [None, *(s["date"] for s in series)]:
            query = f"?before={before}" if before else ""
            url = f"/api/planner/teams/{team['id']}"
            answers[url + query] = planner.team_players(data, team["id"], before)
            answers[f"{url}/pairs{query}"] = planner.pairs_together(data, team["id"], before)
            answers[f"{url}/bans{query}"] = planner.bans_against(data, team["id"], before)
    return answers


def demo_page(html):
    for old, new in [('<html lang="en">', '<html lang="en" data-demo>'), ("</head>", HEAD), ("  <main>", NOTE)]:
        if html.count(old) != 1:
            raise ValueError(f"Expected {old} exactly once")
        html = html.replace(old, new)
    return html


def export(site=SITE):
    shutil.copytree(STATIC, site, dirs_exist_ok=True)
    for page in STATIC.glob("*.html"):
        (site / page.name).write_text(demo_page(page.read_text("utf-8")), "utf-8")
    text = json.dumps(demo_data(load_cache()), ensure_ascii=False, separators=(",", ":"))
    (site / "demo-data.json").write_text(text, "utf-8")
    (site / ".nojekyll").touch()  # 让 GitHub Pages 原样提供文件
    return site


if __name__ == "__main__":
    folder = export()
    size = sum(f.stat().st_size for f in folder.rglob("*"))
    print(f"Exported to {folder} ({size // 1024} KB)")
