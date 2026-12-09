// Kleine, reine Hilfsfunktionen (Formatierung, Mathe, Farben, Geometrie).

export const MON = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'];
export const MONF = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
export const DAYS = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
export const DAYF = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'];

export const RM = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion:reduce)').matches;

/** Tage seit 1970 für "YYYY-MM-DD…" (ohne Zeitzonen-Effekte). */
export const dayNum = (s) => Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10)) / 864e5;

export const de = (x, d = 1) => x.toLocaleString('de-DE', { minimumFractionDigits: d, maximumFractionDigits: d });
export const fd = (r) => r.da + '. ' + MON[r.mo];
export const hm = (h) => {
  let H = Math.floor(h), M = Math.round((h - H) * 60);
  if (M === 60) { H++; M = 0; }
  return String(H).padStart(2, '0') + ':' + String(M).padStart(2, '0');
};
export const pace = (r) => r.mv / r.km;
export const fp = (p) => {
  let m = Math.floor(p), s = Math.round((p - m) * 60);
  if (s === 60) { m++; s = 0; }
  return m + ':' + String(s).padStart(2, '0');
};

export const sum = (a, f) => a.reduce((s, x) => s + (f ? f(x) : x), 0);
export const mean = (a) => (a.length ? sum(a) / a.length : NaN);
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const easeOut = (k) => 1 - Math.pow(1 - k, 3);

export function corr(a, b) {
  const ma = mean(a), mb = mean(b);
  let n = 0, da = 0, db = 0;
  a.forEach((x, i) => { n += (x - ma) * (b[i] - mb); da += (x - ma) ** 2; db += (b[i] - mb) ** 2; });
  return n / Math.sqrt(da * db || 1);
}

export const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const rgb = (a, b, t) => 'rgb(' + a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(',') + ')';

/** SVG-Pfad in Rohkoordinaten (Meter). */
export const pathD = (Q) => 'M' + Q.x.map((x, i) => x + ' ' + Q.y[i]).join('L');

/** Route in eine quadratische Box (box × box) einpassen, zentriert. */
export function normD(r, box = 100, pad = 6) {
  const Q = r.route;
  const x0 = Math.min(...Q.x), x1 = Math.max(...Q.x), y0 = Math.min(...Q.y), y1 = Math.max(...Q.y);
  const w = Math.max(x1 - x0, 1), h = Math.max(y1 - y0, 1), s = Math.max(w, h);
  const ox = (s - w) / 2, oy = (s - h) / 2, k = (box - 2 * pad) / s;
  return 'M' + Q.x.map((x, i) => ((x - x0 + ox) * k + pad).toFixed(1) + ' ' + ((Q.y[i] - y0 + oy) * k + pad).toFixed(1)).join('L');
}

export function bbox(rs, pad) {
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  rs.forEach((r) => {
    r.route.x.forEach((v) => { x0 = Math.min(x0, v); x1 = Math.max(x1, v); });
    r.route.y.forEach((v) => { y0 = Math.min(y0, v); y1 = Math.max(y1, v); });
  });
  return [x0 - pad, y0 - pad, x1 - x0 + 2 * pad, y1 - y0 + 2 * pad];
}

// ---------- Zeit- und Datumsformate ----------
/** 32.85 min -> "32:51" */
export const mmss = (min) => {
  let m = Math.floor(min), s = Math.round((min - m) * 60);
  if (s === 60) { m++; s = 0; }
  return m + ':' + String(s).padStart(2, '0');
};
/** 130.58 min -> "2:10:35" */
export const hmmss = (min) => {
  const t = Math.round(min * 60), h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), s = t % 60;
  return h + ':' + String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
};
/** 541.1 min -> "9 h 1 min" */
export const hrmin = (min) => Math.floor(Math.round(min) / 60) + ' h ' + (Math.round(min) % 60) + ' min';
/** "2026-04-05" -> "5. April 2026" */
export const dlong = (iso, year = true) => +iso.slice(8, 10) + '. ' + MONF[+iso.slice(5, 7) - 1] + (year ? ' 2026' : '');
/** "2026-04-05" -> "5. Apr" */
export const dshort = (iso) => +iso.slice(8, 10) + '. ' + MON[+iso.slice(5, 7) - 1];
export const MARATHON = 42.195;
export const LAP = 0.4; // Stadionrunde in km
