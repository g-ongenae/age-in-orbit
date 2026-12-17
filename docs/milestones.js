import { day, leapYears, moonDays } from "./age.js";

const number = (n) => n.toLocaleString("en-US");

export function elapsedTarget(birth, now, period, step, unit) {
  const count = (Math.floor((now - birth) / (period * step)) + 1) * step;
  return [
    number(count) + " " + (count === 1 ? unit.slice(0, -1) : unit),
    birth.getTime() + count * period,
  ];
}

export function timeTargets(birth, now, a) {
  let leap = now.getFullYear() + 1;
  while (!leapYears(leap, leap)) leap++;
  return [
    elapsedTarget(birth, now, 1000, 1000000, "seconds"),
    elapsedTarget(birth, now, 60000, 100000, "minutes"),
    elapsedTarget(birth, now, 3600000, 10000, "hours"),
    elapsedTarget(birth, now, day, 1000, "days"),
    elapsedTarget(birth, now, 7 * day, 100, "weeks"),
    [number(a.months + 1) + (a.months ? " months" : " month"), a.nextMonth],
    elapsedTarget(birth, now, Math.round(moonDays * day), 1, "Moon orbits"),
    [
      a.nextSeason ? "Season " + (a.seasons + 1) : "No further season data",
      a.nextSeason,
    ],
    ["Leap year " + leap, new Date(leap, 0, 1)],
  ];
}

export function delay(ms) {
  if (ms <= 0) return "now";
  const seconds = Math.ceil(ms / 1000);
  if (seconds >= 2 * 365.2425 * 86400)
    return "in ≈ " + (seconds / (365.2425 * 86400)).toFixed(1) + " years";
  const parts = [
    [Math.floor(seconds / 86400), "d"],
    [Math.floor(seconds / 3600) % 24, "h"],
    [Math.floor(seconds / 60) % 60, "m"],
    [seconds % 60, "s"],
  ];
  return (
    "in " +
    parts
      .filter(([value]) => value)
      .slice(0, 2)
      .map(([value, unit]) => number(value) + unit)
      .join(" ")
  );
}
