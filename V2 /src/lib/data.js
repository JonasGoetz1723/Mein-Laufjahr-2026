// Aus data.json (siehe scripts/extract.py) werden hier alle Kennzahlen abgeleitet,
// die mehr als ein Kapitel braucht. Kapitelspezifische Auswertungen stehen in den Komponenten.
import { dayNum, de, sum, mean, corr, pace, DAYS } from './util.js';

export function build(J) {
  const R = J.runs.map((r) => {
    const day = dayNum(r.d);
    return {
      ...r,
      day,
      wd: (day + 3) % 7, // 0 = Montag
      mo: +r.d.slice(5, 7) - 1,
      da: +r.d.slice(8, 10),
      hh: +r.d.slice(11, 13) + +r.d.slice(14, 16) / 60 // Ortszeit als Dezimalstunde
    };
  });

  const first = R[0], last = R[R.length - 1];
  // Zeitachse für alle Jahresdiagramme: das ganze Kalenderjahr
  const Y0 = dayNum('2026-01-01'), Y1 = dayNum('2027-01-01');
  const total = sum(R, (r) => r.km);
  const withRoute = R.filter((r) => r.route);
  const home = withRoute.filter((r) => !r.away);
  const away = withRoute.filter((r) => r.away);
  const peak = R.reduce((a, b) => (b.km > a.km ? b : a));
  const mxkm = Math.max(...R.map((r) => r.km));
  const nIn = R.filter((r) => r.indoor).length;

  // Gültige Kilometerzeiten (verworfene GPS-Sprünge sind null)
  const vs = (r) => r.sp.filter((x) => x);
  const halves = (r) => {
    const v = vs(r), h = Math.floor(v.length / 2);
    return [mean(v.slice(0, h)), mean(v.slice(h))];
  };
  const okR = R.filter((r) => vs(r).length >= 4);
  const negN = okR.filter((r) => { const h = halves(r); return h[1] < h[0]; }).length;

  // Neuland: Anteil der 100-m-Felder, die in nur einem Lauf vorkamen
  const cellsTot = sum(J.cells, (c) => c[2]);
  const known = (1 - J.cells.length / cellsTot) * 100;

  // Wochentage
  const wk = DAYS.map((_, i) => R.filter((r) => r.wd === i));
  const wn = wk.map((a) => a.length);
  const wkm = wk.map((a) => sum(a, (r) => r.km));
  const topD = wn.indexOf(Math.max(...wn));
  const lowD = wn.indexOf(Math.min(...wn));

  // Summen
  const movH = sum(R, (r) => r.mv) / 60;
  const elH = sum(R, (r) => r.el) / 60;
  const asc = sum(R, (r) => r.asc);
  const kcal = sum(R, (r) => r.kcal || 0);
  const nK = R.filter((r) => r.kcal).length;
  const cadM = mean(R.filter((r) => r.cad).map((r) => r.cad));
  const steps = sum(R, (r) => r.mv * (r.cad || cadM));
  const hMean = mean(R.map((r) => r.hh));

  const mbTxt =
    total >= J.mb
      ? 'Das reicht einmal Luftlinie München–Berlin (' + J.mb + ' km) und ' + de(total - J.mb, 0) + ' km obendrauf.'
      : 'Das sind ' + de((total / J.mb) * 100, 0) + ' % der Luftlinie München–Berlin (' + J.mb + ' km).';

  // Einflussfaktoren: Läufe draußen ab 4 km mit Wetterdaten
  const S = R.filter((r) => !r.indoor && r.t != null && r.km >= 4 && pace(r) < 8);
  const VARS = [
    { k: 't', l: 'Temperatur', u: '°C', f: (r) => r.t, dg: 0 },
    { k: 'hum', l: 'Luftfeuchte', u: '%', f: (r) => r.hum, dg: 0 },
    { k: 'wind', l: 'Wind', u: 'km/h', f: (r) => r.wind, dg: 0 },
    { k: 'cloud', l: 'Bewölkung', u: '%', f: (r) => r.cloud, dg: 0 },
    { k: 'slope', l: 'Steigung', u: 'Hm/km', f: (r) => r.asc / r.km, dg: 0 },
    { k: 'km', l: 'Distanz', u: 'km', f: (r) => r.km, dg: 0 },
    { k: 'moon', l: 'Mondphase', u: '0 = Neumond, 0,5 = Vollmond', f: (r) => r.moon, dg: 2 }
  ].map((v) => {
    const pts = S.filter((r) => v.f(r) != null).map((r) => ({ x: v.f(r), y: pace(r), r }));
    return { ...v, pts, cr: corr(pts.map((p) => p.x), pts.map((p) => p.y)) };
  });

  return {
    J, R, first, last, Y0, Y1, total, withRoute, home, away, peak, mxkm, nIn,
    vs, halves, okR, negN, known, cellsTot,
    wn, wkm, topD, lowD,
    movH, elH, asc, kcal, nK, cadM, steps, hMean, mbTxt,
    S, VARS
  };
}
