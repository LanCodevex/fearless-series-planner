const $ = (id) => document.getElementById(id);
const ROLES = ["Top", "Jungle", "Mid", "Bot", "Support"];

let options; // teams, series, champions and the limits set in app/planner.py
let latestRequest = 0;
let view = null; // what is on screen: { teams: [{id, name, roles}], detail }

const state = {
  mode: "played",
  // Played series: the real picks plus what the user changed.
  series: "",
  game: 1,
  added: new Set(),
  removed: new Set(),
  // Own setup.
  left: "",
  right: "",
  used: new Set(),
  bestOf: 5,
  customGame: 1,
  lineup: {}, // "teamId:role" -> player id, only where the user chose someone
  // Both.
  banned: new Map(), // champion -> id of the team that banned it, or "" when the user added it
  reveal: false, // show what was really picked in the chosen game
  otherBans: new Map(), // the bans of the mode that is not shown
  focus: new Set(), // roles that stand out
  plan: new Map(), // the series plan, see plan.js
  otherPlan: new Map(), // the plan of the mode that is not shown
  clearedPlan: null, // what "Clear plan" removed, until the next edit
  planTeam: "", // the team whose plan is shown; empty means the default
  place: null, // the place in the plan that is being filled, in the panel at the bottom
  selected: null, // the champion in the panel at the bottom
  open: new Set(), // "teamId:role" of the players whose folded champions are shown
};

const GAMES_PER_SERIES = [3, 5];

const teamName = (id) => options.teams.find((t) => t.id === id).name;

/* ---------- Which champions are used ---------- */

// champion -> { game, team } for the real picks before the chosen game
function actualPicks() {
  const picks = new Map();
  if (state.mode !== "played") return picks;
  for (const game of view.detail.games) {
    if (game.number >= state.game) continue;
    for (const team of view.teams) {
      for (const role of ROLES) {
        picks.set(game.lineups[team.id][role].champion, { game: game.number, team });
      }
    }
  }
  return picks;
}

function isUsed(champion, actual) {
  if (state.mode === "custom") return state.used.has(champion);
  return actual.has(champion) ? !state.removed.has(champion) : state.added.has(champion);
}

const isBanned = (champion) => state.banned.has(champion);
const BANS_PER_GAME = 10;

function toggleUsed(champion) {
  if ($("view").inert) return; // another series is still loading
  state.banned.delete(champion); // used for the series replaces banned for one game
  let set = state.used;
  if (state.mode === "played") set = actualPicks().has(champion) ? state.removed : state.added;
  if (!set.delete(champion)) set.add(champion);
  saveToAddress();
  render();
}

function toggleBan(champion) {
  if ($("view").inert) return;
  if (!state.banned.delete(champion)) state.banned.set(champion, "");
  saveToAddress();
  render();
}

const actualBans = () => view.detail.games.find((g) => g.number === state.game).bans;

function loadActualBans() {
  const actual = actualPicks();
  state.banned = new Map(actualBans()
    .filter((b) => !isUsed(b.champion, actual)).map((b) => [b.champion, b.team_id]));
  saveToAddress();
  render();
}

function clearBans() {
  state.banned.clear();
  saveToAddress();
  render();
}

function resetEdits() {
  state.added.clear();
  state.removed.clear();
}

// Edits that match the real picks change nothing, for example from an old link.
function dropEmptyEdits() {
  const actual = actualPicks();
  for (const c of state.added) if (actual.has(c)) state.added.delete(c);
  for (const c of state.removed) if (!actual.has(c)) state.removed.delete(c);
  for (const [c, team] of state.banned) {
    if (isUsed(c, actual)) state.banned.delete(c);
    else if (!view.teams.some((t) => t.id === team)) state.banned.set(c, "");
  }
}

const isEdited = () => state.mode === "played" && state.added.size + state.removed.size > 0;

function restoreActual() {
  resetEdits();
  dropEmptyEdits();
  saveToAddress();
  render();
  $("used-title").focus({ preventScroll: true });
}

/* ---------- Address bar: reloading keeps the same view ---------- */

function saveToAddress() {
  const query = new URLSearchParams();
  const put = (key, set) => { if (set.size) query.set(key, [...set].join(",")); };
  if (state.mode === "played") {
    query.set("series", state.series);
    query.set("game", state.game);
    put("added", state.added);
    put("removed", state.removed);
    if (state.reveal) query.set("picks", "1");
  } else {
    query.set("mode", "custom");
    query.set("left", state.left);
    query.set("right", state.right);
    query.set("bo", state.bestOf);
    query.set("next", state.customGame);
    if (dateFilter.value) query.set("before", dateFilter.value);
    put("used", state.used);
    const chosen = Object.entries(state.lineup).map(([slot, player]) => `${slot}:${player}`);
    if (chosen.length) query.set("lineup", chosen.join(","));
  }
  if (state.banned.size) {
    query.set("bans", [...state.banned].map(([c, team]) => (team ? `${c}:${team}` : c)).join(","));
  }
  savePlan(query);
  const focus = ROLES.filter((r) => state.focus.has(r)).join(",");
  if (focus !== options.focus_roles.join(",")) query.set("focus", focus);
  history.replaceState(null, "", `?${query}`);
}

function restoreFromAddress() {
  const query = new URLSearchParams(location.search);
  const champions = (key) =>
    new Set((query.get(key) || "").split(",").filter((c) => options.champions.includes(c)));
  const knownTeam = (id) => options.teams.some((t) => t.id === id);

  const fallback = options.series.find((s) => s.teams.some((t) => t.id === options.home_team))
    || options.series[0];
  const wanted = query.get("series");
  const found = options.series.find((s) => s.id === wanted);
  const series = found || fallback;
  if (wanted && !found) $("message").textContent = "The series in the link was not found. Showing the latest one instead.";
  state.series = series.id;
  const game = Number(query.get("game"));
  state.game = Number.isInteger(game) && game >= 1 && game <= series.games ? game : series.games;
  if (found && query.has("game") && state.game !== game) {
    $("message").textContent = `The link has no valid game number. Showing the last game of this series, game ${series.games}.`;
  }
  if (found) {
    state.added = champions("added");
    state.removed = champions("removed");
    state.reveal = query.get("picks") === "1" && state.game === game;
  }

  if (query.has("focus")) {
    const roles = query.get("focus").split(",").filter((r) => ROLES.includes(r));
    if (roles.length || !query.get("focus")) state.focus = new Set(roles); // an empty list is a choice, a wrong one is not
  }
  if (found || query.get("mode") === "custom") {
    restorePlan(query);
    for (const item of (query.get("bans") || "").split(",").slice(0, BANS_PER_GAME)) {
      const [champion, team = ""] = item.split(":");
      if (options.champions.includes(champion)) state.banned.set(champion, team);
    }
  }

  if (query.get("mode") !== "custom") return;
  state.mode = "custom";
  const [left, right] = [query.get("left"), query.get("right")];
  const valid = knownTeam(left) && knownTeam(right) && left !== right;
  [state.left, state.right] = valid ? [left, right] : series.teams.map((t) => t.id);
  if (!valid && (left || right)) $("message").textContent = "The teams in the link were not found. Showing two other teams instead.";
  state.used = champions("used");
  const bestOf = Number(query.get("bo"));
  if (GAMES_PER_SERIES.includes(bestOf)) state.bestOf = bestOf;
  // Older links have no game number: ten champions are used in each game.
  const next = query.has("next") ? Number(query.get("next")) : Math.ceil(state.used.size / 10) + 1;
  state.customGame = Number.isInteger(next) && next >= 1 ? Math.min(next, state.bestOf) : 1;
  for (const item of (query.get("lineup") || "").split(",").filter(Boolean)) {
    const [team, role, player] = item.split(":");
    if (!knownTeam(team) || !ROLES.includes(role) || !player) continue;
    state.lineup[`${team}:${role}`] = player;
  }
  dateFilter.restore(query.get("before"));
}

/* ---------- Loading ---------- */

const loaded = new Map(); // the data does not change while the page is open
function load(url) {
  if (!loaded.has(url)) {
    const request = getJson(url);
    request.catch(() => loaded.delete(url));
    loaded.set(url, request);
  }
  return loaded.get(url);
}

async function refresh() {
  const request = ++latestRequest;
  saveToAddress();
  renderSetup();
  state.selected = state.place = state.clearedPlan = null;
  $("view").inert = true; // what is on screen no longer matches the choice above
  try {
    let teams, detail = null, before;
    if (state.mode === "played") {
      detail = await load(`/api/planner/series/${state.series}`);
      teams = detail.teams;
      before = detail.date; // the day of the series itself is not counted
    } else {
      teams = [state.left, state.right].map((id) => ({ id, name: teamName(id) }));
      before = dateFilter.value;
    }
    const query = before ? `?before=${before}` : "";
    const [roles, pairs, bans] = await Promise.all(["", "/pairs", "/bans"].map((part) =>
      Promise.all(teams.map((t) => load(`/api/planner/teams/${t.id}${part}${query}`)))));
    if (request !== latestRequest) return; // a newer choice was made meanwhile
    view = { teams: teams.map((t, i) => ({ ...t, roles: roles[i], pairs: pairs[i], bansAgainst: bans[i] })), detail, before };
    dropEmptyEdits();
    saveToAddress();
    render();
    $("view").inert = false;
    $("view").hidden = false;
    if ($("message").textContent === LOAD_ERROR) $("message").textContent = "";
  } catch (error) {
    console.error(error);
    if (request !== latestRequest) return;
    $("view").hidden = true;
    $("message").textContent = LOAD_ERROR;
  }
}

/* ---------- Drawing ---------- */

// A row of buttons where one is chosen.
function drawChoices(box, key, values, chosen, label, choose) {
  box.replaceChildren(...values.map((value) => {
    const button = el("button", "", label(value));
    button.type = "button";
    button.dataset.key = `${key}-${value}`;
    button.setAttribute("aria-pressed", value === chosen);
    button.addEventListener("click", () => {
      if (value === chosen) return;
      choose(value);
      refresh();
      document.querySelector(`[data-key="${key}-${value}"]`).focus();
    });
    return button;
  }));
}

// Used champions stay for the whole series; bans are for one game.
function setCustomGame(game) {
  if (game !== state.customGame) state.banned.clear();
  state.customGame = game;
}

function customTitle(count) {
  const game = state.customGame;
  const expected = (game - 1) * 10;
  const marked = `${count} ${count === 1 ? "champion" : "champions"} marked as picked`;
  if (count > game * 10) return `${marked}, more than the ${game * 10} possible by the end of game ${game}`;
  // More than before this game is fine: the coach may be trying a pick in the game itself.
  if (count > expected) return expected ? `${marked} (${expected} expected before game ${game})` : marked;
  return expected ? `${count} of ${expected} used champions marked before game ${game}` : "No champions used before game 1";
}

function renderSetup() {
  for (const field of document.querySelectorAll("[data-mode]")) {
    field.hidden = field.dataset.mode !== state.mode;
  }
  $("mode-played").setAttribute("aria-pressed", state.mode === "played");
  $("mode-custom").setAttribute("aria-pressed", state.mode === "custom");
  if (state.mode === "played") {
    $("series").value = state.series;
    const series = options.series.find((s) => s.id === state.series);
    $("game").replaceChildren(...Array.from({ length: series.games }, (_, i) => {
      const button = el("button", "", i + 1);
      button.type = "button";
      button.dataset.key = `game-${i + 1}`;
      button.setAttribute("aria-pressed", state.game === i + 1);
      button.addEventListener("click", () => {
        if (state.game === i + 1) return;
        state.game = i + 1;
        resetEdits();
        state.banned.clear();
        state.reveal = false;
        refresh();
        document.querySelector(`[data-key="game-${i + 1}"]`).focus();
      });
      return button;
    }));
  } else {
    $("left").value = state.left;
    $("right").value = state.right;
    drawChoices($("length"), "length", GAMES_PER_SERIES, state.bestOf, (n) => `BO${n}`, (n) => {
      state.bestOf = n;
      setCustomGame(Math.min(state.customGame, n));
    });
    drawChoices($("custom-game"), "custom-game", Array.from({ length: state.bestOf }, (_, i) => i + 1),
      state.customGame, String, setCustomGame);
    for (const [select, other] of [[$("left"), state.right], [$("right"), state.left]]) {
      for (const option of select.options) option.disabled = option.value === other;
    }
  }
}

/* ---------- Champion buttons ---------- */

// The two teams keep their own color on the whole page.
const side = (team) => (view.teams[0].id === team.id ? "one" : "two");

// Not played for some months before this series, or before the last match day on record.
function isStale(last) {
  const limit = new Date(view.before || options.series[0].date); // a plain date is read as UTC
  limit.setUTCMonth(limit.getUTCMonth() - options.stale_months);
  return new Date(last) < limit;
}

// `key` finds the same button again after redrawing. A small button shows only the portrait.
function chip(champion, key, actual, { games, last, label, small = false, bannedBy, thisGame = true, onClick } = {}) {
  const used = isUsed(champion, actual);
  const pick = actual.get(champion);
  const banned = thisGame && isBanned(champion); // a ban does not matter for later games
  const status = used ? (pick ? `used in game ${pick.game} by ${pick.team.name}` : "marked as picked by you")
    : banned ? `banned this game${bannedBy ? ` by ${bannedBy}` : ""}` : "available";
  const button = el("button", `champ ${small ? "small" : "large"} ${used ? "used" : banned ? "banned" : "available"}`);
  button.type = "button";
  button.dataset.key = `${key}:${champion}`;
  button.dataset.champion = champion;
  button.append(portrait(champion), el("span", "name", champion));
  if (games) button.append(el("b", "", games));
  if (last) button.append(el("small", isStale(last) ? "last stale" : "last", dayText(last)));
  if (state.selected === champion) button.classList.add("selected");
  button.setAttribute("aria-label", [champion, label || (games && gamesText(games)), last && `last played ${dayText(last)}`, last && isStale(last) && `over ${options.stale_months} months ago`, status].filter(Boolean).join(", "));
  button.title = `${champion}: ${status}`;
  button.addEventListener("click", onClick || (() => select(champion, button.dataset.key)));
  return button;
}

function chipRow(chips, className = "") {
  const row = el("div", `chips ${className}`);
  row.append(...chips);
  return row;
}

/* ---------- The strip: what is gone, game by game ---------- */

function renderStrip(actual) {
  const count = [...actual.keys()].filter((c) => !state.removed.has(c)).length
    + (state.mode === "played" ? [...state.added].filter((c) => !actual.has(c)).length : state.used.size);
  const marked = state.mode === "played" ? state.added.size : 0;
  const champions = (n) => `${n} ${n === 1 ? "champion" : "champions"}`;
  $("used-title").textContent = state.mode === "custom" ? customTitle(count)
    : `${champions(count - marked)} used before game ${state.game}${marked ? `, plus ${marked} marked by you` : ""}`;
  $("edited").hidden = $("restore").hidden = !isEdited();

  const group = (title, note, ...rows) => {
    const box = el("section", "group");
    const head = el("h2", "", title);
    head.append(el("small", "", note));
    const content = el("div", "fives");
    content.append(...rows);
    box.append(head, content);
    return box;
  };
  const five = (team, chips) => {
    const row = chipRow(chips, `five ${team ? side(team) : ""}`);
    row.setAttribute("role", "group");
    row.setAttribute("aria-label", team ? team.name : "Added by you");
    const box = el("div", `five-box ${team ? side(team) : ""}`);
    const names = el("p", "names");
    if (team) names.append(el("strong", "", team.name), " ");
    names.append(el("span", "", chips.map((c) => c.dataset.champion).join(", ")));
    box.append(row, names);
    return box;
  };

  const groups = [];
  if (state.mode === "played") {
    for (const game of view.detail.games.filter((g) => g.number < state.game)) {
      groups.push(group(`Game ${game.number}`, "gone for the series", ...view.teams.map((team) =>
        five(team, ROLES.map((role) => chip(game.lineups[team.id][role].champion, "list", actual, { small: true }))))));
    }
  }
  const own = state.mode === "played" ? state.added : state.used;
  if (own.size) {
    groups.push(group(state.mode === "played" ? "Added by you" : "Used", "gone for the series",
      five(null, [...own].map((c) => chip(c, "list", actual, { small: true })))));
  }

  const banChips = (teamId, bannedBy) => [...state.banned].filter(([, team]) => team === teamId)
    .map(([c]) => chip(c, "bans", actual, { small: true, bannedBy }));
  const rows = view.teams.map((team) => [team, banChips(team.id, team.name)]).concat([[null, banChips("")]])
    .filter(([, chips]) => chips.length).map(([team, chips]) => five(team, chips));
  const game = currentGame();
  groups.push(rows.length ? group(`Game ${game} bans`, `this game only, ${state.banned.size} of ${BANS_PER_GAME}`, ...rows)
    : group(`Game ${game} bans`, "this game only", el("p", "none-yet", "None set. Click a champion below to ban it.")));
  $("strip").replaceChildren(...groups);
  $("strip").style.setProperty("--groups", groups.length);
}

function renderBanButtons(actual) {
  const real = state.mode === "played" ? actualBans() : [];
  const skipped = real.filter((b) => isUsed(b.champion, actual)).map((b) => b.champion);
  const count = state.banned.size;
  const same = real.length - skipped.length === count
    && real.every((b) => skipped.includes(b.champion) || state.banned.get(b.champion) === b.team_id);
  $("load-bans").hidden = state.mode !== "played" || same;
  $("load-bans").textContent = count ? "Replace with actual bans" : "Load actual bans";
  $("ban-note").textContent = same && skipped.length
    ? `Not loaded because you marked it as picked: ${skipped.join(", ")}` : "";
  $("clear-bans").hidden = !count;
}

/* ---------- Pairs ---------- */

// Every hand-picked pair for these two roles that these two players have played together.
function pairList(team, role, actual) {
  const items = [];
  const closed = [];
  for (const combo of options.combos) {
    const roles = Object.keys(combo.champions);
    if (role !== roles.at(-1) && role !== roles[0]) continue;
    const [first, second] = roles.map((r) => {
      const player = playerFor(team, r);
      return combo.champions[r].filter((name) => gamesOn(player, name)).map((name) => ({ name, player }));
    });
    for (const a of first) {
      for (const b of second) {
        const together = team.pairs.find((p) => p.champions[0] === a.name && p.champions[1] === b.name
          && p.players[0] === a.player.player_id && p.players[1] === b.player.player_id)?.games || 0;
        if (!together) continue; // only pairs these two players have really played
        const why = [a, b].flatMap(({ name }) =>
          (isUsed(name, actual) ? [`${name} used`] : isBanned(name) ? [`${name} banned`] : []));
        if (why.length) {
          closed.push(`${a.name} + ${b.name} (${why.join(", ")})`);
          continue;
        }
        const item = el("li");
        item.append(portrait(a.name), portrait(b.name), el("strong", "", `${a.name} + ${b.name}`),
          el("span", "", `played together ${together === 1 ? "once" : `${together} times`}`),
          el("small", "", `${a.player.name} ${gamesOn(a.player, a.name)}, ${b.player.name} ${gamesOn(b.player, b.name)}`));
        items.push(item);
      }
    }
  }
  if (!items.length && !closed.length) return null;
  const box = el("div", "pairs");
  const partner = options.linked_roles.find((pair) => pair.includes(role)).find((r) => r !== role);
  box.append(el("h3", "", `${partner} and ${role}`));
  const list = el("ul");
  list.append(...items);
  box.append(items.length ? list : el("p", "closed", "None still open"));
  if (closed.length) box.append(el("p", "closed", `Closed: ${closed.join("; ")}`));
  return box;
}

function renderPairs(actual) {
  const columns = view.teams.map((team) => {
    const column = el("div", side(team));
    column.append(el("h4", "", team.name));
    const lists = ["Mid", "Support"].map((role) => pairList(team, role, actual)).filter(Boolean);
    column.append(...(lists.length ? lists : [el("p", "closed", "These players have not played any pair from the list together")]));
    return column;
  });
  $("pair-list").replaceChildren(...columns);
}

// What opponents have banned most in this team's games.
const BANS_SHOWN = 8;
function renderBansAgainst(actual) {
  $("bans-against").replaceChildren(...view.teams.map((team) => {
    const { games, champions } = team.bansAgainst;
    const card = el("div", side(team));
    card.append(el("h4", "", team.name));
    if (!champions.length) {
      card.append(el("p", "closed", "No games before this date"));
      return card;
    }
    card.append(el("p", "closed", `Games with the ban, out of ${games}, whoever was playing for the team`),
      chipRow(champions.slice(0, BANS_SHOWN).map((c) => chip(c.name, `against-${team.id}`, actual,
        { games: c.games, label: `banned by opponents in ${c.games} of ${games} games` }))));
    return card;
  }));
}

function recordOf(player, champion) {
  return player && [...player.regular, ...player.occasional].find((c) => c.name === champion);
}

const gamesOn = (player, champion) => recordOf(player, champion)?.games || 0;

// One click sets the focus for a team that plays through top side or through bot lane.
function renderPresets() {
  const now = ROLES.filter((r) => state.focus.has(r)).join();
  document.querySelector("#presets .segments").replaceChildren(...options.focus_presets.map(({ label, roles }) => {
    const button = el("button", "", label);
    button.type = "button";
    button.dataset.key = `preset:${label}`;
    button.setAttribute("aria-pressed", roles.join() === now);
    button.addEventListener("click", () => {
      state.focus = new Set(roles);
      saveToAddress();
      render();
    });
    return button;
  }));
}

/* What was really picked in this game, against the record before the series.
   Edits to used champions and bans do not change it. */

const KIND_TEXT = {
  regular: () => "regular pick",
  occasional: () => `played 1–${options.regular_min_games - 1} times`,
  new: () => "not on record",
  none: () => "no games on record yet", // a new player, not a surprising champion
};

function realPick(team, role) {
  if (state.mode !== "played" || !state.reveal) return null;
  const { champion } = view.detail.games.find((g) => g.number === state.game).lineups[team.id][role];
  const player = playerFor(team, role);
  const has = (list) => list.some((c) => c.name === champion);
  if (!player.games) return { champion, kind: "none" };
  return { champion, kind: has(player.regular) ? "regular" : has(player.occasional) ? "occasional" : "new" };
}

function renderReveal() {
  $("reveal").hidden = state.mode !== "played";
  $("show-picks").textContent = state.reveal ? "Hide actual picks" : "Show actual picks";
  const count = { regular: 0, occasional: 0, new: 0, none: 0 };
  const few = [];
  if (state.reveal && state.mode === "played") {
    for (const team of view.teams) {
      for (const role of ROLES) {
        count[realPick(team, role).kind] += 1;
        const player = playerFor(team, role);
        if (player.games < options.small_sample_games) few.push(player.name);
      }
    }
  }
  $("reveal-few").textContent = few.length
    ? `Under ${options.small_sample_games} games on record, so not counted on the Track record page: ${few.join(", ")}` : "";
  $("reveal-summary").textContent = state.reveal
    ? `Game ${state.game}: ${count.regular} regular, ${count.occasional} ${KIND_TEXT.occasional()}, ${count.new} ${KIND_TEXT.new()}${count.none ? `, ${count.none} by players with no games on record yet` : ""}`
    : "";
}

function playerFor(team, role) {
  const players = team.roles[role];
  if (state.mode === "played") {
    // The player who really played this game, even without earlier games.
    const starter = view.detail.games.find((g) => g.number === state.game).lineups[team.id][role];
    return players.find((p) => p.player_id === starter.player_id)
      || { ...starter, games: 0, regular: [], occasional: [] };
  }
  return players.find((p) => p.player_id === state.lineup[`${team.id}:${role}`]) || players[0];
}

/* ---------- The board: one line per player ---------- */

// The ways a champion can be gone, oldest first. Each is a step down in the pool and a column.
function lossStages(actual) {
  const stages = [];
  if (state.mode === "played") {
    for (let n = 1; n < state.game; n += 1) {
      stages.push({ label: `Game ${n}`, after: `after game ${n}`, has: (c) => isUsed(c, actual) && actual.get(c)?.game === n });
    }
  }
  if (state.mode === "played" ? state.added.size : state.used.size) {
    const label = state.mode === "played" ? "Added" : "Used";
    stages.push({ label, after: `after ${label.toLowerCase()} picks`, has: (c) => isUsed(c, actual) && !actual.has(c) });
  }
  if (state.banned.size) {
    stages.push({ label: "Banned now", after: "after this game’s bans", ban: true, has: (c) => !isUsed(c, actual) && isBanned(c) });
  }
  return stages;
}

function drainChart(player, stages, tallest) {
  let left = player.regular.length;
  const steps = [left, ...stages.map((stage) => (left -= player.regular.filter((c) => stage.has(c.name)).length))];
  const box = el("div", "drain");
  const bars = el("div", "bars");
  bars.setAttribute("role", "img");
  bars.setAttribute("aria-label", `Regular picks left: ${steps.map((n, i) => `${n} ${i ? stages[i - 1].after : "at the start"}`).join(", ")}`);
  steps.forEach((n, i) => {
    const bar = el("i", "", n);
    bar.style.setProperty("--part", n / tallest);
    bar.title = `${n} ${i ? stages[i - 1].after : "at the start"}`;
    bars.append(bar);
  });
  const now = el("strong", "now", left);
  now.append(el("small", "", ` of ${steps[0]}`));
  box.append(bars, now);
  return box;
}

function playerRow(team, role, actual, stages, tallest) {
  const row = el("section", `player-row ${side(team)}`);
  const slot = `${team.id}:${role}`;
  row.dataset.cell = slot;
  const player = playerFor(team, role);
  const who = el("div", "who");
  row.append(who);
  if (!player) {
    row.setAttribute("aria-label", `${team.name} ${role}`);
    who.append(el("p", "record", "No games before this date"));
    return row;
  }
  row.setAttribute("aria-label", `${team.name} ${role}: ${player.name}`);

  if (state.mode === "custom" && team.roles[role].length > 1) {
    const choice = el("select");
    choice.setAttribute("aria-label", `${team.name} ${role} player`);
    choice.dataset.key = `player:${slot}`;
    for (const p of team.roles[role]) choice.append(new Option(p.name, p.player_id));
    choice.value = player.player_id;
    choice.addEventListener("change", () => {
      state.lineup[slot] = choice.value;
      saveToAddress();
      render();
    });
    who.append(choice);
  } else {
    who.append(el("h4", "", player.name));
  }
  const few = player.games < options.small_sample_games;
  who.append(el("p", `record${few ? " few" : ""}`,
    player.games === 0 ? "no games on record" : `${few ? "only " : ""}${gamesText(player.games)}`));

  row.append(player.regular.length ? drainChart(player, stages, tallest) : el("p", "drain none-yet", "No regular picks yet"));

  const real = realPick(team, role);
  if (real) {
    const picked = el("div", `real ${real.kind}`);
    const text = el("p");
    text.append(el("span", "word", "Picked "), el("strong", "", real.champion), el("span", "", KIND_TEXT[real.kind]()));
    picked.append(portrait(real.champion), text);
    row.append(picked);
  }

  const isOpen = (c) => !isUsed(c.name, actual) && !isBanned(c.name);
  const chips = (list, small) => list.map((c) => {
    const button = chip(c.name, slot, actual, { games: small ? 0 : c.games, last: small ? null : c.last, small });
    if (c.name === real?.champion) {
      button.classList.add("picked");
      button.setAttribute("aria-label", `${button.getAttribute("aria-label")}, picked in this game`);
    }
    return button;
  });
  const open = el("div", "open");
  const openRegular = player.regular.filter(isOpen);
  const openOccasional = player.occasional.filter(isOpen);
  const openChips = chipRow(chips(openRegular));
  open.append(openChips);
  if (player.occasional.length) {
    const shown = state.open.has(slot);
    const label = `played 1–${options.regular_min_games - 1} times`;
    const count = openOccasional.length;
    // No regular pick left is not an empty pool: name what is still open.
    const named = !openRegular.length && count > 0 && !shown;
    if (named) openChips.append(el("p", "group-label", `Still open, ${label}`), ...chips(openOccasional));
    const more = el("button", "more", shown ? "Hide" : named ? "Show all" : count ? `+${count} ${label}` : `None open, ${label}`);
    more.type = "button";
    more.dataset.key = `more:${slot}`;
    more.setAttribute("aria-expanded", shown);
    more.setAttribute("aria-label", `${shown ? "Hide" : "Show"} champions ${player.name} ${label}, ${count} still open`);
    more.addEventListener("click", () => {
      if (!state.open.delete(slot)) state.open.add(slot);
      render();
    });
    openChips.append(more);
    if (shown) {
      open.append(el("p", "group-label", `${label[0].toUpperCase()}${label.slice(1)}`), chipRow(chips(player.occasional), "occasional"));
    }
  }
  row.append(open);

  if (stages.length) {
    const gone = el("div", "gone");
    for (const stage of [...stages].reverse()) {
      const lost = player.regular.filter((c) => stage.has(c.name));
      const cell = chipRow(chips(lost, true), `lost${lost.length ? "" : " nothing"}`);
      cell.prepend(el("small", "", stage.ban ? stage.label : /^Game/.test(stage.label) ? `Gone in ${stage.label}` : stage.label)); // only shown where the column titles are not
      gone.append(cell);
    }
    row.append(gone);
  }
  return row;
}

function renderBoard(actual) {
  const stages = lossStages(actual);
  const players = view.teams.flatMap((team) => ROLES.map((role) => playerFor(team, role)));
  const tallest = Math.max(1, ...players.map((p) => p?.regular.length || 0));
  const board = $("lanes");
  board.style.setProperty("--stages", stages.length);
  board.classList.toggle("revealed", state.reveal && state.mode === "played");

  const head = el("div", "board-head");
  const names = el("div", "teams");
  names.append(...view.teams.map((team) => el("strong", side(team), team.name)));
  head.append(names, el("span", "", `Regular picks left (${options.regular_min_games}+ games)`));
  if (board.classList.contains("revealed")) head.append(el("span", "", "Picked"));
  head.append(el("span", "", "Still open, with games played and last date"));
  if (stages.length) {
    const gone = el("div", "gone");
    gone.append(el("span", "gone-title", "Regular picks gone (used by either team)"),
      ...[...stages].reverse().map((s) => el("span", "", s.label)));
    head.append(gone);
  }

  board.replaceChildren(head, ...ROLES.map((role) => {
    const focused = state.focus.has(role);
    const lane = el("section", `lane${focused ? "" : " quiet"}`);
    const title = el("div", "lane-head");
    const focus = el("button", "focus", focused ? "★ Focus" : "☆ Focus");
    focus.type = "button";
    focus.dataset.key = `focus:${role}`;
    focus.setAttribute("aria-pressed", focused);
    focus.setAttribute("aria-label", `Focus on ${role}`);
    focus.addEventListener("click", () => {
      if (!state.focus.delete(role)) state.focus.add(role);
      saveToAddress();
      render();
    });
    title.append(el("h3", "", role), focus);
    const partner = options.linked_roles.find((pair) => pair.includes(role))?.find((r) => r !== role);
    if (partner && focused && state.focus.has(partner)) title.append(el("p", "linked", `Linked with ${partner}`));
    const rows = el("div", "rows");
    rows.append(...view.teams.map((team) => playerRow(team, role, actual, stages, tallest)));
    lane.append(title, rows);
    return lane;
  }));
}

function render() {
  const focusKey = document.activeElement?.dataset?.key;
  const actual = actualPicks();
  renderStrip(actual);
  renderBanButtons(actual);
  renderReveal();
  renderPresets();
  renderBoard(actual);
  renderPlan(actual);
  renderBansAgainst(actual);
  renderPairs(actual);
  renderPanel(actual);

  const period = view.before ? `before ${fullDayText(view.before)}` : "in the full 2026 season";
  $("rules").textContent = `Regular pick: ${options.regular_min_games} or more LCS 2026 games for this team ${period}. `
    + `A date is the last time the player used it; a shaded date is over ${options.stale_months} months old. `
    + "The bars go down with each game, and last with this game’s bans. "
    + "Top side and Bot side only change which roles stand out, not the counts.";

  if (focusKey) {
    const same = document.querySelector(`[data-key="${CSS.escape(focusKey)}"]`);
    (same || $("used-title")).focus({ preventScroll: true });
  }
}

/* ---------- Panel: ban it, or let it be picked ---------- */

let ownerKey = null; // the button that opened the panel

function select(champion, key) {
  if ($("view").inert) return;
  if (state.selected === champion && key === ownerKey) return closePanel(); // a second click closes it
  state.selected = champion;
  state.place = null;
  ownerKey = key;
  render();
  $("panel-title").focus({ preventScroll: true });
  showAbovePanel();
}

// The panel must not cover the player whose champion was clicked.
function showAbovePanel() {
  const row = document.querySelector(`[data-key="${CSS.escape(ownerKey)}"]`)?.closest(".player-row, .plan-row");
  if (!row) return;
  const hidden = row.getBoundingClientRect().bottom - (innerHeight - $("panel").offsetHeight) + 8;
  if (hidden > 0) scrollBy({ top: hidden });
}

function closePanel() {
  if (!state.selected && !state.place) return;
  const inside = $("panel").contains(document.activeElement);
  state.selected = state.place = null;
  if (!view) return;
  render();
  const owner = ownerKey && document.querySelector(`[data-key="${CSS.escape(ownerKey)}"]`);
  if (inside) (owner || $("used-title")).focus({ preventScroll: true });
  const box = owner?.getBoundingClientRect();
  if (box && (box.top < 0 || box.bottom > innerHeight)) owner.scrollIntoView({ block: "center" });
}

// One line per starter who has the champion as a regular pick: "Loki 4 → 3".
function effectLines(champion, actual, { withBans, removed }) {
  const open = (c) => !isUsed(c.name, actual) && !(withBans && isBanned(c.name));
  const list = el("ul");
  for (const team of view.teams) {
    for (const role of ROLES) {
      const player = playerFor(team, role);
      if (!player?.regular.some((c) => c.name === champion)) continue;
      const now = player.regular.filter((c) => c.name === champion || open(c)).length;
      const item = el("li", side(team));
      item.append(el("span", "", player.name), el("b", "", removed ? `${now} → ${now - 1}` : `${now}`));
      if (removed && now === 1) { // zero regular picks does not mean nothing left to play
        const others = player.occasional.filter(open).map((c) => `${c.name} ${c.games}`);
        item.append(el("small", "", others.length ? `Also played: ${others.join(", ")}` : "No other champion on record is open"));
      }
      list.append(item);
    }
  }
  return list;
}

function effectLine(when, summary, lines) {
  const row = el("div", "effect");
  row.append(el("span", "when", when), el("span", "", summary));
  if (lines?.children.length) row.append(lines);
  return row;
}

// Keeps keyboard focus clear of the panel, but does not move the page for a field inside it.
function padForPanel() {
  const inside = $("panel").contains(document.activeElement);
  document.documentElement.style.scrollPaddingBottom = inside ? "0" : `${$("panel").offsetHeight + 8}px`;
}
new ResizeObserver(padForPanel).observe($("panel"));
document.addEventListener("focusin", (e) => {
  padForPanel();
  if (e.target.matches("#view :focus-visible") && !$("panel").contains(e.target)
    && e.target.getBoundingClientRect().bottom > innerHeight - $("panel").offsetHeight) {
    e.target.scrollIntoView({ block: "nearest" });
  }
});

function renderPanel(actual) {
  const panel = $("panel");
  const champion = state.selected;
  panel.classList.toggle("idle", !champion && !state.place);
  panel.classList.toggle("choosing", Boolean(state.place));
  if (state.place) return renderPlacePanel(actual);
  if (!champion) {
    panel.replaceChildren(el("p", "", `${matchMedia("(hover: none)").matches ? "Tap" : "Click"} a champion to compare a ban with a pick.`));
    return;
  }
  const used = isUsed(champion, actual);
  const banned = isBanned(champion);
  const pick = actual.get(champion);

  const action = (label, key, run, disabled = false) => {
    const button = el("button", "action", label);
    button.type = "button";
    button.disabled = disabled;
    button.dataset.key = `panel:${key}`;
    button.addEventListener("click", run);
    return button;
  };

  const about = el("div", "about");
  const title = el("h2", "", champion);
  title.id = "panel-title";
  title.tabIndex = -1;
  title.dataset.key = "panel:title";
  const played = view.teams.flatMap((team) => ROLES.map((role) => playerFor(team, role)))
    .map((player) => ({ player, record: recordOf(player, champion) })).filter((x) => x.record);
  const facts = el("div");
  facts.append(title);
  for (const { player, record: { games, wins, last } } of played) {
    const line = el("p", "history");
    line.append(el("strong", "", player.name), ` ${gamesText(games)}, ${wins}W ${games - wins}L, last `,
      el("span", isStale(last) ? "last stale" : "last", dayText(last)));
    facts.append(line);
  }
  if (!played.length) facts.append(el("p", "", "None of these ten starters has it on record"));
  for (const team of view.teams) {
    const banned = team.bansAgainst.champions.find((c) => c.name === champion);
    if (banned) facts.append(el("p", "history", `Banned against ${team.name} in ${banned.games} of ${team.bansAgainst.games} games`));
  }
  about.append(portrait(champion), facts);
  const close = action("Close", "close", closePanel);
  close.className = "close";

  if (used) {
    const text = el("div", "choice");
    text.append(el("p", "", `${pick ? `Used in game ${pick.game} by ${pick.team.name}.` : "Marked as picked by you."} Neither team can pick it again this series.`),
      action("Mark as available", "pick", () => toggleUsed(champion)));
    panel.replaceChildren(about, text, close);
    return;
  }

  const last = currentGame() === lastGame();
  const regular = view.teams.some((team) => ROLES.some((role) =>
    playerFor(team, role)?.regular.some((c) => c.name === champion)));
  const full = !banned && state.banned.size >= BANS_PER_GAME;
  const choice = (heading, button, ...lines) => {
    const box = el("div", "choice");
    const head = el("div", "choice-head");
    head.append(el("h3", "", heading), button);
    box.append(head, ...lines);
    return box;
  };
  const ban = choice("If you ban it",
    banned ? action("Remove ban", "ban", () => toggleBan(champion))
      : action("Ban this game", "ban", () => toggleBan(champion), full),
    effectLine("This game", "Neither team can use it.", effectLines(champion, actual, { withBans: true, removed: true })),
    last ? effectLine("Later", "This is the last game, so nothing carries over.")
      : effectLine("Later games", "Open again for both teams.", effectLines(champion, actual, { withBans: false, removed: false })));
  if (full) ban.append(el("p", "hint", "All 10 bans are set. Remove one to ban this champion."));
  const let_ = choice("If it gets picked", action("Mark as picked", "pick", () => toggleUsed(champion)),
    effectLine("This game", "One team plays it."),
    last ? effectLine("Later", "This is the last game, so nothing carries over.")
      : effectLine("Later games", "Gone for both teams.", effectLines(champion, actual, { withBans: false, removed: true })));
  about.append(el("p", "hint", regular
    ? "Numbers are regular picks left. Only this champion is counted; other picks this game use up more."
    : "Not a regular pick for any of these starters, so their regular picks left stay the same."));
  panel.replaceChildren(about, ban, let_, close);
}

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && e.target !== $("add")) closePanel();
});

/* ---------- Search box ---------- */

const plain = (text) => text.toLowerCase().replace(/[^a-z0-9]/g, ""); // "kaisa" finds Kai'Sa
let matches = [];
let active = 0;

function closeSuggestions() {
  matches = [];
  $("suggestions").hidden = true;
  $("add").setAttribute("aria-expanded", "false");
  $("add").removeAttribute("aria-activedescendant");
}

function showSuggestions() {
  const typed = plain($("add").value);
  if (!typed || !view) return closeSuggestions();
  const actual = actualPicks();
  const rank = (name) => (plain(name).startsWith(typed) ? 0 : 1);
  matches = options.champions
    .filter((c) => plain(c).includes(typed) && !isUsed(c, actual))
    .sort((a, b) => rank(a) - rank(b))
    .slice(0, 8);
  active = 0;
  drawSuggestions();
}

function drawSuggestions() {
  const items = matches.map((name, i) => {
    const item = el("li", "", name);
    item.id = `suggestion-${i}`;
    item.setAttribute("role", "option");
    item.setAttribute("aria-selected", i === active);
    item.addEventListener("mousedown", (e) => e.preventDefault()); // keeps the focus in the box
    item.addEventListener("click", () => addChampion(name));
    return item;
  });
  if (!items.length) {
    const typed = plain($("add").value);
    const known = options.champions.some((c) => plain(c).includes(typed));
    items.push(el("li", "none", known ? "Already used" : "No champion found"));
  }
  $("suggestions").replaceChildren(...items);
  $("suggestions").hidden = false;
  $("add").setAttribute("aria-expanded", "true");
  if (matches.length) $("add").setAttribute("aria-activedescendant", `suggestion-${active}`);
  else $("add").removeAttribute("aria-activedescendant");
}

function addChampion(name) {
  $("add").value = "";
  closeSuggestions();
  select(name, "add"); // only unused champions are offered
}

function connectSearch() {
  $("add").addEventListener("input", showSuggestions);
  $("add").addEventListener("blur", closeSuggestions);
  $("add").addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeSuggestions();
    if (!matches.length) {
      if (e.key === "ArrowDown") showSuggestions();
      return;
    }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      active = (active + (e.key === "ArrowDown" ? 1 : matches.length - 1)) % matches.length;
      drawSuggestions();
    } else if (e.key === "Enter") {
      e.preventDefault();
      addChampion(matches[active]);
    }
  });
}

/* ---------- Start ---------- */

const dateFilter = createDateFilter(() => refresh());

function setMode(mode) {
  if (state.mode === mode) return;
  state.mode = mode;
  [state.banned, state.otherBans] = [state.otherBans, state.banned]; // each mode keeps its own, like the picks
  [state.plan, state.otherPlan] = [state.otherPlan, state.plan];
  if (mode === "custom" && !state.left) {
    [state.left, state.right] = options.series.find((s) => s.id === state.series).teams.map((t) => t.id);
  }
  $("message").textContent = "";
  refresh();
}

async function start() {
  try {
    [options] = await Promise.all([getJson("/api/planner/options"), loadPortraits()]);
  } catch (error) {
    console.error(error);
    $("message").textContent = LOAD_ERROR;
    return;
  }

  for (const event of new Set(options.series.map((s) => s.event))) {
    const group = el("optgroup");
    group.label = event;
    for (const s of options.series.filter((x) => x.event === event)) {
      group.append(new Option(`${dayText(s.date)}: ${s.teams.map((t) => t.name).join(" vs ")}`, s.id));
    }
    $("series").append(group);
  }
  for (const id of ["left", "right"]) {
    for (const team of options.teams) $(id).append(new Option(team.name, team.id));
    $(id).addEventListener("change", (e) => { state[id] = e.target.value; state.banned.clear(); dropOtherTeams(); refresh(); });
  }
  $("series").addEventListener("change", (e) => {
    switchPlanSeries(state.series, e.target.value);
    state.series = e.target.value;
    const series = options.series.find((s) => s.id === state.series);
    state.game = Math.min(state.game, series.games);
    resetEdits();
    state.banned.clear();
    state.reveal = false;
    $("message").textContent = "";
    refresh();
  });
  $("mode-played").addEventListener("click", () => setMode("played"));
  $("mode-custom").addEventListener("click", () => setMode("custom"));
  $("restore").addEventListener("click", restoreActual);
  $("load-bans").addEventListener("click", loadActualBans);
  $("clear-bans").addEventListener("click", clearBans);
  $("show-picks").addEventListener("click", () => {
    state.reveal = !state.reveal;
    saveToAddress();
    render();
  });
  $("setup").addEventListener("submit", (e) => e.preventDefault());
  connectSearch();
  connectPlan();
  state.focus = new Set(options.focus_roles);
  const at = new URLSearchParams(location.search).get("at"); // a link to one player, from the track record
  restoreFromAddress();
  if (at) state.open.add(at);
  await refresh();
  const cell = at && document.querySelector(`[data-cell="${CSS.escape(at)}"]`);
  if (cell) {
    cell.tabIndex = -1;
    cell.focus({ preventScroll: true });
    cell.scrollIntoView({ block: "start" });
  }
}

start();
