import { mathYears } from "./math.js";
import "./sky.js";
import { delay, elapsedTarget, timeTargets } from "./milestones.js";
import { age, day, moonDays, planets, leapYears } from "./age.js";

const $ = (id) => document.getElementById(id);
const paths = {
  week: "M3 5h18v14H3zM3 10h18M8 10v9m8-9v9",
  leap: "M12 3v18M3 12h18M6 6l12 12M6 18 18 6",

  calendar:
    "M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2M3 10h18M8 3v4m8-4v4M8 14h2m4 0h2m-8 3h2",
  edit: "M4 16 17 3q1-1 2 0l2 2q1 1 0 2L8 20l-5 1zM15 5l4 4",
  clock: "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 6v6l4 2",
  hash: "M10 3 6 21M18 3l-4 18M4 9h17M3 15h17",
  orbit: "M19 12a7 7 0 1 1-14 0 7 7 0 1 1 14 0M5 12C-11 30 33 4 19 7",
  timer: "M20 14a8 8 0 1 1-16 0 8 8 0 1 1 16 0M10 2h4m-2 0v4m0 8 3-4m3-2 2-2",
  sun: "M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1",
  moon: "M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11M17 3v6m-3-3h6",
  leaf: "M5 19C-3 4 16 8 20 3q2 20-15 16M3 22l12-11",
  hour: "M5 3h14M5 21h14M7 3q0 6 5 9-5 3-5 9m10 0q0-6-5-9 5-3 5-9M9 7h6",
};
function icon(name) {
  return (
    '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' +
    paths[name] +
    '"/></svg>'
  );
}
document
  .querySelectorAll("[data-icon]")
  .forEach((i) => (i.innerHTML = icon(i.dataset.icon)));
const palette = [
  ["#ffead9", "#bb531e"],
  ["#e1effa", "#2e659c"],
  ["#eee6fc", "#734ca5"],
  ["#fff1c8", "#a36700"],
  ["#dff2e9", "#23745d"],
  ["#fbe5e4", "#af4446"],
];
const fmt = (d) =>
  d.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
const iso = (d) =>
  [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
const plural = (n, unit) => n + " " + unit + (n === 1 ? "" : "s");
let saved;
try {
  saved = localStorage.getItem("age-in-orbit:birthday");
} catch {}
let birth = new Date(
  (saved || "2000-01-01").replace(/^(....-..-..)$/, "$1T00:00"),
);
if (!(birth <= new Date() && birth.getFullYear() >= 1800)) {
  saved = null;
  birth = new Date("2000-01-01T00:00");
}
let view = "time",
  paused = null,
  previous = "";
function update(i, value) {
  const node = $("n" + i);
  const text = value.toLocaleString("en-US");
  if (node.textContent !== text) node.textContent = text;
}
const discoveryKey = "age-in-orbit:milestone-seen";
let discovered = false;
try {
  discovered = localStorage.getItem(discoveryKey) === "yes";
} catch {}
let tipTimer;
if (!discovered) {
  tipTimer = setTimeout(() => {
    $("milestoneTip").textContent =
      "Hover over a tile, tap it or use Tab to see your next milestone.";
  }, 60000);
}
function markDiscovered() {
  if (discovered) return;
  discovered = true;
  clearTimeout(tipTimer);
  $("milestoneTip").textContent = "";
  try {
    localStorage.setItem(discoveryKey, "yes");
  } catch {}
}

let targets = [];
let active;
function dismiss() {
  if (!active) return;
  active.setAttribute("aria-expanded", "false");
  $("announcement").textContent = "";
  active = null;
}
function refreshHint(now) {
  if (!active) return;
  const date = targets[active.dataset.index][1];
  const hint = active.querySelector(".hint");
  const text = delay(date - now);
  if (hint.textContent !== text) hint.textContent = text;
}
function attachHints(restore, now) {
  $("results")
    .querySelectorAll("article")
    .forEach((card, i) => {
      const [label, date] = targets[i];
      if (!date) return;
      const name = card.querySelector(
        view === "math" ? "h3 > span" : "h3",
      ).textContent;
      card.dataset.name = name;
      const button = document.createElement("button");
      button.className = "milestone";
      button.dataset.index = i;
      button.setAttribute("aria-label", "Next milestone for " + name);
      button.setAttribute("aria-expanded", "false");
      button.setAttribute("aria-controls", "hint" + i);
      button.innerHTML =
        '<span class="milestone-panel">' +
        icon("clock") +
        '<span class="target"></span><span class="hint" id="hint' +
        i +
        '"></span></span>';
      button.querySelector(".target").textContent = label;
      button.querySelector(".hint").textContent = delay(date - now);
      card.append(button);
      function show() {
        if (active === button) return;
        dismiss();
        markDiscovered();
        active = button;
        refreshHint(paused || new Date());
        const rect = card.getBoundingClientRect();
        const spaceBelow = innerHeight - rect.bottom;
        button.classList.toggle(
          "above",
          spaceBelow < button.firstElementChild.offsetHeight &&
            rect.top > spaceBelow,
        );
        button.setAttribute("aria-expanded", "true");
        $("announcement").textContent = name + " · " + button.innerText;
      }
      card.onpointerenter = (e) => {
        if (e.pointerType === "mouse") show();
      };
      card.onpointerleave = (e) => {
        if (
          e.pointerType === "mouse" &&
          active === button &&
          !button.matches(":focus-visible")
        )
          dismiss();
      };
      button.onfocus = () => {
        if (button.matches(":focus-visible")) show();
      };
      button.onblur = () => {
        if (active === button) dismiss();
      };
      card.onclick = (e) => {
        if (!window.getSelection().isCollapsed) return;
        if (active === button && e.pointerType !== "mouse") dismiss();
        else show();
      };
      if (restore?.name === name) {
        if (restore.focused) button.focus({ preventScroll: true });
        if (restore.open) show();
        else dismiss();
      }
    });
}
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") dismiss();
});
document.addEventListener("pointerdown", (e) => {
  if (!active?.parentElement.contains(e.target)) dismiss();
});
function planetAge(now, period) {
  const orbits = (now - birth) / Math.round(period * day);
  return (Math.floor(orbits * 1000) / 1000).toFixed(3);
}
function render() {
  const now = paused || new Date();
  const a = age(birth, now),
    s = a.seconds;
  const remaining = a.daysUntilBirthday;
  const key = [
    view,
    birth.getTime(),
    iso(now),
    a.months,
    a.days,
    a.seasons,
    remaining,
  ].join("/");
  const expired = targets.some(([, date]) => date <= now);
  if (key === previous && !expired) {
    refreshHint(now);
    if (view === "time") {
      for (const [i, d] of [1, 60, 3600, 86400, 604800].entries())
        update(i, Math.floor(s / d));
      update(6, Math.floor(s / 86400 / moonDays));
    }
    if (view === "space")
      Object.values(planets).forEach((period, i) =>
        update(i, planetAge(now, period)),
      );
    return;
  }
  const focused = document.activeElement.matches(".milestone");
  const current = focused ? document.activeElement : active;
  const restore =
    current && $("results").dataset.view === view
      ? {
          name: current.parentElement.dataset.name,
          focused,
          open: current === active,
        }
      : null;
  dismiss();
  previous = key;
  $("results").dataset.view = view;
  $("mathIntro").hidden = view !== "math";
  $("mathIntro").textContent = "";
  $("edit").classList.toggle("example", !saved);
  $("dateLabel").textContent = saved
    ? "Born " + fmt(birth)
    : "Enter your birthday";
  $("caption").textContent = saved
    ? remaining === 0
      ? "Your birthday is today!"
      : "Next birthday · " +
        fmt(a.nextBirthday) +
        " · " +
        plural(remaining, "day") +
        " to go"
    : "Example birthday · January 1, 2000";
  $("summary").textContent = plural(a.years, "year");
  $("remainder").textContent =
    plural(a.months % 12, "month") + " and " + plural(a.days, "day");
  const first = birth.getFullYear(),
    last = now.getFullYear();
  let cards, note;
  if (view === "time") {
    targets = timeTargets(birth, now, a);
    cards = [
      ["Seconds", "timer", s],
      ["Minutes", "clock", Math.floor(s / 60)],
      ["Hours", "hour", Math.floor(s / 3600)],
      ["Days", "sun", Math.floor(s / 86400)],
      ["Weeks", "week", Math.floor(s / 604800)],
      ["Months", "calendar", a.months],
      ["Moon orbits", "moon", Math.floor(s / 86400 / moonDays)],
      ["Seasons started", "leaf", a.seasons],
      ["Leap years lived in", "leap", leapYears(first, last)],
    ];
    note = "";
  } else if (view === "space") {
    targets = Object.entries(planets).map(([name, period]) =>
      elapsedTarget(birth, now, Math.round(period * day), 1, name + " years"),
    );
    cards = Object.entries(planets).map(([name, period]) => [
      name,
      "orbit",
      planetAge(now, period),
      "One year ≈ " + period.toLocaleString("en-US") + " Earth days",
    ]);
    note =
      "Your age in planetary years, based on average orbits around the Sun.";
  } else {
    const groups = mathYears(first, last);
    targets = groups.map((group) => {
      const year = group.nextYear;
      return year
        ? ["Next match · " + year, new Date(year, 0, 1)]
        : ["No match before 10000"];
    });
    $("results").innerHTML = groups
      .map(
        ({ title, description, years }) => `
        <article>
          <h3><span>${title}</span><strong>${years.length}<span class="sr-only"> matching years</span></strong></h3>
          <p>${description}</p>
          <ul class="years" role="list">${years.map((y) => `<li>${y}</li>`).join("")}</ul>
        </article>`,
      )
      .join("");
    attachHints(restore, now);
    $("note").textContent = "";
    $("mathIntro").textContent = groups.length
      ? `${first}–${last} · ${plural(groups.length, "pattern")} with at least two matching years. A year can appear in several patterns.`
      : "No repeats yet. A pattern appears once you’ve lived in two different calendar years that match it.";
    return;
  }
  $("results").innerHTML = cards
    .map(([label, symbol, value, description], i) => {
      const [bg, fg] = palette[i % 6];
      return (
        '<article><h3><i style="--bg:' +
        bg +
        ";--fg:" +
        fg +
        '">' +
        icon(symbol) +
        "</i>" +
        label +
        '</h3><strong id="n' +
        i +
        '">' +
        value.toLocaleString("en-US") +
        "</strong>" +
        (description ? "<p>" + description + "</p>" : "") +
        "</article>"
      );
    })
    .join("");
  attachHints(restore, now);
  $("note").textContent = note;
}
$("info").onclick = () => $("about").showModal();
$("edit").onclick = () => {
  $("date").max = iso(new Date());
  $("date").value = iso(birth);
  $("time").value = saved?.split("T")[1] || "";
  $("error").textContent = "";
  clearErrors();
  $("editor").showModal();
};
$("cancel").onclick = () => $("editor").close();
function clearErrors() {
  $("error").textContent = "";
  for (const field of [$("time"), $("date")])
    field.removeAttribute("aria-invalid");
}
$("birthForm").oninput = clearErrors;
$("birthForm").onsubmit = (e) => {
  e.preventDefault();
  const date = $("date").value,
    time = $("time").value,
    value = time ? date + "T" + time : date;
  const candidate = new Date(date + "T" + (time || "00:00"));
  const skipped =
    iso(candidate) !== date ||
    (time && candidate.toTimeString().slice(0, 5) !== time);
  if (skipped || candidate > new Date()) {
    $("error").textContent = skipped
      ? "This local time does not exist due to a clock change. Choose another time."
      : "Choose a date and time in the past.";
    const field = time ? $("time") : $("date");
    field.setAttribute("aria-invalid", "true");
    field.focus();
    return;
  }
  saved = value;
  birth = candidate;
  try {
    localStorage.setItem("age-in-orbit:birthday", value);
  } catch {}
  $("editor").close();
  setPaused(false);
};
function setPaused(stop) {
  paused = stop ? new Date() : null;
  $("live").classList.toggle("paused", stop);
  $("live").textContent = stop ? "Resume" : "Live";
  $("live").setAttribute(
    "aria-label",
    stop ? "Resume live updates" : "Pause live updates",
  );
  previous = "";
  render();
}
$("live").onclick = () => setPaused(!paused);
for (const button of $("views").children)
  button.onclick = () => {
    view = button.dataset.view;
    for (const b of $("views").children)
      b.setAttribute("aria-pressed", String(b === button));
    render();
  };
function tick() {
  if (!paused) render();
  setTimeout(tick, 1000 - (Date.now() % 1000));
}
tick();
