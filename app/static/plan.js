/* Series plan: which champion each player uses in the games that are left.
   It only states facts about the coach's own choices; see docs/10-series-plan.md.
   Shares its helpers with planner.js, which runs after this file. */

const PLAN_KINDS = ["Main", "Backup"];

// "teamId:role:game" -> [main, backup]; an empty place is ""
const planKey = (team, role, game) => `${team.id}:${role}:${game}`;
const planned = (team, role, game) => state.plan.get(planKey(team, role, game)) || ["", ""];
const planTeam = () => view.teams.find((t) => t.id === state.planTeam)
  || view.teams.find((t) => t.id === options.home_team) || view.teams[0];

const currentGame = () => (state.mode === "played" ? state.game : state.customGame);
const lastGame = () => (state.mode === "played" ? view.detail.best_of : state.bestOf);
const gamesLeft = () => Array.from({ length: lastGame() - currentGame() + 1 }, (_, i) => currentGame() + i);

// Why the plan does not start at game 1.
function planStartText() {
  const before = currentGame() - 1;
  if (!before) return "";
  const start = state.mode === "custom" ? `This plan starts at game ${currentGame()}.`
    : before === 1 ? "Game 1 is already played." : `Games 1–${before} are already played.`;
  return `${start} To plan from an earlier game, change “Before game” above.`;
}

function setPlanned(team, role, game, index, champion) {
  state.clearedPlan = null; // an edit ends the chance to undo
  const places = [...planned(team, role, game)];
  // The same champion as main and backup would say nothing, so the two change places.
  const other = 1 - index;
  if (champion && places[other] === champion) places[other] = places[index];
  places[index] = champion;
  if (!places[0]) places.reverse(); // a backup without a main pick is the main pick
  if (places[0]) state.plan.set(planKey(team, role, game), places);
  else state.plan.delete(planKey(team, role, game));
}

// Only the games on screen, so nothing disappears unseen.
const shownEntries = (team) => [...state.plan].filter(([key]) => {
  const [id, , game] = key.split(":");
  return id === team.id && gamesLeft().includes(Number(game));
});

function clearPlan(team) {
  state.clearedPlan = { team: team.id, entries: shownEntries(team) };
  for (const [key] of state.clearedPlan.entries) state.plan.delete(key);
}

// Each series keeps its own plan while the page is open.
const plansBySeries = new Map();
function switchPlanSeries(from, to) {
  plansBySeries.set(from, state.plan);
  state.plan = plansBySeries.get(to) || new Map();
}

// In the own setup, a team that is no longer chosen takes its plan with it.
function dropOtherTeams() {
  for (const key of state.plan.keys()) {
    if (![state.left, state.right].includes(key.split(":")[0])) state.plan.delete(key);
  }
}

/* ---------- Address bar ---------- */

function savePlan(query) {
  if (state.plan.size) query.set("plan", [...state.plan].map(([key, places]) => [key, ...places].join(":")).join(","));
  if (state.planTeam) query.set("planteam", state.planTeam);
}

function restorePlan(query) {
  state.planTeam = query.get("planteam") || "";
  for (const item of (query.get("plan") || "").split(",").filter(Boolean)) {
    const [team, role, game, main, backup = ""] = item.split(":");
    const known = (c) => options.champions.includes(c);
    if (!options.teams.some((t) => t.id === team) || !ROLES.includes(role) || !/^[1-5]$/.test(game) || !known(main)) continue;
    state.plan.set(`${team}:${role}:${game}`, [main, known(backup) && backup !== main ? backup : ""]);
  }
}

/* ---------- Facts about one planned champion ---------- */

const usedText = (champion, actual) => {
  const pick = actual.get(champion);
  return pick ? `Used in game ${pick.game} by ${pick.team.name}` : "Marked as picked by you";
};

// The other places in a team's plan with the same champion.
function samePlanned(team, champion, role, game) {
  const found = [];
  for (const g of gamesLeft()) {
    for (const r of ROLES) {
      if (g === game && r === role) continue;
      const index = planned(team, r, g).indexOf(champion);
      if (index >= 0) found.push({ role: r, game: g, main: index === 0 });
    }
  }
  return found;
}

function planFacts(team, role, game, index, champion, actual) {
  const problems = [];
  const notes = [];
  // The user may be marking the pick of the current game itself, which is the plan being carried out.
  if (isUsed(champion, actual)) (game === currentGame() && !actual.has(champion) ? notes : problems).push(usedText(champion, actual));
  else if (isBanned(champion) && game === currentGame()) problems.push("Banned this game");
  for (const other of samePlanned(team, champion, role, game)) {
    const where = `${other.game === game ? "this game" : `game ${other.game}`}${other.role === role ? "" : `, ${other.role}`}`;
    if (index === 0 && other.main) problems.push(`Also the main pick in ${where}`);
    else if (index === 0 || other.main) notes.push(`${other.main ? "Main pick" : "Backup"} in ${where} too`);
  }
  const opponent = view.teams.find((t) => t !== team);
  for (const other of samePlanned(opponent, champion)) {
    notes.push(`Also in your ${opponent.name} plan, game ${other.game}`);
  }
  const rival = playerFor(opponent, role);
  const theirs = rival?.regular.find((c) => c.name === champion);
  if (theirs && !isUsed(champion, actual)) notes.push(`${rival.name}: ${gamesText(theirs.games)}`);
  return { record: recordOf(playerFor(team, role), champion), problems, notes };
}

/* ---------- Drawing ---------- */

function planPlace(team, role, game, index, actual) {
  const champion = planned(team, role, game)[index];
  const kind = PLAN_KINDS[index];
  const button = el("button", `place ${kind.toLowerCase()}`);
  button.type = "button";
  button.dataset.key = `plan:${planKey(team, role, game)}:${index}`;
  const open = state.place && button.dataset.key === `plan:${state.place.join(":")}`;
  if (open) button.classList.add("selected");
  const where = `${playerFor(team, role)?.name || role}, game ${game}, ${kind.toLowerCase()} pick`;
  button.addEventListener("click", () => openPlace(team, role, game, index));
  if (!champion) {
    button.classList.add("empty");
    button.append(`+ ${kind}`);
    button.setAttribute("aria-label", `Choose: ${where}`);
    return button;
  }
  const { record, problems, notes } = planFacts(team, role, game, index, champion, actual);
  if (problems.length) button.classList.add("problem");
  const text = el("span", "text");
  const name = el("strong", "", champion);
  if (index) name.prepend(el("small", "", "Backup "));
  const played = el("span", "played", record ? `${gamesText(record.games)}, last ` : "Not on record");
  if (record) played.append(el("span", isStale(record.last) ? "last stale" : "last", dayText(record.last)));
  text.append(name, played, ...problems.map((p) => el("span", "bad", p)), ...notes.map((n) => el("span", "note", n)));
  button.append(portrait(champion), text);
  button.setAttribute("aria-label", `${where}: ${[champion, played.textContent, ...problems, ...notes].join(". ")}`);
  return button;
}

// What was really picked in a game before this one. It cannot be changed.
function playedCell(team, role, game, player) {
  const pick = game.lineups[team.id][role];
  const cell = el("div", "plan-played");
  cell.append(el("b", "for-readers", `Game ${game.number}, played: `), portrait(pick.champion), el("span", "", pick.champion));
  // Someone else may have played this position then.
  if (pick.player_id !== player?.player_id) cell.append(el("small", "", `by ${pick.name.trim()}`));
  return cell;
}

function renderPlan(actual) {
  const team = planTeam();
  const games = gamesLeft();
  const played = state.mode === "played" ? view.detail.games.filter((g) => g.number < state.game) : [];
  $("plan-start").textContent = planStartText();
  $("plan-start").hidden = !planStartText();
  $("plan-teams").replaceChildren(...view.teams.map((t) => {
    const button = el("button", "", t.name);
    button.type = "button";
    button.dataset.key = `plan-team:${t.id}`;
    button.setAttribute("aria-pressed", t === team);
    button.addEventListener("click", () => {
      state.planTeam = t.id;
      if (state.place) closePanel();
      saveToAddress();
      render();
    });
    return button;
  }));
  const undo = state.clearedPlan?.team === team.id;
  $("clear-plan").hidden = !undo && !shownEntries(team).length;
  $("clear-plan").textContent = undo ? "Undo clear" : "Clear plan";

  const board = $("plan-board");
  board.className = side(team);
  board.style.setProperty("--games", games.length);
  board.style.setProperty("--played", played.length ? `repeat(${played.length}, 78px)` : ""); // repeat(0) is not valid
  const head = el("div", "plan-row plan-head");
  head.append(el("span", "", team.name), ...played.map((g) => el("span", "plan-played", `Game ${g.number}`)),
    ...games.map((g) => el("span", "", `Game ${g}`)), el("span", "", "Regular picks for the rest of the series"));
  board.replaceChildren(head, ...ROLES.map((role) => {
    const player = playerFor(team, role);
    const row = el("section", "plan-row");
    row.setAttribute("aria-label", `Plan for ${player?.name || role}`);
    const who = el("div", "plan-who");
    who.append(el("h3", "", player?.name || "No player on record"), el("small", "", role));
    row.append(who, ...played.map((game) => playedCell(team, role, game, player)), ...games.map((game) => {
      const cell = el("div", "plan-cell");
      cell.append(el("small", "plan-game", `Game ${game}`), planPlace(team, role, game, 0, actual));
      if (planned(team, role, game)[0]) cell.append(planPlace(team, role, game, 1, actual));
      return cell;
    }));
    const now = (player?.regular || []).filter((c) => !isUsed(c.name, actual)).map((c) => c.name);
    const mains = new Set(ROLES.flatMap((r) => games.map((g) => planned(team, r, g)[0])));
    const after = now.filter((c) => !mains.has(c)).length;
    const left = el("p", "plan-left");
    left.append(el("b", "", after === now.length ? `${now.length}` : `${now.length} → ${after}`),
      el("small", "phone", "regular picks for the rest of the series"));
    if (player && !after) { // zero regular picks does not mean nothing left to play
      const others = player.occasional.filter((c) => !isUsed(c.name, actual) && !mains.has(c.name)).map((c) => `${c.name} ${c.games}`);
      left.append(el("small", "", others.length ? `Also played: ${others.join(", ")}` : "No other champion on record is open"));
    }
    row.append(left);
    return row;
  }));
}

/* ---------- Choosing a champion, in the panel at the bottom ---------- */

function openPlace(team, role, game, index) {
  if ($("view").inert) return;
  const place = [planKey(team, role, game), index];
  if (state.place?.join(":") === place.join(":")) return closePanel(); // a second click closes it
  state.place = place;
  state.selected = null;
  ownerKey = `plan:${place.join(":")}`;
  render();
  $("panel-title").focus({ preventScroll: true });
  showAbovePanel();
}

function renderPlacePanel(actual) {
  const [key, index] = state.place;
  const [teamId, role, number] = key.split(":");
  const team = view.teams.find((t) => t.id === teamId);
  const game = Number(number);
  const player = playerFor(team, role);
  const chosen = planned(team, role, game)[index];
  const choose = (champion) => {
    setPlanned(team, role, game, index, champion);
    if (!champion && index) ownerKey = `plan:${key}:0`; // the backup may be gone from the screen
    saveToAddress();
    closePanel();
  };

  const about = el("div", "about");
  const title = el("h2", "", `${player?.name || role}, game ${game}`);
  title.id = "panel-title";
  title.tabIndex = -1;
  title.dataset.key = "panel:title";
  const facts = el("div");
  facts.append(title, el("p", "", `${PLAN_KINDS[index]} pick${chosen ? `: ${chosen}` : ""}`));
  about.append(facts);

  // Champions the player has no record on are found by name.
  const form = el("form", "plan-search");
  const label = el("label", "", "Not listed? Add any champion:");
  const input = el("input");
  input.id = "plan-search";
  input.type = "text";
  input.autocomplete = "off";
  input.placeholder = "Type a name";
  input.dataset.key = "panel:search";
  input.setAttribute("list", "all-champions");
  label.htmlFor = input.id;
  const message = el("p", "bad");
  message.setAttribute("role", "status");
  const add = el("button", "action", "Add");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const typed = plain(input.value);
    const found = typed && (options.champions.find((c) => plain(c) === typed)
      || (options.champions.filter((c) => plain(c).startsWith(typed)).length === 1
        && options.champions.find((c) => plain(c).startsWith(typed))));
    if (!found) message.textContent = "No single champion with that name";
    else if (isUsed(found, actual)) message.textContent = `${found}: ${usedText(found, actual)}`;
    else choose(found);
  });
  form.append(label, input, add, message);
  const list = el("div", "choice plan-choices");
  const pool = [...(player?.regular || []), ...(player?.occasional || [])];
  const open = pool.filter((c) => !isUsed(c.name, actual));
  const gone = pool.filter((c) => isUsed(c.name, actual));
  const row = chipRow(open.map((c) => {
    const button = chip(c.name, "choose", actual, { games: c.games, last: c.last,
      thisGame: game === currentGame(), onClick: () => choose(c.name) });
    if (c.name === chosen) button.classList.add("selected");
    const elsewhere = samePlanned(team, c.name, role, game).map((o) => o.game);
    if (elsewhere.length) {
      const text = `Plan G${[...new Set(elsewhere)].join(", G")}`;
      button.append(el("small", "in-plan", text));
      button.setAttribute("aria-label", `${button.getAttribute("aria-label")}, already in your plan for game ${elsewhere.join(" and ")}`);
    }
    return button;
  }));
  list.append(open.length ? row : el("p", "", "No champion on record is still open for this player."));
  list.append(form);
  if (gone.length) {
    list.append(el("p", "hint", `Gone: ${gone.map((c) => {
      const pick = actual.get(c.name);
      return `${c.name} (${pick ? `game ${pick.game}, ${pick.team.name}` : "marked by you"})`;
    }).join(", ")}`));
  }

  const buttons = el("div", "plan-buttons");
  const button = (text, name, run) => {
    const b = el("button", "action", text);
    b.type = "button";
    b.dataset.key = `panel:${name}`;
    b.addEventListener("click", run);
    return b;
  };
  if (chosen) buttons.append(button(`Remove ${chosen}`, "remove", () => choose("")));
  buttons.append(button("Close", "close", closePanel));
  about.append(buttons);
  $("panel").replaceChildren(about, list);
}

function connectPlan() {
  $("all-champions").replaceChildren(...options.champions.map((c) => new Option(c)));
  $("clear-plan").addEventListener("click", () => {
    if (state.clearedPlan?.team === planTeam().id) {
      for (const [key, places] of state.clearedPlan.entries) state.plan.set(key, places);
      state.clearedPlan = null;
    } else clearPlan(planTeam());
    if (state.place) closePanel();
    saveToAddress();
    render();
    $("plan-title").focus({ preventScroll: true });
  });
  $("to-plan").addEventListener("click", () => {
    $("plan").scrollIntoView();
    $("plan-title").focus({ preventScroll: true });
  });
}
