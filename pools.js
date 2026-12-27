const SMALL_SAMPLE = 30; // same limit as SMALL_SAMPLE_GAMES in app/planner.py

const teamSelect = document.getElementById("team");
const summary = document.getElementById("summary");
const rolesBox = document.getElementById("roles");
let latestRequest = 0;

function percentText(share) {
  const percent = share * 100;
  return percent < 1 ? "<1%" : `${Math.round(percent)}%`;
}

function playerBlock(player) {
  const block = el("section", "player");
  const head = el("div", "player-head");
  head.append(el("h3", "", player.name), el("span", "", gamesText(player.games)));
  block.append(head, el("p", "dates", `Played ${rangeText(player.first, player.last)}`));
  if (player.games < SMALL_SAMPLE) block.append(el("p", "small", "Small sample"));

  const table = el("table");
  const headRow = table.createTHead().insertRow();
  for (const title of ["Champion", "Games", "Share"]) {
    const th = el("th", "", title);
    th.scope = "col";
    headRow.append(th);
  }
  const body = table.createTBody();
  for (const champion of player.champions) {
    const row = body.insertRow();
    const name = el("div", "with-portrait");
    name.append(portrait(champion.name), el("span", "", champion.name));
    row.insertCell().append(name);
    row.insertCell().textContent = champion.games;
    row.insertCell().textContent = percentText(champion.share);
  }
  block.append(table);
  return block;
}

function render(pool, before) {
  summary.replaceChildren(el("strong", "", pool.team.name));
  rolesBox.replaceChildren();
  const cutoffText = before ? ` before ${fullDayText(before)}` : "";
  if (pool.games === 0) {
    summary.append(`0 games${cutoffText}`);
    rolesBox.append(el("p", "empty", "No LCS 2026 games for this team before that date. Pick a later date."));
  } else {
    summary.append(`${gamesText(pool.games)}${cutoffText} (${rangeText(pool.first, pool.last)})`);
    const hasChanges = pool.roles.some((r) => r.players.length > 1);
    for (const { role, players } of pool.roles) {
      const column = el("section", "role");
      column.append(el("h2", "", role));
      // Other players can sit below the visible part of the page, so name them here.
      // Every column gets the line, so the names under it stay level.
      if (hasChanges) {
        const others = players.slice(1).map((p) => p.name).join(", ");
        column.append(el("p", "also", others ? `+ ${others} below` : ""));
      }
      column.append(...players.map(playerBlock));
      rolesBox.append(column);
    }
  }
  if (pool.skipped > 0) {
    summary.append(el("span", "warn", ` (${gamesText(pool.skipped)} left out: positions unclear)`));
  }
}

function showError() {
  summary.replaceChildren();
  rolesBox.replaceChildren(
    el("p", "empty", LOAD_ERROR));
}

async function refresh() {
  const request = ++latestRequest;
  const before = dateFilter.value;
  // Keep the choice in the address bar, so reloading keeps the same view.
  const query = new URLSearchParams({ team: teamSelect.value });
  if (before) query.set("before", before);
  history.replaceState(null, "", `?${query}`);
  try {
    const url = `/api/teams/${teamSelect.value}/pool${before ? `?before=${before}` : ""}`;
    const pool = await getJson(url);
    if (request === latestRequest) render(pool, before); // ignore answers that arrive late
  } catch (error) {
    console.error(error);
    if (request === latestRequest) showError();
  }
}

const dateFilter = createDateFilter(refresh);

async function start() {
  try {
    const [{ teams }] = await Promise.all([getJson("/api/teams"), loadPortraits()]);
    for (const team of teams) teamSelect.append(new Option(team.name, team.id));
    const saved = new URLSearchParams(location.search);
    if (teams.some((t) => t.id === saved.get("team"))) teamSelect.value = saved.get("team");
    dateFilter.restore(saved.get("before"));
  } catch (error) {
    console.error(error);
    showError();
    return;
  }
  teamSelect.addEventListener("change", refresh);
  document.getElementById("filters").addEventListener("submit", (e) => e.preventDefault());
  refresh();
}

start();
