const $ = (id) => document.getElementById(id);
let final;
let selected;

const teamName = (id) => final.teams.find((t) => t.id === id).name;

const sideOf = (team) => (team === final.teams[0] ? "one" : "two");

// What happened to a champion in each game: banned, picked, gone (picked earlier) or open.
function steps(champion) {
  let gone = false;
  return final.games.map((game) => {
    if (gone) return { state: "gone", text: "Gone for both teams" };
    for (const team of final.teams) {
      const at = game.picks[team.id].indexOf(champion);
      if (at >= 0) {
        gone = true;
        return { state: `picked ${sideOf(team)}`, text: `Picked by ${team.name}`, detail: `${team.players[at]}, ${final.roles[at].toLowerCase()}` };
      }
      if (game.bans[team.id].includes(champion)) return { state: "banned", text: `Banned by ${team.name}` };
    }
    return { state: "open", text: "Open, not taken" };
  });
}

function bannedThenPicked() {
  const names = new Set(final.games.flatMap((g) => Object.values(g.picks).flat()));
  return [...names].filter((name) => {
    const states = steps(name).map((s) => s.state);
    return states.includes("banned") && states.indexOf("banned") < states.findIndex((s) => s.startsWith("picked"));
  });
}

function select(champion) {
  selected = champion;
  history.replaceState(null, "", `?champion=${encodeURIComponent(champion)}`);
  const key = document.activeElement?.dataset?.key; // the buttons are drawn again, so find the same one
  render();
  if (key) document.querySelector(`[data-key="${CSS.escape(key)}"]`)?.focus({ preventScroll: true });
  if ($("path").getBoundingClientRect().top < 0) $("path").scrollIntoView();
}

function championButton(champion, kind, key) {
  const button = el("button", `champion ${kind}`);
  button.append(portrait(champion), el("span", "name", champion));
  button.type = "button";
  button.dataset.key = `${key}:${champion}`;
  button.setAttribute("aria-pressed", champion === selected);
  button.addEventListener("click", () => select(champion));
  return button;
}

function gameColumn(game, i) {
  const column = el("section", "game");
  const title = el("h3", "", `Game ${i + 1}`);
  title.id = `game-${i + 1}`;
  column.setAttribute("aria-labelledby", title.id);
  column.append(title, el("p", "result", `${teamName(game.winner)} won. ${teamName(game.first_pick)} had first pick.`));
  for (const team of final.teams) {
    const block = el("div", `team ${sideOf(team)}`);
    block.append(el("h4", "", team.name));
    const picks = el("ul", "picks");
    game.picks[team.id].forEach((champion, at) => {
      const item = el("li");
      item.append(championButton(champion, "pick", i), el("small", "", team.players[at]));
      picks.append(item);
    });
    const bans = el("ul", "bans");
    for (const champion of game.bans[team.id]) {
      const item = el("li");
      item.append(championButton(champion, "ban", i));
      bans.append(item);
    }
    block.append(picks, el("p", "label", "Banned"), bans);
    column.append(block);
  }
  return column;
}

function render() {
  const story = final.stories.find((s) => s.champion === selected);
  $("stories").replaceChildren(...final.stories.map((s) => {
    const button = el("button", "", s.title);
    button.type = "button";
    button.dataset.key = `story:${s.champion}`;
    button.setAttribute("aria-pressed", s === story);
    button.addEventListener("click", () => select(s.champion));
    return button;
  }));
  $("path-title").replaceChildren(portrait(selected), `${selected} in this series`);
  $("steps").replaceChildren(...steps(selected).map(({ state, text, detail }, i) => {
    const item = el("li", state);
    item.append(el("small", "", `Game ${i + 1}`), el("strong", "", text));
    if (detail) item.append(el("span", "", detail));
    return item;
  }));
  $("read").replaceChildren();
  $("read").hidden = !story;
  if (story) $("read").append(el("strong", "", "Our read: "), story.read);
  $("games").replaceChildren(...final.games.map(gameColumn));
}

async function start() {
  try {
    [final] = await Promise.all([getJson("worlds-final.json"), loadPortraits()]);
  } catch (error) {
    console.error(error);
    $("message").textContent = LOAD_ERROR;
    return;
  }
  $("count").textContent = `${bannedThenPicked().length} champions were banned in one game and picked in a later one.`;
  $("sources").append("Picks, bans and results: ");
  final.sources.forEach((source, i) => {
    const link = el("a", "", source.name);
    link.href = source.url;
    $("sources").append(i ? ", " : "", link);
  });
  $("sources").append(". Typed in by hand.");
  const known = new Set(final.games.flatMap((g) => [...Object.values(g.picks), ...Object.values(g.bans)].flat()));
  const wanted = new URLSearchParams(location.search).get("champion");
  selected = known.has(wanted) ? wanted : final.stories[0].champion;
  render();
  $("content").hidden = false;
}

start();
