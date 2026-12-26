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
  open: new Set(), // "teamId:role" of the players whose folded champions are shown
};

const narrow = matchMedia("(max-width: 800px)"); // same width as in planner.css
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
  if (!valid) $("message").textContent = "The teams in the link were not found. Showing two other teams instead.";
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
  closePanel();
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
    const [roles, pairs] = await Promise.all(["", "/pairs"].map((part) =>
      Promise.all(teams.map((t) => load(`/api/planner/teams/${t.id}${part}${query}`)))));
    if (request !== latestRequest) return; // a newer choice was made meanwhile
    view = { teams: teams.map((t, i) => ({ ...t, roles: roles[i], pairs: pairs[i] })), detail, before };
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

// A champion button. `key` finds the same button again after redrawing.
function chip(champion, key, actual, { games, inUsedList = false, inBanList = false } = {}) {
  const used = isUsed(champion, actual);
  const pick = actual.get(champion);
  const banned = isBanned(champion);
  const button = el("button", `chip ${used ? "used" : banned ? "banned" : "available"}`);
  button.type = "button";
  button.dataset.key = `${key}:${champion}`;
  if (inUsedList && used) button.classList.remove("used");
  button.append(el("span", "name", champion));
  if (games) button.append(el("b", "", games));

  const usedIn = pick ? `used in game ${pick.game} by ${pick.team.name}` : "marked as picked by you";
  if (used && !inUsedList) button.append(el("small", "", pick ? `G${pick.game}` : "Used"));
  if (inUsedList && !used && !banned) button.append(el("small", "", "not used"));
  if (banned && !inBanList) button.append(el("small", "", "Ban"));

  const status = used ? usedIn : banned ? "banned this game" : "available";
  button.setAttribute("aria-haspopup", "dialog");
  button.setAttribute("aria-label", [champion, games && gamesText(games), status].filter(Boolean).join(", "));
  button.title = `${status[0].toUpperCase()}${status.slice(1)}`;
  connectPanel(button, () => champion);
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
  const marked = state.mode === "played" ? state.added.size : 0;
  const champions = (n) => `${n} ${n === 1 ? "champion" : "champions"}`;
  $("used-title").textContent = state.mode === "custom" ? customTitle(count)
    : `${champions(count - marked)} used before game ${state.game}${marked ? `, plus ${marked} marked by you` : ""}`;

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

function renderBans(actual) {
  const count = state.banned.size;
  $("bans-title").textContent = count ? `${count} of ${BANS_PER_GAME} bans this game` : "No bans set for this game";
  const real = state.mode === "played" ? actualBans() : [];
  const skipped = real.filter((b) => isUsed(b.champion, actual)).map((b) => b.champion);
  const same = real.length - skipped.length === count
    && real.every((b) => skipped.includes(b.champion) || state.banned.get(b.champion) === b.team_id);
  $("load-bans").hidden = state.mode !== "played" || same;
  $("load-bans").textContent = count ? "Replace with actual bans" : "Load actual bans";
  $("ban-note").textContent = same && skipped.length
    ? `Not loaded because you marked it as picked: ${skipped.join(", ")}` : "";
  $("clear-bans").hidden = !count;

  const chips = (teamId) => [...state.banned].filter(([, team]) => team === teamId)
    .map(([c]) => chip(c, "bans", actual, { inBanList: true }));
  const rows = [];
  const addRow = (label, ...cells) => {
    const row = el("div", "used-row");
    row.append(el("span", "", label), ...cells);
    rows.push(row);
  };
  if ([...state.banned.values()].some(Boolean)) {
    addRow("Banned by", ...view.teams.map((team) => {
      const cell = chipRow(chips(team.id));
      cell.prepend(el("span", "stacked-team", team.name));
      cell.setAttribute("role", "group");
      cell.setAttribute("aria-label", `Banned by ${team.name}`);
      return cell;
    }));
  }
  const own = chips("");
  if (own.length) addRow("Added bans", chipRow(own, "chips wide"));
  $("ban-list").replaceChildren(...rows);
}

// Every hand-picked pair for these two roles whose champions these two players have both played.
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
        const why = [a, b].flatMap(({ name }) =>
          (isUsed(name, actual) ? [`${name} used`] : isBanned(name) ? [`${name} banned`] : []));
        if (why.length) {
          closed.push(`${a.name} + ${b.name} (${why.join(", ")})`);
          continue;
        }
        const together = team.pairs.find((p) => p.champions[0] === a.name && p.champions[1] === b.name
          && p.players[0] === a.player.player_id && p.players[1] === b.player.player_id)?.games || 0;
        const item = el("li");
        item.append(el("strong", "", `${a.name} + ${b.name}`),
          el("span", "", together ? `played together ${together === 1 ? "once" : `${together} times`}` : "never played together"),
          el("small", "", `${a.player.name} ${gamesOn(a.player, a.name)}, ${b.player.name} ${gamesOn(b.player, b.name)}`));
        items.push(item);
      }
    }
  }
  if (!items.length && !closed.length) return null;
  const box = el("div", "pairs");
  const partner = options.linked_roles.find((pair) => pair.includes(role)).find((r) => r !== role);
  box.append(el("p", "group-label", `Pairs still open with ${partner}${items.length ? "" : ": none"}`));
  if (items.length) {
    const list = el("ul");
    list.append(...items);
    box.append(list);
  }
  if (closed.length) box.append(el("p", "closed", `Closed: ${closed.join("; ")}`));
  return box;
}

function gamesOn(player, champion) {
  if (!player) return 0;
  return [...player.regular, ...player.occasional].find((c) => c.name === champion)?.games || 0;
}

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

const regularLeft = (player, actual) =>
  player.regular.filter((c) => !isUsed(c.name, actual)).length;

const leftAfterBans = (player, actual) =>
  player.regular.filter((c) => !isUsed(c.name, actual) && !isBanned(c.name)).length;

function playerCell(team, role, actual) {
  const cell = el("section", "player-cell");
  cell.dataset.cell = `${team.id}:${role}`;
  const player = playerFor(team, role);
  const facts = el("div", "facts");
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
    if (state.banned.size) {
      const after = leftAfterBans(player, actual);
      const same = after === regularLeft(player, actual);
      // A quiet role stays short: the line is left out when the bans change nothing.
      if (!same || state.focus.has(role)) facts.append(el("p", `after-bans${same ? " same" : ""}`, `${after} left after bans`));
    }
  } else {
    facts.append(el("p", "left", "No regular picks yet")); // "0 of 0" would look like none left
  }

  const real = realPick(team, role);
  if (real) {
    const line = el("p", `real ${real.kind}`, "Picked ");
    line.append(el("strong", "", real.champion), el("span", "", KIND_TEXT[real.kind]()));
    facts.append(line);
  }

  const chips = (list) => list.map((c) => {
    const button = chip(c.name, `${team.id}:${role}`, actual, { games: c.games });
    if (c.name === real?.champion) {
      button.classList.add("picked");
      button.setAttribute("aria-label", `${button.getAttribute("aria-label")}, picked in this game`);
    }
    return button;
  });
  if (player.regular.length) picks.append(chipRow(chips(player.regular)));
  // Roles without focus, and every role on a phone, fold the champions played only once or twice.
  const quiet = !state.focus.has(role);
  const slot = `${team.id}:${role}`;
  const open = state.open.has(slot);
  const lower = role === "Mid" || role === "Support"; // the lower lane of each linked pair
  const pairs = lower ? pairList(team, role, actual) : null;
  const occasional = player.occasional.length;
  const label = `played 1–${options.regular_min_games - 1} times`;
  const folded = [];
  if (occasional && (quiet || narrow.matches)) folded.push(`${occasional} ${label}`);
  if (pairs && quiet) folded.push("pairs");
  if (folded.length) {
    const more = el("button", "more", `${open ? "Hide" : "+"} ${folded.join(", ")}`);
    more.type = "button";
    more.dataset.key = `more:${slot}`;
    more.setAttribute("aria-expanded", open);
    more.setAttribute("aria-label", `${open ? "Hide" : "Show"} ${player.name}: ${folded.join(", ")}`);
    more.addEventListener("click", () => {
      if (!state.open.delete(slot)) state.open.add(slot);
      render();
    });
    if (!player.regular.length) picks.append(chipRow([]));
    picks.querySelector(".chips").append(more);
  }
  if (occasional && (open || !(quiet || narrow.matches))) {
    picks.append(el("p", "group-label", label[0].toUpperCase() + label.slice(1)),
      chipRow(chips(player.occasional), "chips occasional"));
  }
  if (pairs && (open || !quiet)) picks.append(pairs);
  return cell;
}

function render() {
  const focusKey = document.activeElement?.dataset?.key;
  const actual = actualPicks();
  renderUsed(actual);
  renderBans(actual);
  renderReveal();
  renderPresets();

  $("hint").textContent = `Regular pick: ${options.regular_min_games}+ games. Click a champion to compare banning it with letting it be picked.`;
  const period = view.before ? `before ${fullDayText(view.before)}` : "in the full 2026 season";
  $("rules").textContent = `Regular picks: ${options.regular_min_games} or more LCS 2026 games for this team ${period}. `
    + "The number next to a champion is games played. "
    + (state.banned.size ? "Next to a role, → is what is left after this game’s bans. " : "")
    + "Play through only changes which roles stand out, not the counts.";
  const status = el("div", "bar-status");
  if (isEdited()) {
    const button = el("button", "", "Restore");
    button.type = "button";
    button.setAttribute("aria-label", "Restore actual picks");
    button.addEventListener("click", restoreActual);
    status.append(button);
  }
  $("team-heads").replaceChildren(status, ...view.teams.map((team) => {
    // Stays in view while scrolling, so all ten counts can be read at once.
    const head = el("div", "team-head");
    const counts = el("p", "counts");
    for (const role of ROLES) {
      const player = playerFor(team, role);
      const item = el("span", "", `${role} `);
      item.append(el("b", "", player?.regular.length ? `${regularLeft(player, actual)}/${player.regular.length}` : "–"));
      if (state.banned.size && player?.regular.length) {
        const after = leftAfterBans(player, actual);
        if (after !== regularLeft(player, actual)) {
          const left = el("small", "", ` → ${after}`);
          left.title = `${after} left after bans`;
          item.append(left);
        }
      }
      if (!state.focus.has(role)) item.classList.add("quiet");
      counts.append(item);
    }
    head.append(el("strong", "", team.name), counts);
    return head;
  }));

  $("lanes").replaceChildren(...ROLES.map((role) => {
    const focused = state.focus.has(role);
    const lane = el("section", `lane${focused ? "" : " quiet"}`);
    const head = el("div", "lane-head");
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
    head.append(el("h3", "", role), focus);
    const partner = options.linked_roles.find((pair) => pair.includes(role))?.find((r) => r !== role);
    if (partner && focused && state.focus.has(partner)) head.append(el("p", "linked", `Linked with ${partner}`));
    lane.append(head, ...view.teams.map((team) => playerCell(team, role, actual)));
    return lane;
  }));

  if (focusKey) {
    const same = document.querySelector(`[data-key="${CSS.escape(focusKey)}"]`);
    (same || $("used-title")).focus({ preventScroll: true });
  }
}

/* ---------- Panel: ban it, or let it be picked ---------- */

let panelOwner = null; // the element the panel belongs to
let closedByPress = null; // clicking the same champion again closes the panel

function closePanel() {
  if ($("panel").matches(":popover-open")) $("panel").hidePopover();
}

function connectPanel(button, championOf) {
  button.addEventListener("pointerdown", () => {
    closedByPress = $("panel").matches(":popover-open") && panelOwner === button ? button : null;
  });
  button.addEventListener("click", () => {
    if (closedByPress !== button) openPanel(championOf(), button);
    closedByPress = null;
  });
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
      const item = el("li");
      const who = el("span", "", player.name);
      who.append(el("small", "", team.name));
      item.append(who, el("b", "", removed ? `${now} → ${now - 1}` : `${now}`));
      list.append(item);
      if (removed && now === 1) { // zero regular picks does not mean nothing left to play
        const others = player.occasional.filter(open).map((c) => `${c.name} ${c.games}`);
        list.append(el("li", "others", others.length ? `Also played: ${others.join(", ")}` : "No other champion on record is open"));
      }
    }
  }
  return list;
}

function effectCell(summary, lines) {
  const cell = el("div", "effect");
  cell.append(el("p", "", summary));
  if (lines?.children.length) cell.append(lines);
  return cell;
}

function openPanel(champion, owner) {
  if ($("view").inert) return;
  const actual = actualPicks();
  const used = isUsed(champion, actual);
  const banned = isBanned(champion);
  const pick = actual.get(champion);
  const panel = $("panel");
  const title = el("h3", "", champion);
  title.id = "panel-title";
  title.tabIndex = -1;

  const played = view.teams.flatMap((team) => ROLES.map((role) => ({ team, player: playerFor(team, role) })))
    .map(({ player }) => ({ player, games: gamesOn(player, champion) })).filter((x) => x.games);
  const record = played.length
    ? `Games on record: ${played.map(({ player, games }) => `${player.name} ${games}`).join(", ")}`
    : "None of these ten starters has it on record";

  const action = (label, run, disabled = false) => {
    const button = el("button", "", label);
    button.type = "button";
    button.disabled = disabled;
    button.addEventListener("click", () => {
      const key = owner.dataset.key;
      closePanel();
      run();
      const same = key && document.querySelector(`[data-key="${CSS.escape(key)}"]`);
      (same || (owner.isConnected ? owner : $("used-title"))).focus({ preventScroll: true });
    });
    return button;
  };

  panel.replaceChildren(title, el("p", "panel-record", record));
  if (used) {
    panel.append(
      el("p", "", pick ? `Used in game ${pick.game} by ${pick.team.name}. Neither team can pick it again this series.`
        : "Marked as picked by you. Neither team can pick it again this series."),
      action("Mark as available", () => toggleUsed(champion)));
  } else {
    const last = state.mode === "played" ? state.game === view.detail.best_of : state.customGame === state.bestOf;
    const regular = view.teams.some((team) => ROLES.some((role) =>
      playerFor(team, role)?.regular.some((c) => c.name === champion)));
    const full = !banned && state.banned.size >= BANS_PER_GAME;
    const table = el("div", "compare");
    table.append(
      el("h3", "", "Ban it"), el("h3", "", "If it gets picked"),
      el("h4", "", "This game"),
      effectCell("Neither team can use it.", effectLines(champion, actual, { withBans: true, removed: true })),
      effectCell("One team plays it."),
      el("h4", "", "Later games"));
    if (last) {
      table.append(el("p", "span", "This is the last game, so nothing carries over."));
    } else {
      table.append(
        effectCell("Open again for both teams.", effectLines(champion, actual, { withBans: false, removed: false })),
        effectCell("Gone for both teams.", effectLines(champion, actual, { withBans: false, removed: true })));
    }
    table.append(
      banned ? action("Remove ban", () => toggleBan(champion))
        : action("Ban this game", () => toggleBan(champion), full),
      action("Mark as picked", () => toggleUsed(champion)));
    panel.append(table);
    if (full) panel.append(el("p", "hint", "All 10 bans are set. Remove one to ban this champion."));
    panel.append(el("p", "hint", regular
      ? "Numbers are regular picks left. Only this champion is counted; other picks this game use up more."
      : "Not a regular pick for any of these starters, so their regular picks left stay the same."));
  }

  panelOwner = owner;
  owner.scrollIntoView({ block: "nearest" });
  panel.showPopover();
  // Below the champion if there is room, otherwise above it; always inside the window.
  const at = owner.getBoundingClientRect();
  const size = panel.getBoundingClientRect();
  const width = document.documentElement.clientWidth;
  const height = document.documentElement.clientHeight;
  let top = at.bottom + 6;
  if (top + size.height > height - 8) top = at.top - size.height - 6;
  if (top < 8) top = Math.max(8, height - size.height - 8);
  panel.style.left = `${Math.max(8, Math.min(at.left, width - size.width - 8)) + scrollX}px`;
  panel.style.top = `${top + scrollY}px`;
  title.focus({ preventScroll: true });
}

// Tab stays inside the panel while it is open; Escape or a click outside closes it.
$("panel").addEventListener("keydown", (e) => {
  if (e.key !== "Tab") return;
  const buttons = [...$("panel").querySelectorAll("button:not(:disabled)")];
  const at = buttons.indexOf(document.activeElement);
  e.preventDefault();
  buttons.at(e.shiftKey ? (at <= 0 ? -1 : at - 1) : (at + 1) % buttons.length).focus();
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
  openPanel(name, $("add")); // only unused champions are offered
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
    $(id).addEventListener("change", (e) => { state[id] = e.target.value; state.banned.clear(); refresh(); });
  }
  $("series").addEventListener("change", (e) => {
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
  state.focus = new Set(options.focus_roles);
  const at = new URLSearchParams(location.search).get("at"); // a link to one player, from the track record
  restoreFromAddress();
  if (at) state.open.add(at);
  narrow.addEventListener("change", () => { if (view) render(); });
  await refresh();
  const cell = at && document.querySelector(`[data-cell="${CSS.escape(at)}"]`);
  if (cell) {
    cell.tabIndex = -1;
    cell.focus({ preventScroll: true });
    cell.scrollIntoView({ block: "start" });
  }
}

start();
