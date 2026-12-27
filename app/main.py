"""The web server. Start it with run.py in the project folder."""
from contextlib import asynccontextmanager
from datetime import date
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles

from app import planner
from app.build_cache import load_cache
from app.pool import list_teams, team_pool


@asynccontextmanager
async def lifespan(app):
    app.state.data = load_cache()
    app.state.teams = list_teams(app.state.data)
    app.state.track_record = planner.track_record(app.state.data)
    yield


app = FastAPI(title="Fearless series planner", lifespan=lifespan)


@app.get("/api/teams")
def get_teams():
    dates = [g["date"] for g in app.state.data["games"]]
    return {"teams": app.state.teams, "first": min(dates), "last": max(dates)}


@app.get("/api/teams/{team_id}/pool")
def get_pool(team_id: str, before: date | None = None):
    team = next((t for t in app.state.teams if t["id"] == team_id), None)
    if team is None:
        raise HTTPException(404, "Unknown team")
    pool = team_pool(app.state.data, team_id, before.isoformat() if before else None)
    return {"team": team, **pool}


@app.get("/api/planner/options")
def get_planner_options():
    return {
        "home_team": planner.HOME_TEAM_ID,
        "regular_min_games": planner.REGULAR_MIN_GAMES,
        "stale_months": planner.STALE_MONTHS,
        "small_sample_games": planner.SMALL_SAMPLE_GAMES,
        "focus_roles": planner.FOCUS_ROLES,
        "focus_presets": planner.FOCUS_PRESETS,
        "linked_roles": planner.LINKED_ROLES,
        "combos": planner.COMBOS,
        "champions": planner.all_champions(app.state.data),
        "teams": app.state.teams,
        "series": planner.list_series(app.state.data),
    }


@app.get("/api/track-record")
def get_track_record():
    return app.state.track_record


@app.get("/api/planner/series/{series_id}")
def get_series(series_id: str):
    detail = planner.series_detail(app.state.data, series_id)
    if detail is None:
        raise HTTPException(404, "Unknown series")
    return detail


@app.get("/api/planner/teams/{team_id}")
def get_team_players(team_id: str, before: date | None = None):
    if not any(t["id"] == team_id for t in app.state.teams):
        raise HTTPException(404, "Unknown team")
    return planner.team_players(app.state.data, team_id, before.isoformat() if before else None)


@app.get("/api/planner/teams/{team_id}/pairs")
def get_pairs_together(team_id: str, before: date | None = None):
    if not any(t["id"] == team_id for t in app.state.teams):
        raise HTTPException(404, "Unknown team")
    return planner.pairs_together(
        app.state.data, team_id, before.isoformat() if before else None)


@app.get("/api/planner/teams/{team_id}/bans")
def get_bans_against(team_id: str, before: date | None = None):
    if not any(t["id"] == team_id for t in app.state.teams):
        raise HTTPException(404, "Unknown team")
    return planner.bans_against(
        app.state.data, team_id, before.isoformat() if before else None)


@app.middleware("http")
async def always_check_for_new_files(request, call_next):
    """A refresh always shows the latest page files, never old copies."""
    response = await call_next(request)
    response.headers["Cache-Control"] = "no-cache"
    return response


app.mount("/", StaticFiles(directory=Path(__file__).parent / "static", html=True))
