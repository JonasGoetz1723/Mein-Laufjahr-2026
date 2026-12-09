<script>
  import { getContext, onMount } from 'svelte';
  import { HERO } from './heroSvg.js';
  import { de } from './util.js';

  // Cover-Generator: baut aus den Jahreszahlen ein Heftcover, das man als PNG speichern kann.
  const { R, total, peak } = getContext('D');
  let title = $state('Käpt’n Kilometer');
  let sub = $state('Die Heldenreise 2026');
  let pal = $state(0);
  let cv;
  let heroImg;
  const PAL = [
    { n: 'Rot', bg: '#E8202A', ray: '#C4141E', acc: '#FFD400', t: '#fff' },
    { n: 'Blau', bg: '#2478D4', ray: '#1B5FAE', acc: '#FFD400', t: '#fff' },
    { n: 'Gelb', bg: '#FFD400', ray: '#F2B800', acc: '#E8202A', t: '#fff' },
    { n: 'Nacht', bg: '#1b1a55', ray: '#2a2878', acc: '#FFD400', t: '#FFD400' }
  ];

  function draw() {
    if (!cv) return;
    const W = 800, H = 1100, c = cv.getContext('2d'), P = PAL[pal];
    c.clearRect(0, 0, W, H);
    c.fillStyle = P.bg; c.fillRect(0, 0, W, H);
    // Strahlen
    c.fillStyle = P.ray;
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2, b = ((i + 0.5) / 24) * Math.PI * 2;
      c.beginPath(); c.moveTo(400, 720); c.lineTo(400 + Math.cos(a) * 1400, 720 + Math.sin(a) * 1400); c.lineTo(400 + Math.cos(b) * 1400, 720 + Math.sin(b) * 1400); c.closePath(); c.fill();
    }
    // Rasterpunkte
    c.fillStyle = 'rgba(20,17,15,.18)';
    for (let y = 0; y < H; y += 18) for (let x = 0; x < W; x += 18) {
      const r = Math.max(0, 4.2 * (1 - y / 520));
      if (r > 0.4) { c.beginPath(); c.arc(x + ((y / 18) % 2) * 9, y, r, 0, 7); c.fill(); }
    }
    // Heft-Kopf
    c.fillStyle = '#FFD400'; c.strokeStyle = '#14110f'; c.lineWidth = 6;
    c.fillRect(34, 34, 190, 70); c.strokeRect(34, 34, 190, 70);
    c.fillStyle = '#14110f'; c.font = '34px Bangers, Impact, sans-serif'; c.textBaseline = 'alphabetic';
    c.fillText('HEFT Nr. 100', 50, 82);
    c.fillStyle = '#fff'; c.fillRect(600, 34, 166, 70); c.strokeRect(600, 34, 166, 70);
    c.fillStyle = '#14110f'; c.font = '26px Bangers, Impact, sans-serif'; c.fillText('PREIS: ' + de(total, 0) + ' KM', 612, 78);
    // Titel
    const T = title.toUpperCase().slice(0, 28) || ' ';
    let size = 150; c.font = size + 'px Bangers, Impact, sans-serif';
    while (c.measureText(T).width > 700 && size > 50) { size -= 4; c.font = size + 'px Bangers, Impact, sans-serif'; }
    c.lineJoin = 'round';
    c.fillStyle = '#14110f'; c.fillText(T, 46 + 9, 250 + 9);
    c.lineWidth = 14; c.strokeStyle = '#14110f'; c.strokeText(T, 40, 250);
    c.fillStyle = P.t === '#fff' ? '#fff' : P.t; c.fillText(T, 40, 250);
    // Untertitel-Band
    c.save(); c.translate(40, 290); c.rotate(-0.025);
    c.fillStyle = P.acc; c.strokeStyle = '#14110f'; c.lineWidth = 6;
    c.font = '48px Bangers, Impact, sans-serif';
    const sw = Math.min(720, c.measureText((sub || ' ').toUpperCase()).width + 50);
    c.fillRect(0, 0, sw, 70); c.strokeRect(0, 0, sw, 70);
    c.fillStyle = P.acc === '#E8202A' ? '#fff' : '#14110f'; c.fillText((sub || ' ').toUpperCase(), 24, 53);
    c.restore();
    // Held
    if (heroImg?.complete) c.drawImage(heroImg, 150, 380, 500, 625);
    // Sprechblase
    c.save(); c.translate(560, 420); c.rotate(0.04);
    c.fillStyle = '#fff'; c.strokeStyle = '#14110f'; c.lineWidth = 6;
    c.beginPath(); c.roundRect(-30, -40, 230, 110, 30); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(20, 66); c.lineTo(-20, 120); c.lineTo(70, 66); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#14110f'; c.font = '34px Bangers, Impact, sans-serif'; c.textAlign = 'center';
    c.fillText(R.length + ' LÄUFE!', 85, 18); c.fillText(de(total, 0) + ' KM!', 85, 56);
    c.restore();
    // Fuß-Band
    c.fillStyle = '#14110f'; c.fillRect(0, 1020, W, 80);
    c.fillStyle = '#FFD400'; c.font = '34px Bangers, Impact, sans-serif'; c.textAlign = 'left';
    c.fillText('LÄNGSTER LAUF: ' + de(peak.km, 2) + ' KM', 34, 1072);
    c.textAlign = 'right'; c.fillText('JANUAR BIS DEZEMBER 2026', 766, 1072); c.textAlign = 'left';
    c.strokeStyle = '#14110f'; c.lineWidth = 16; c.strokeRect(8, 8, W - 16, H - 16);
  }
  onMount(async () => {
    const img = new Image();
    img.onload = () => { heroImg = img; draw(); };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(HERO.replace('<svg ', '<svg width="480" height="600" '));
    try { await document.fonts.load('40px Bangers'); } catch {}
    draw();
  });
  $effect(() => { title; sub; pal; draw(); });
  function save() { cv.toBlob((b) => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'mein-laufjahr-cover.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }); }
</script>

<div class="cov">
  <canvas bind:this={cv} width="800" height="1100" aria-label="Heftcover mit deinen Jahreszahlen"></canvas>
  <div class="card ed">
    <b>Dein Heftcover</b>
    <label>Titel<input bind:value={title} maxlength="28"></label>
    <label>Untertitel<input bind:value={sub} maxlength="32"></label>
    <div class="chips">{#each PAL as p, i}<button class="chip" class:on={pal === i} onclick={() => (pal = i)}>{p.n}</button>{/each}</div>
    <button onclick={save}>Als PNG speichern</button>
  </div>
</div>

<style>
  .cov{display:grid;grid-template-columns:minmax(220px,340px) 1fr;gap:24px;align-items:start;margin-top:18px}
  canvas{width:100%;height:auto;border:4px solid #14110f;box-shadow:8px 8px 0 #14110f;background:#fff;transform:rotate(-1.2deg)}
  .ed{margin-top:0;display:grid;gap:10px}
  label{display:grid;gap:4px;font-size:.9rem}
  input:not([type=range]){font:700 1.05rem var(--body);padding:.45em .6em;border:3px solid #14110f;background:#fff;color:#14110f;min-width:0}
  @media (max-width:640px){.cov{grid-template-columns:1fr}canvas{max-width:340px}}
</style>
