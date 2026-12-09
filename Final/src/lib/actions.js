import { de, easeOut, RM } from './util.js';

let io;
/** use:rv blendet ein Element ein, sobald es sichtbar wird (Klasse "on"). */
export function rv(node) {
  io ??= new IntersectionObserver(
    (es) => es.forEach((e) => { if (e.isIntersecting) e.target.classList.add('on'); }),
    { threshold: 0.12 }
  );
  io.observe(node);
  return { destroy() { io.unobserve(node); } };
}

/** use:countup zählt die erste Zahl im Text hoch, sobald das Element im Bild ist. */
export function countup(node) {
  if (RM) return;
  const txt = node.textContent;
  const m = txt.match(/\d[\d.]*(,\d+)?/);
  if (!m) return;
  const tok = m[0];
  const dec = tok.includes(',') ? tok.split(',')[1].length : 0;
  const val = parseFloat(tok.replace(/\./g, '').replace(',', '.'));
  if (!isFinite(val)) return;
  let raf;
  const obs = new IntersectionObserver((es) => {
    if (!es[0].isIntersecting) return;
    obs.disconnect();
    const t0 = performance.now();
    const f = (t) => {
      const k = Math.min(1, (t - t0) / 1300);
      node.textContent = txt.replace(tok, de(val * easeOut(k), dec));
      if (k < 1) raf = requestAnimationFrame(f);
    };
    raf = requestAnimationFrame(f);
  }, { threshold: 0.6 });
  obs.observe(node);
  return { destroy() { obs.disconnect(); cancelAnimationFrame(raf); } };
}

/** use:seen={() => …} ruft die Funktion einmal auf, sobald das Element sichtbar ist. */
export function seen(node, cb) {
  const io = new IntersectionObserver((es) => {
    if (es[0].isIntersecting) { io.disconnect(); cb(); }
  }, { threshold: 0.35 });
  io.observe(node);
  return { destroy() { io.disconnect(); } };
}
