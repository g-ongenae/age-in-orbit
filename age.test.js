import { test } from "node:test";
import assert from "node:assert/strict";
import { age, yearStats } from "./docs/age.js";
import seasons from "./docs/seasons.js";

test("2027 belongs to all five prime categories even considered alone", () => {
  const { Leap, ...groups } = yearStats(2027, 2027);
  for (const years of Object.values(groups)) assert.deepEqual(years, [2027]);
  assert.deepEqual(yearStats(1899, 1904).Leap, [1904]);
  assert.deepEqual(yearStats(2000, 2000).Leap, [2000]);
});
test("season starts are counted only after birth, including the current instant", () => {
  const t = seasons[224][0];
  assert.equal(new Date(t).toISOString().slice(0, 10), "2024-03-20");
  assert.equal(age(new Date(t - 1000), new Date(t)).seasons, 1);
  assert.equal(age(new Date(t), new Date(t + 1000)).seasons, 0);
});
test("leap day and short months preserve the birth time", () => {
  const birth = new Date(2000, 1, 29, 12, 30);
  assert.equal(age(birth, new Date(2023, 1, 28, 12, 29)).years, 22);
  assert.equal(age(birth, new Date(2023, 1, 28, 12, 30)).years, 23);
  assert.equal(age(new Date(2023, 0, 31), new Date(2023, 1, 28)).months, 1);
});
test("countdown uses calendar dates even when the clock goes back", () => {
  const birth = new Date(2000, 9, 28, 16);
  assert.equal(age(birth, new Date(2024, 9, 26, 10)).daysUntilBirthday, 2);
  assert.equal(age(birth, new Date(2024, 9, 28, 10)).daysUntilBirthday, 0);
});
