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
  lineup: {}, // "teamId:role" -> player id, only where the user chose someone
};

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

function toggle(champion) {
  if ($("view").inert) return; // another series is still loading
  let set = state.used;
  if (state.mode === "played") set = actualPicks().has(champion) ? state.removed : state.added;
  if (!set.delete(champion)) set.add(champion);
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
}

const isEdited = () => state.mode === "played" && state.added.size + state.removed.size > 0;

function restoreActual() {
  resetEdits();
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
  } else {
    query.set("mode", "custom");
    query.set("left", state.left);
    query.set("right", state.right);
    if (dateFilter.value) query.set("before", dateFilter.value);
    put("used", state.used);
    const chosen = Object.entries(state.lineup).map(([slot, player]) => `${slot}:${player}`);
    if (chosen.length) query.set("lineup", chosen.join(","));
  }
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
  if (found) {
    state.added = champions("added");
    state.removed = champions("removed");
  }

  if (query.get("mode") !== "custom") return;
  state.mode = "custom";
  const [left, right] = [query.get("left"), query.get("right")];
  const valid = knownTeam(left) && knownTeam(right) && left !== right;
  [state.left, state.right] = valid ? [left, right] : series.teams.map((t) => t.id);
  state.used = champions("used");
  for (const item of (query.get("lineup") || "").split(",").filter(Boolean)) {
    const [team, role, player] = item.split(":");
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
    const roles = await Promise.all(teams.map((t) => load(`/api/planner/teams/${t.id}${query}`)));
    if (request !== latestRequest) return; // a newer choice was made meanwhile
    view = { teams: teams.map((t, i) => ({ ...t, roles: roles[i] })), detail, before };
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
        refresh();
        document.querySelector(`[data-key="game-${i + 1}"]`).focus();
      });
      return button;
    }));
  } else {
    $("left").value = state.left;
    $("right").value = state.right;
    for (const [select, other] of [[$("left"), state.right], [$("right"), state.left]]) {
      for (const option of select.options) option.disabled = option.value === other;
    }
  }
}

// A champion button. `key` finds the same button again after redrawing.
function chip(champion, key, actual, { games, inUsedList = false } = {}) {
  const used = isUsed(champion, actual);
  const pick = actual.get(champion);
  const button = el("button", `chip ${used ? "used" : "available"}`);
  button.type = "button";
  button.dataset.key = `${key}:${champion}`;
  if (inUsedList && used) button.classList.remove("used");
  button.append(el("span", "name", champion));
  if (games) button.append(el("b", "", games));

  const usedIn = pick ? `used in game ${pick.game} by ${pick.team.name}` : "marked as used by you";
  if (used && !inUsedList) button.append(el("small", "", pick ? `G${pick.game}` : "Used"));
  if (inUsedList && !used) button.append(el("small", "", "not used"));
  if (inUsedList && used && !pick) button.append(el("small", "", "×"));

  button.setAttribute("aria-pressed", used);
  button.setAttribute("aria-label",
    [champion, games && gamesText(games), used ? usedIn : "available"].filter(Boolean).join(", "));
  button.title = used ? `${usedIn[0].toUpperCase()}${usedIn.slice(1)}. Click to mark as available.` : "Click to mark as used";
  button.addEventListener("click", () => toggle(champion));
  return button;
}

function chipRow(chips, className = "chips") {
  const row = el("div", className);
  row.append(...chips);
  return row;
}

function renderUsed(actual) {
  const count = [...actual.keys()].filter((c) => !state.removed.has(c)).length
    + (state.mode === "played" ? [...state.added].filter((c) => !actual.has(c)).length : state.used.size);
  const when = state.mode === "played" ? ` before game ${state.game}` : "";
  $("used-title").textContent = `${count} ${count === 1 ? "champion" : "champions"} used${when}`;

  const edited = isEdited();
  $("edited").hidden = !edited;
  $("restore").hidden = !edited;

  const rows = [];
  const addRow = (label, ...cells) => {
    const row = el("div", "used-row");
    row.append(el("span", "", label), ...cells);
    rows.push(row);
  };
  if (state.mode === "played") {
    if (state.game > 1) {
      addRow("", ...view.teams.map((t) => el("strong", "used-team", t.name)));
      rows[0].classList.add("used-teams");
    }
    for (const game of view.detail.games.filter((g) => g.number < state.game)) {
      addRow(`Game ${game.number}`, ...view.teams.map((team) => {
        const cell = chipRow(ROLES.map((role) =>
          chip(game.lineups[team.id][role].champion, "list", actual, { inUsedList: true })));
        cell.prepend(el("span", "stacked-team", team.name)); // only shown on narrow screens
        cell.setAttribute("role", "group");
        cell.setAttribute("aria-label", `Game ${game.number}, ${team.name}`);
        return cell;
      }));
    }
  }
  const own = state.mode === "played" ? state.added : state.used;
  if (own.size) {
    addRow(state.mode === "played" ? "Added" : "Used",
      chipRow([...own].map((c) => chip(c, "list", actual, { inUsedList: true })), "chips wide"));
  }
  $("used-list").replaceChildren(...rows);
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

const regularLeft = (player, actual) =>
  player.regular.filter((c) => !isUsed(c.name, actual)).length;

function playerCell(team, role, actual) {
  const cell = el("section", "player-cell");
  const player = playerFor(team, role);
  const facts = el("div");
  const picks = el("div");
  cell.append(facts, picks);
  facts.append(el("p", "team", team.name));
  if (!player) {
    cell.setAttribute("aria-label", `${team.name} ${role}`);
    facts.append(el("p", "none-yet", "No games before this date"));
    return cell;
  }
  cell.setAttribute("aria-label", `${team.name} ${role}: ${player.name}`);

  if (state.mode === "custom" && team.roles[role].length > 1) {
    const select = el("select");
    select.setAttribute("aria-label", `${team.name} ${role} player`);
    select.dataset.key = `player:${team.id}:${role}`;
    for (const p of team.roles[role]) select.append(new Option(p.name, p.player_id));
    select.value = player.player_id;
    select.addEventListener("change", () => {
      state.lineup[`${team.id}:${role}`] = select.value;
      saveToAddress();
      render();
    });
    facts.append(select);
  } else {
    facts.append(el("h4", "", player.name));
  }

  const few = player.games < options.small_sample_games;
  facts.append(el("p", `record${few ? " few" : ""}`,
    player.games === 0 ? "No games on record"
      : `${few ? "Only " : ""}${gamesText(player.games)} on record`));

  if (player.regular.length) {
    const count = el("p", "left", "Regular picks left: ");
    count.append(el("strong", "", `${regularLeft(player, actual)} of ${player.regular.length}`));
    facts.append(count);
  } else {
    facts.append(el("p", "left", "No regular picks yet")); // "0 of 0" would look like none left
  }

  const chips = (list) => list.map((c) => chip(c.name, `${team.id}:${role}`, actual, { games: c.games }));
  if (player.regular.length) picks.append(chipRow(chips(player.regular)));
  if (player.occasional.length) {
    const most = options.regular_min_games - 1;
    picks.append(el("p", "group-label", `Played 1–${most} times`),
      chipRow(chips(player.occasional), "chips occasional"));
  }
  return cell;
}

function render() {
  const focusKey = document.activeElement?.dataset?.key;
  const actual = actualPicks();
  renderUsed(actual);

  const period = view.before ? `before ${fullDayText(view.before)}` : "in the full 2026 season";
  $("rules").textContent = `Regular picks: ${options.regular_min_games} or more LCS 2026 games for this team ${period}. `
    + "Numbers show games played. Click a champion to mark it used or available. Bans are not included.";
  const status = el("div", "bar-status");
  if (isEdited()) {
    const button = el("button", "", "Restore");
    button.type = "button";
    button.setAttribute("aria-label", "Restore actual picks");
    button.addEventListener("click", restoreActual);
    status.append(el("span", "edited", "Edited"), button);
  }
  $("team-heads").replaceChildren(status, ...view.teams.map((team) => {
    // Stays in view while scrolling, so all ten counts can be read at once.
    const head = el("div", "team-head");
    const counts = el("p", "counts");
    for (const role of ROLES) {
      const player = playerFor(team, role);
      const item = el("span", "", `${role} `);
      item.append(el("b", "", player?.regular.length ? `${regularLeft(player, actual)}/${player.regular.length}` : "–"));
      counts.append(item);
    }
    head.append(el("strong", "", team.name), counts);
    return head;
  }));

  $("lanes").replaceChildren(...ROLES.map((role) => {
    const lane = el("section", "lane");
    lane.append(el("h3", "", role), ...view.teams.map((team) => playerCell(team, role, actual)));
    return lane;
  }));

  if (focusKey) {
    const same = document.querySelector(`[data-key="${CSS.escape(focusKey)}"]`);
    (same || $("used-title")).focus({ preventScroll: true });
  }
}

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
    item.addEventListener("mousedown", (e) => { e.preventDefault(); addChampion(name); });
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
  toggle(name); // only unused champions are offered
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
  if (mode === "custom" && !state.left) {
    [state.left, state.right] = options.series.find((s) => s.id === state.series).teams.map((t) => t.id);
  }
  $("message").textContent = "";
  refresh();
}

async function start() {
  try {
    options = await getJson("/api/planner/options");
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
    $(id).addEventListener("change", (e) => { state[id] = e.target.value; refresh(); });
  }
  $("series").addEventListener("change", (e) => {
    state.series = e.target.value;
    const series = options.series.find((s) => s.id === state.series);
    state.game = Math.min(state.game, series.games);
    resetEdits();
    $("message").textContent = "";
    refresh();
  });
  $("mode-played").addEventListener("click", () => setMode("played"));
  $("mode-custom").addEventListener("click", () => setMode("custom"));
  $("restore").addEventListener("click", restoreActual);
  $("setup").addEventListener("submit", (e) => e.preventDefault());
  connectSearch();
  restoreFromAddress();
  refresh();
}

start();
