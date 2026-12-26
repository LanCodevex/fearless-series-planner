const $ = (id) => document.getElementById(id);
let record;

const kinds = () => [
  ["regular", "Regular pick"],
  ["occasional", `Played 1–${record.regular_min_games - 1} times`],
  ["new", "Not on record"],
];
const percent = (n, total) => `${Math.round((n / total) * 100)}%`;

function shareRow(row) {
  const tr = el("tr");
  const label = el("th", "", row.label);
  label.scope = "row";
  const few = row.picks < record.min_games;
  const picks = el("td", "picks", row.picks);
  if (few) picks.append(el("small", "", "small sample"));

  const bar = el("div", "bar");
  bar.setAttribute("aria-hidden", "true"); // the same numbers are in the cells beside it
  for (const [kind, text] of kinds()) {
    if (!row[kind]) continue;
    const part = el("span", kind);
    part.style.flexGrow = row[kind];
    part.title = `${row.label}, ${text}: ${row[kind]} of ${row.picks} (${percent(row[kind], row.picks)})`;
    bar.append(part);
  }
  const barCell = el("td", "bar-cell");
  barCell.append(bar);

  tr.append(label, picks, barCell, ...kinds().map(([kind]) => {
    const cell = el("td", "share", percent(row[kind], row.picks));
    cell.append(el("small", "", row[kind]));
    return cell;
  }));
  return tr;
}

function renderShares() {
  const head = $("shares").tHead.insertRow();
  const columns = [["", ""], ["Picks", ""], ["", "bar-cell"], ...kinds().map(([kind, text]) => [text, kind])];
  for (const [text, kind] of columns) {
    const th = el(text ? "th" : "td", "", text);
    if (text) th.scope = "col";
    if (kind === "bar-cell") th.className = kind;
    else if (kind) th.prepend(el("i", kind));
    head.append(th);
  }
  for (const rows of [[record.all], record.by_game, record.by_role]) {
    const body = $("shares").createTBody();
    body.append(...rows.map(shareRow));
  }
}

function renderMisses() {
  $("misses").setAttribute("role", "table"); // the phone layout would drop the table roles
  $("misses-title").textContent = DEMO
    ? `${record.misses.length} of the ${record.all.new} picks that were not on record: the two series in this demo`
    : `All ${record.misses.length} picks that were not on record`;
  const head = $("misses").createTHead().insertRow();
  for (const text of ["Game", "Player", "Picked", "Games on record", "Teams"]) {
    const th = el("th", "", text);
    th.scope = "col";
    head.append(th);
  }
  head.setAttribute("role", "row");
  for (const th of head.cells) th.setAttribute("role", "columnheader");
  const body = $("misses").createTBody();
  for (const miss of record.misses) {
    const tr = body.insertRow();
    const player = el("td", "player-name", miss.player);
    player.append(el("small", "", miss.role));
    const link = el("a", "", `${dayText(miss.date)}, game ${miss.game}`);
    link.href = `./?series=${miss.series_id}&game=${miss.game}&picks=1&at=${miss.team_id}:${miss.role}`;
    link.setAttribute("aria-label", `${dayText(miss.date)}, game ${miss.game}, ${miss.team} vs ${miss.opponent}`);
    const game = el("td", "when");
    game.append(link);
    const champion = el("td", "champion");
    const name = el("div", "with-portrait");
    name.append(portrait(miss.champion), el("span", "", miss.champion));
    champion.append(name);
    tr.append(game, player, champion, el("td", "record", miss.games_on_record),
      el("td", "teams", `${miss.team} vs ${miss.opponent}`));
    tr.setAttribute("role", "row");
    for (const cell of tr.cells) cell.setAttribute("role", "cell");
  }
}

async function start() {
  try {
    [record] = await Promise.all([getJson("/api/track-record"), loadPortraits()]);
  } catch (error) {
    console.error(error);
    $("message").textContent = LOAD_ERROR;
    return;
  }
  const { all, counted } = record;
  const number = (n) => n.toLocaleString("en-US");
  $("headline").append(el("strong", "", `${all.regular} of ${all.picks} picks`),
    ` (${percent(all.regular, all.picks)}) were regular picks. ${all.occasional} (${percent(all.occasional, all.picks)}) had been played 1–${record.regular_min_games - 1} times, `
    + `and ${all.new} (${percent(all.new, all.picks)}) were not on record.`);
  $("method").textContent = `Uses only matches from before the day of each series. Players need at least ${record.min_games} games on record, `
    + `so ${number(all.picks)} of ${number(all.picks + record.excluded)} picks count, from ${counted.series} of ${record.series} series, `
    + `${counted.players} players and ${counted.teams} teams.`;
  const listed = all.regular + all.occasional;
  $("comparison").append(el("strong", "", "The lists do not predict the next pick. "),
    `A player’s full list averages ${Math.round(record.average_listed)} champions, about ${Math.round(record.average_open)} of them still open after earlier picks and this game’s bans. `
    + `The lists held ${percent(listed, all.picks)} of the picks, and a list of the same length with the role’s most-played champions among other players also held ${percent(record.same_length_list, all.picks)}.`);
  renderShares();
  renderMisses();
  $("content").hidden = false;
}

start();
