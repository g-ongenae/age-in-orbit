import { test } from "node:test";
import assert from "node:assert/strict";
import { age, leapYears } from "./docs/age.js";
import seasons from "./docs/seasons.js";

import { mathYears, categories } from "./docs/math.js";

test("leap years include partial years and respect the century rule", () => {
  assert.equal(leapYears(1899, 1904), 1);
  assert.equal(leapYears(2000, 2000), 1);
});
test("all 17 categories have a known match", () => {
  const examples = {
    "Prime years": 2027,
    "Strong primes": 2027,
    "Twin primes": 2027,
    "Perfect squares": 2025,
    "Perfect cubes": 2197,
    "Triangular numbers": 2016,
    "Fibonacci numbers": 2584,
    Palindromes: 2002,
    Repdigits: 2222,
    "Harshad numbers": 2025,
    Semiprimes: 2026,
    "Sum of two squares": 2025,
    "Consecutive cubes": 2024,
    "Split squares": 3025,
    "Powers of two": 2048,
    Factorials: 5040,
    "Binary palindromes": 2015,
  };
  assert.equal(categories.length, 17);
  for (const [name, , matches] of categories) {
    assert.ok(matches(examples[name]), name);
    assert.equal(
      matches(2026),
      ["Sum of two squares", "Semiprimes"].includes(name),
      name,
    );
  }
});
test("counts distinct calendar years, including both endpoints", () => {
  for (const [first, count] of [
    [1940, 10],
    [1960, 9],
    [1980, 8],
    [1990, 8],
    [1995, 7],
    [2000, 5],
    [2010, 5],
    [2020, 4],
    [2026, 0],
  ]) {
    assert.equal(mathYears(first, 2026).length, count, String(first));
  }
  const groups = mathYears(1990, 2026);
  assert.deepEqual(
    groups.map((g) => g.years.length),
    [12, 11, 7, 6, 3, 3, 2, 2],
  );
  assert.deepEqual(
    groups.find((g) => g.title === "Consecutive cubes").years,
    [2016, 2024, 2025],
  );
  assert.deepEqual(
    mathYears(2025, 2026).map((g) => g.title),
    ["Sum of two squares"],
  );
  assert.deepEqual(
    mathYears(1997, 1999).find((g) => g.title === "Twin primes").years,
    [1997, 1999],
  );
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
test("near misses and prime neighbors beyond the selected years", () => {
  const tests = Object.fromEntries(
    categories.map(([name, , matches]) => [name, matches]),
  );
  assert.ok(tests["Prime years"](1999));
  assert.ok(!tests["Strong primes"](1999));
  assert.ok(tests["Twin primes"](1999));
  assert.ok(!tests["Consecutive cubes"](1728));
  assert.ok(!tests["Split squares"](2026));
  assert.deepEqual(mathYears(1999, 2000), []);
});
