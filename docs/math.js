function prime(n) {
  if (!Number.isInteger(n) || n < 2) return false;
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return false;
  return true;
}

function neighbor(n, step) {
  do n += step;
  while (n >= 2 && !prime(n));
  return n;
}

const square = (n) => Number.isInteger(Math.sqrt(n));
function twoSquares(n) {
  for (let i = 1; 2 * i * i <= n; i++) if (square(n - i * i)) return true;
  return false;
}

function consecutiveCubes(n) {
  for (let start = 1; start ** 3 < n; start++) {
    let sum = start ** 3;
    for (let i = start + 1; sum < n; i++) {
      sum += i ** 3;
      if (sum === n) return true;
    }
  }
  return false;
}

function semiprime(n) {
  // The smallest divisor above one is prime.
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return prime(n / d);
  return false;
}

function fibonacci(n) {
  let a = 0,
    b = 1;
  while (b < n) [a, b] = [b, a + b];
  return b === n;
}
function factorial(n) {
  let value = 1;
  for (let i = 2; value < n; i++) value *= i;
  return value === n;
}

const palindrome = (s) => s === [...s].reverse().join("");
const digitSum = (n) => [...String(n)].reduce((sum, d) => sum + Number(d), 0);

// Each test runs once per calendar year, even when several representations exist.
export const categories = [
  ["Prime years", "Only 1 and the year itself divide it evenly.", prime],
  [
    "Strong primes",
    "A prime above the average of its two neighboring primes.",
    (n) => n > 2 && prime(n) && 2 * n > neighbor(n, -1) + neighbor(n, 1),
  ],
  [
    "Twin primes",
    "A prime with another prime exactly two years away.",
    (n) => prime(n) && (prime(n - 2) || prime(n + 2)),
  ],
  ["Perfect squares", "A whole number multiplied by itself.", square],
  [
    "Perfect cubes",
    "A whole number raised to the third power.",
    (n) => Math.round(Math.cbrt(n)) ** 3 === n,
  ],
  [
    "Triangular numbers",
    "The sum of consecutive integers starting at 1.",
    (n) => square(8 * n + 1),
  ],
  [
    "Fibonacci numbers",
    "In the sequence starting with 0 and 1, each term adds the previous two.",
    fibonacci,
  ],
  [
    "Palindromes",
    "The digits read the same in both directions.",
    (n) => palindrome(String(n)),
  ],
  [
    "Repdigits",
    "Every digit is the same.",
    (n) => new Set(String(n)).size === 1,
  ],
  [
    "Harshad numbers",
    "The sum of the digits divides the year evenly.",
    (n) => n % digitSum(n) === 0,
  ],
  ["Semiprimes", "The product of two primes, which can be equal.", semiprime],
  [
    "Sum of two squares",
    "Two positive squares add up to the year.",
    twoSquares,
  ],
  [
    "Consecutive cubes",
    "The sum of two or more consecutive positive cubes.",
    consecutiveCubes,
  ],
  [
    "Split squares",
    "Add the two halves of the year and square the result to get the year back.",
    (n) => (Math.floor(n / 100) + (n % 100)) ** 2 === n,
  ],
  [
    "Powers of two",
    "Start at 1 and keep doubling to reach the year.",
    (n) => Number.isInteger(Math.log2(n)),
  ],
  [
    "Factorials",
    "The product of consecutive integers starting at 1.",
    factorial,
  ],
  [
    "Binary palindromes",
    "In binary, the digits read the same in both directions.",
    (n) => palindrome(n.toString(2)),
  ],
];

function nextMatch(last, test) {
  for (let year = last + 1; year <= 9999; year++) if (test(year)) return year;
}

export function mathYears(first, last) {
  const years = Array.from({ length: last - first + 1 }, (_, i) => first + i);
  return categories
    .map(([title, description, test]) => ({
      title,
      description,
      years: years.filter(test),
      test,
    }))
    .filter((group) => group.years.length >= 2)
    .map(({ test, ...group }) => ({
      ...group,
      nextYear: nextMatch(last, test),
    }))
    .sort((a, b) => b.years.length - a.years.length);
}
