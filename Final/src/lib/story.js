// Das Datenmodell der Geschichte: alle Kennzahlen werden hier aus den aufbereiteten
// Strava-Läufen (data.json) und den Apple-Health-Tageswerten (health.json) berechnet.
// Kein Text in den Screens enthält eine Zahl, die nicht von hier kommt.
import { dayNum, sum, mean, pace } from './util.js';

const rad = (x) => (x * Math.PI) / 180;
export function haversine(a, b) {
  const dp = rad(b[0] - a[0]), dl = rad(b[1] - a[1]);
  const h = Math.sin(dp / 2) ** 2 + Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(dl / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}
const MUC = [48.1351, 11.582];
export const CITY = {
  Stuttgart: [48.7758, 9.1829], Zürich: [47.3769, 8.5417], Salzburg: [47.8095, 13.055],
  Paris: [48.8566, 2.3522], Berlin: [52.52, 13.405]
};
export const toMuc = (c) => haversine(MUC, CITY[c]);

export function build(J, H) {
  // ---------- Läufe ----------
  let cumKm = 0;
  const R = J.runs.map((r, k) => {
    const day = dayNum(r.d);
    cumKm += r.km;
    return {
      ...r, nr: k + 1, day, date: r.d.slice(0, 10), cum: cumKm,
      wd: (day + 3) % 7, mo: +r.d.slice(5, 7) - 1, da: +r.d.slice(8, 10),
      hh: +r.d.slice(11, 13) + +r.d.slice(14, 16) / 60, hour: +r.d.slice(11, 13)
    };
  });
  const first = R[0], last = R[R.length - 1];
  const total = sum(R, (r) => r.km);
  const movMin = sum(R, (r) => r.mv);
  const asc = sum(R, (r) => r.asc);
  const peak = R.reduce((a, b) => (b.km > a.km ? b : a));
  const home = R.filter((r) => r.route && !r.away);
  const withRoute = R.filter((r) => r.route);

  // ---------- Health: Tage ----------
  const days = H.days;
  const byDate = Object.fromEntries(days.map((d) => [d.d, d]));
  const hTot = {
    steps: sum(days, (d) => d.s), walk: sum(days, (d) => d.w), bike: sum(days, (d) => d.b || 0),
    floors: sum(days, (d) => d.f || 0), kcal: sum(days, (d) => d.e || 0), train: sum(days, (d) => d.t || 0),
    stand: sum(days, (d) => d.st || 0), daylight: sum(days, (d) => d.dl || 0)
  };
  hTot.avgSteps = hTot.steps / days.length;
  const runDates = new Set(R.map((r) => r.date));
  const stepsRunDays = sum(days.filter((d) => runDates.has(d.d)), (d) => d.s);
  const topDay = days.reduce((a, b) => (b.s > a.s ? b : a));

  // ---------- Monate ----------
  const M = Array.from({ length: 12 }, (_, m) => {
    const rs = R.filter((r) => r.mo === m);
    const ds = days.filter((d) => +d.d.slice(5, 7) - 1 === m);
    const km = sum(rs, (r) => r.km), mv = sum(rs, (r) => r.mv);
    const walk = sum(ds, (d) => d.w);
    return {
      m, n: rs.length, km, mv, asc: sum(rs, (r) => r.asc),
      pace: km ? mv / km : null, longest: rs.length ? Math.max(...rs.map((r) => r.km)) : 0,
      days: ds.length, steps: sum(ds, (d) => d.s), walk, bike: sum(ds, (d) => d.b || 0),
      floors: sum(ds, (d) => d.f || 0), kcal: sum(ds, (d) => d.e || 0), train: sum(ds, (d) => d.t || 0),
      stand: sum(ds, (d) => d.st || 0), daylight: sum(ds, (d) => d.dl || 0),
      stepsPerDay: ds.length ? sum(ds, (d) => d.s) / ds.length : 0, laps: walk * 2.5
    };
  });

  // ---------- Meilensteine, Serien, Rekorde ----------
  const milestones = [100, 200, 300, 400, 500, 600, 700].map((k) => {
    const r = R.find((x) => x.cum >= k);
    return { k, run: r };
  });
  let streak = 1, best = { n: 1, end: 0 };
  for (let i = 1; i < R.length; i++) {
    streak = R[i].day - R[i - 1].day === 1 ? streak + 1 : R[i].day === R[i - 1].day ? streak : 1;
    if (streak > best.n) best = { n: streak, end: i };
  }
  const streakRuns = R.slice(best.end - best.n + 1, best.end + 1);
  const records = [];
  R.forEach((r) => { if (!records.length || r.km > records[records.length - 1].km) records.push(r); });
  const firstOver = (km) => R.find((r) => r.km >= km);

  // ---------- Verteilungen ----------
  const wdN = Array(7).fill(0), hourN = Array(24).fill(0);
  R.forEach((r) => { wdN[r.wd]++; hourN[r.hour]++; });
  const topWd = wdN.indexOf(Math.max(...wdN));
  const topHour = hourN.indexOf(Math.max(...hourN));
  const BUCKETS = [
    { k: 'u5', l: 'unter 5 km', f: (r) => r.km < 5 },
    { k: '5', l: '5 bis unter 10 km', f: (r) => r.km >= 5 && r.km < 10 },
    { k: '10', l: '10 bis unter 15 km', f: (r) => r.km >= 10 && r.km < 15 },
    { k: '15', l: '15 bis unter 20 km', f: (r) => r.km >= 15 && r.km < 20 },
    { k: '20', l: 'ab 20 km', f: (r) => r.km >= 20 }
  ].map((b) => ({ ...b, n: R.filter(b.f).length }));

  // ---------- Besondere Läufe ----------
  const withT = R.filter((r) => r.t != null);
  const hottest = withT.reduce((a, b) => (b.t > a.t ? b : a));
  const coldest = withT.reduce((a, b) => (b.t < a.t ? b : a));
  const fastest = R.reduce((a, b) => (pace(b) < pace(a) ? b : a));
  const fiveK = R.filter((r) => r.km >= 4.9 && r.km <= 5.1);
  const fastest5 = fiveK.reduce((a, b) => (pace(b) < pace(a) ? b : a));

  // ---------- Health: VO2max, Workouts ----------
  const vo2 = days.filter((d) => d.vo2 != null).map((d) => ({ d: d.d, v: d.vo2 }));
  const vMax = vo2.reduce((a, b) => (b.v > a.v ? b : a));
  const sports = {};
  H.workouts.forEach((w) => {
    const s = (sports[w.t] ??= { t: w.t, n: 0, min: 0 });
    s.n++; s.min += w.min;
  });
  const sportList = Object.values(sports).sort((a, b) => b.n - a.n);
  const workoutsIn = (month) => {
    const o = {};
    H.workouts.filter((w) => +w.d.slice(5, 7) - 1 === month).forEach((w) => { o[w.t] = (o[w.t] || 0) + 1; });
    return o;
  };

  // ---------- Vergleichsstrecken (Luftlinie ab München) ----------
  const air = Object.fromEntries(Object.keys(CITY).map((c) => [c, toMuc(c)]));

  return {
    J, H, R, first, last, total, movMin, asc, peak, home, withRoute,
    days, byDate, hTot, stepsRunDays, topDay, M,
    milestones, best: { ...best, runs: streakRuns }, records, firstOver,
    wdN, hourN, topWd, topHour, BUCKETS,
    hottest, coldest, fastest, fastest5, vo2, vMax, sportList, workoutsIn, air,
    avgPace: movMin / total, mech: H.mech
  };
}

export { mean };
