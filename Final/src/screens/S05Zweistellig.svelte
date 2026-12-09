<script>
  import { getContext } from 'svelte';
  import { rv, seen } from '../lib/actions.js';
  import Screen from '../lib/Screen.svelte';
  import Count from '../lib/Count.svelte';
  import Route from '../lib/Route.svelte';
  import { de, dlong, hmmss } from '../lib/util.js';

  const { R, milestones } = getContext('D');
  const ten = R.find((r) => r.km >= 10);
  const next = R[ten.nr]; // der Lauf danach
  const hundred = milestones[0].run;
  const before = hundred.cum - hundred.km;
  const first = R[0];
  let lit = $state(0);
  const LAPS = 250;
  function fill() {
    const t0 = performance.now();
    const f = (t) => { lit = Math.min(LAPS, Math.round(((t - t0) / 2200) * LAPS)); if (lit < LAPS) requestAnimationFrame(f); };
    requestAnimationFrame(f);
  }
  // 250 Markierungen auf einer Laufbahn aus zwei Geraden und zwei Halbkreisen
  const pts = Array.from({ length: LAPS }, (_, i) => {
    const t = i / LAPS, L = 200, r = 70, per = 2 * L + 2 * Math.PI * r, s = t * per;
    let x, y;
    if (s < L) { x = -L / 2 + s; y = -r; }
    else if (s < L + Math.PI * r) { const a = (s - L) / r; x = L / 2 + r * Math.sin(a); y = -r * Math.cos(a); }
    else if (s < 2 * L + Math.PI * r) { x = L / 2 - (s - L - Math.PI * r); y = r; }
    else { const a = (s - 2 * L - Math.PI * r) / r; x = -L / 2 - r * Math.sin(a); y = r * Math.cos(a); }
    return [x + 176, y + 90];
  });
</script>

<Screen n={5} act="April · Die Zehn" asof="2026-04-08">
  <h2 class="hd rv" use:rv>Zweistellig.<br>Zum ersten Mal.</h2>
  <div class="split">
    <div>
      <p class="sub rv" use:rv>Am {dlong(ten.date, false)} lief ich zum ersten Mal über zehn Kilometer: <b>{de(ten.km, 2)} km</b> in {hmmss(ten.mv)} h Bewegungszeit. Mehr als die doppelte Distanz des ersten Laufs. Drei Tage später folgten {de(next.km, 2)} km.</p>
      <p class="note rv" use:rv>Was im Januar mit {de(first.km, 0)} Kilometern begann, hatte sich innerhalb weniger Monate verdoppelt.</p>
    </div>
    <Route r={ten} width={3.4} label="Strecke des ersten Laufs über zehn Kilometer" />
  </div>

  <div class="laps">
  <h3 class="hd m rv" use:rv>Die ersten 100 Kilometer<br>sind geschafft.</h3>
  <p class="rv" use:rv>Am selben {dlong(hundred.date, false)} sprang mein Zähler von <b>{de(before, 0)}</b> auf <b>{de(hundred.cum, 0)}</b> Laufkilometer. Hundert Kilometer sind 250 Stadionrunden.</p>
  <div use:seen={fill} class="rv track" use:rv>
    <svg viewBox="0 0 352 180" role="img" aria-label="250 Markierungen für 250 Stadionrunden">
      {#each pts as p, i}<circle cx={p[0]} cy={p[1]} r="2.6" fill={i < lit ? 'var(--acc)' : 'var(--line)'} />{/each}
      <text x="176" y="98" text-anchor="middle" class="val" style="font-size:30px;fill:var(--fg)">{lit} Runden</text>
    </svg>
  </div>
  </div>
</Screen>

<style>
  /* Die Stadionrunde bekommt einen eigenen Abschnitt: Überschrift, Text und die komplette Bahn passen in ein Bild. */
  .laps{min-height:100svh;display:flex;flex-direction:column;justify-content:center;padding-block:12vh 6vh;margin-top:6vh}
  .laps .hd{font-size:clamp(2rem,6vw,4rem);margin-bottom:.2em}
  .track svg{width:min(100%,calc(46svh * 352 / 180));height:auto;margin-inline:auto;overflow:visible}
</style>
