// Small helpers shared by both pages.

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

// Champion portraits come straight from Riot's Data Dragon; see docs/08-visual-redesign.md.
// Set this to false to show names only. A portrait that fails to load does the same.
const SHOW_PORTRAITS = true;
let portraits = { ids: {} };

async function loadPortraits() {
  if (!SHOW_PORTRAITS) return;
  try {
    portraits = await getJson("portraits.json");
  } catch (error) {
    console.error(error); // names still work
  }
}

function portrait(champion) {
  const id = portraits.ids[champion];
  if (!id) return el("span", "no-portrait");
  const image = el("img", "portrait");
  image.alt = ""; // the name is always beside it or on its button
  image.addEventListener("error", () => image.replaceWith(el("span", "no-portrait")));
  image.src = `https://ddragon.leagueoflegends.com/cdn/${portraits.version}/img/champion/${id}.png`;
  return image;
}

const gamesText = (n) => `${n} ${n === 1 ? "game" : "games"}`;

function dayText(iso) {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", {
    month: "short", day: "numeric", timeZone: "UTC",
  });
}

const fullDayText = (iso) => `${dayText(iso)}, ${iso.slice(0, 4)}`;

const rangeText = (first, last) =>
  first === last ? dayText(first) : `${dayText(first)} – ${dayText(last)}`;

// The online demo (app/export_demo.py) has no server: every answer is in one file.
const DEMO = "demo" in document.documentElement.dataset;
let demoAnswers;

async function getJson(url) {
  if (DEMO && url.startsWith("/api/")) {
    demoAnswers ??= getJson("demo-data.json").catch((error) => { demoAnswers = undefined; throw error; });
    const answers = await demoAnswers;
    if (!(url in answers)) throw new Error(`Not in the demo: ${url}`);
    return structuredClone(answers[url]);
  }
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${response.status} ${url}`);
  return response.json();
}

const LOAD_ERROR = DEMO ? "Could not load the demo. Please reload this page." : "Could not load the data. Check that run.py is still running, then reload this page.";

// The "only matches before" field (#before, #clear, #date-error). Calls onChange
// when the cutoff really changes. While a date is being typed the browser reports
// it as empty or as year 0002; the last cutoff is kept then, instead of silently
// switching to the full season.
function createDateFilter(onChange) {
  const input = document.getElementById("before");
  const clear = document.getElementById("clear");
  const error = document.getElementById("date-error");
  let cutoff = "";
  const isUsable = (value) => /^20\d\d-\d\d-\d\d$/.test(value);

  input.addEventListener("change", () => {
    const value = input.value;
    const incomplete = input.validity.badInput || (value && !isUsable(value));
    error.textContent = incomplete ? "Date incomplete. Results have not changed." : "";
    const changed = !incomplete && value !== cutoff;
    if (changed) cutoff = value;
    clear.hidden = !cutoff && !incomplete;
    if (changed) onChange();
  });
  clear.addEventListener("click", () => {
    input.value = "";
    cutoff = "";
    error.textContent = "";
    clear.hidden = true;
    onChange();
    input.focus();
  });

  return {
    get value() { return cutoff; },
    // For a date that comes from the address bar.
    restore(saved) {
      if (DEMO || !saved) return; // the demo has no other dates, and hides the field
      input.value = isUsable(saved) ? saved : "";
      cutoff = input.value; // the browser empties impossible dates such as Feb 30
      if (!cutoff) error.textContent = "The date in the link is not valid. Showing the full season.";
      clear.hidden = !cutoff;
    },
  };
}
