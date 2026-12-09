<script>
  import { getContext, onMount } from 'svelte';
  import { ERAS } from './era.js';
  const BASE = import.meta.env.BASE_URL;
  import { de, fp } from './util.js';

  // Poster-Generator: aus den Jahreszahlen entsteht ein Wrapped-Poster in den Farben eines Schuhs.
  const { R, total, peak, hTot, avgPace } = getContext('D');
  let title = $state('Mein Laufjahr');
  let pal = $state('v');
  let cv, img;
  const KEYS = ['a', 'v', 'p', 'w'];

  function wrap(c, text, maxW) {
    const words = text.split(' '), lines = []; let cur = '';
    for (const w of words) { const t = cur ? cur + ' ' + w : w; if (c.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }
    lines.push(cur); return lines;
  }
  function draw() {
    if (!cv) return;
    const W = 1080, H = 1350, c = cv.getContext('2d'), E = ERAS[pal];
    const fg = E.fg, mut = E.id === 'v' ? '#3d4a00' : E.id === 'p' ? '#5a0c2a' : E.id === 'w' ? '#c6bde0' : '#9a9a95';
    c.fillStyle = E.bg; c.fillRect(0, 0, W, H);
    const g = c.createRadialGradient(W, 0, 0, W, 0, 900);
    g.addColorStop(0, E.id === 'a' ? 'rgba(255,255,255,.14)' : 'rgba(255,255,255,.28)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.textBaseline = 'alphabetic';
    c.fillStyle = fg; c.font = '600 26px Inter, sans-serif'; c.letterSpacing = '4px';
    c.fillText('MEIN LAUFJAHR 2026', 72, 110);
    c.letterSpacing = '0px';
    // Titel
    const T = (title || ' ').toUpperCase().slice(0, 30);
    let size = 250; c.font = `800 ${size}px "Barlow Condensed", Impact, sans-serif`;
    let lines = wrap(c, T, 936);
    while ((lines.length > 3 || lines.some((l) => c.measureText(l).width > 936)) && size > 90) { size -= 8; c.font = `800 ${size}px "Barlow Condensed", Impact, sans-serif`; lines = wrap(c, T, 936); }
    c.fillStyle = fg;
    lines.forEach((l, i) => c.fillText(l, 68, 150 + size * 0.88 * (i + 1)));
    // Schuh
    if (img?.complete && img.naturalWidth) {
      c.save(); c.translate(740, 812); c.rotate(-0.04);
      c.beginPath(); c.roundRect(-270, -203, 540, 405, 36); c.clip();
      c.drawImage(img, -270, -203, 540, 405); c.restore();
    }
    // Große Zahl
    c.fillStyle = E.id === 'a' ? '#fff' : E.id === 'p' ? '#fff' : E.acc;
    c.font = '800 280px "Barlow Condensed", Impact, sans-serif';
    c.fillText(de(total, 0), 62, 1085);
    c.fillStyle = fg; c.font = '800 80px "Barlow Condensed", Impact, sans-serif';
    c.fillText('KILOMETER', 70, 1160);
    // Zahlenzeile
    c.font = '600 24px Inter, sans-serif';
    const stats = [[String(R.length), 'LÄUFE'], [de(peak.km, 2), 'LÄNGSTER LAUF (KM)'], [fp(avgPace), 'Ø PACE (MIN/KM)'], [de(hTot.steps / 1e6, 2), 'MIO. SCHRITTE']];
    stats.forEach(([v, l], i) => {
      const x = 72 + i * 245;
      c.fillStyle = fg; c.font = '800 64px "Barlow Condensed", Impact, sans-serif'; c.fillText(v, x, 1262);
      c.fillStyle = mut; c.font = '600 16px Inter, sans-serif'; c.letterSpacing = '2px'; c.fillText(l, x, 1296); c.letterSpacing = '0px';
    });
  }
  function load() {
    const i = new Image(); i.onload = () => { img = i; draw(); };
    i.src = BASE + 'shoes/' + pal + '.jpg';
  }
  onMount(async () => { try { await Promise.all([document.fonts.load('800 80px "Barlow Condensed"'), document.fonts.load('600 20px Inter')]); } catch {} load(); });
  $effect(() => { pal; load(); });
  $effect(() => { title; draw(); });
  function save() { cv.toBlob((b) => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'mein-laufjahr-2026-poster.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }); }
</script>

<div class="cov">
  <canvas bind:this={cv} width="1080" height="1350" aria-label="Poster mit deinen Jahreszahlen"></canvas>
  <div class="card ed">
    <b>Dein Poster</b>
    <label>Titel<input bind:value={title} maxlength="30"></label>
    <div class="chips">{#each KEYS as k}<button class="chip" class:on={pal === k} onclick={() => (pal = k)}>{ERAS[k].name}</button>{/each}</div>
    <button onclick={save}>Als PNG speichern</button>
    <p class="note" style="margin:0">Die Farben stammen von deinen Schuhen: Adidas schwarz-weiß, Nike neongelb, pink und weiß.</p>
  </div>
</div>

<style>
  .cov{display:grid;grid-template-columns:minmax(220px,340px) 1fr;gap:24px;align-items:start;margin-top:18px}
  canvas{width:100%;height:auto;border-radius:22px;box-shadow:0 24px 60px rgba(0,0,0,.3);background:#fff}
  .ed{margin-top:0;display:grid;gap:12px}
  label{display:grid;gap:6px;font-size:.84rem;color:var(--mut)}
  input:not([type=range]){font:600 1.05rem var(--body);padding:.7em 1em;border:1.5px solid var(--line);border-radius:14px;background:transparent;color:var(--fg);min-width:0}
  @media (max-width:640px){.cov{grid-template-columns:1fr}canvas{max-width:340px}}
</style>
