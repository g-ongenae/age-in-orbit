import seasons from "./seasons.js";

export const planets = {
  Mercury: 87.969,
  Venus: 224.701,
  Earth: 365.256,
  Mars: 686.98,
  Jupiter: 4332.59,
  Saturn: 10759.22,
  Uranus: 30688.5,
  Neptune: 60182,
};
export const day = 86400000;
const boundaries = seasons.flat();
export function prime(n) {
  if (!Number.isInteger(n) || n < 2) return false;
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return false;
  return true;
}
export function yearStats(first, last) {
  const result = {
    Leap: [],
    Prime: [],
    Safe: [],
    Strong: [],
    Twin: [],
    "Prime-indexed": [],
  };
  let index = 0,
    prev = 0;
  for (let y = 2; y <= last; y++) {
    if (y >= first && y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0))
      result.Leap.push(y);
    if (!prime(y)) continue;
    index++;
    if (y >= first) {
      result.Prime.push(y);
      if (prime((y - 1) / 2)) result.Safe.push(y);
      let next = y + 1;
      while (!prime(next)) next++;
      if (2 * y > prev + next) result.Strong.push(y);
      if (y - prev === 2 || next - y === 2) result.Twin.push(y);
      if (prime(index)) result["Prime-indexed"].push(y);
    }
    prev = y;
  }
  return result;
}
function shift(birth, months) {
  const m = birth.getMonth() + months,
    y = birth.getFullYear();
  const d = Math.min(birth.getDate(), new Date(y, m + 1, 0).getDate());
  return new Date(y, m, d, birth.getHours(), birth.getMinutes());
}
const civilDate = (d) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
export function age(birth, now) {
  let months =
    (now.getFullYear() - birth.getFullYear()) * 12 +
    now.getMonth() -
    birth.getMonth();
  if (shift(birth, months) > now) months--;
  const anchor = shift(birth, months);
  const todayAtBirthTime = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    birth.getHours(),
    birth.getMinutes(),
  );
  const days =
    (civilDate(now) - civilDate(anchor)) / day - Number(now < todayAtBirthTime);
  const nextBirthday = shift(birth, (Math.floor(months / 12) + 1) * 12);
  const seconds = Math.floor((now - birth) / 1000);
  return {
    years: Math.floor(months / 12),
    months,
    days,
    seconds,
    seasons: boundaries.filter((t) => t > birth && t <= now).length,
    nextBirthday,
    daysUntilBirthday: (civilDate(nextBirthday) - civilDate(now)) / day,
  };
}
