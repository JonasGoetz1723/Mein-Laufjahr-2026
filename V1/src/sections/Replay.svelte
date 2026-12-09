<script>
  import { getContext, onDestroy, untrack } from 'svelte';
  import { rv } from '../lib/actions.js';
  import { bus } from '../lib/bus.svelte.js';
  import { clamp, de, fd, fp, pathD, RM } from '../lib/util.js';

  const { R, withRoute, peak } = getContext('D');
  const DUR = 16; // Sekunden für den ganzen Lauf im Film

  let selId = $state((withRoute.reduce((a, b) => (b.km > a.km ? b : a))).i);
  let prog = $state(0);
  let play = $state(false);
  let lastT = 0;

  const cur = $derived(R.find((r) => r.i == selId));
  const Q = $derived(cur.route);

  // Kartenausschnitt und Höhenprofil hängen nur vom gewählten Lauf ab
  const geo = $derived.by(() => {
    const x0 = Math.min(...Q.x), x1 = Math.max(...Q.x), y0 = Math.min(...Q.y), y1 = Math.max(...Q.y);
    const s = Math.max(x1 - x0, y1 - y0), pad = s * 0.08;
    return { vb: [x0 - pad, y0 - pad, x1 - x0 + 2 * pad, y1 - y0 + 2 * pad].join(' '), s };
  });
  const prof = $derived.by(() => {
    const e0 = Math.min(...Q.e), e1 = Math.max(...Q.e), rng = Math.max(e1 - e0, 10);
    const d0 = Q.d[0], d1 = Q.d[Q.d.length - 1];
    const px = (d) => 40 + ((d - d0) / (d1 - d0)) * 664;
    const py = (e) => 105 - ((e - e0) / rng) * 85;
    const line = 'M' + Q.d.map((d, i) => px(d) + ' ' + py(Q.e[i])).join('L');
    return { e0, e1, px, py, line, area: line + 'L704 118L40 118Z' };
  });

  // Position auf der Strecke für den Fortschritt p (0 bis 1)
  const at = $derived.by(() => {
    const T = Q.t, tt = T[0] + prog * (T[T.length - 1] - T[0]);
    let i = 0;
    while (i < T.length - 2 && T[i + 1] < tt) i++;
    const f = clamp((tt - T[i]) / Math.max(T[i + 1] - T[i], 1), 0, 1);
    const L = (k) => Q[k][i] + (Q[k][i + 1] - Q[k][i]) * f;
    const x = L('x'), y = L('y'), v = Q.v[i] / 10;
    return {
      x, y, d: L('d'), e: L('e'), tt,
      pts: Q.x.slice(0, i + 1).map((a, k) => a + ',' + Q.y[k]).join(' ') + ' ' + x + ',' + y,
      pace: v < 0.8 ? '–' : 16.667 / v < 3.2 ? 'GPS' : fp(16.667 / v)
    };
  });

  const label = $derived(play ? '❚❚ Pause' : prog >= 1 ? '↺ Nochmal' : prog > 0 ? '▶ Weiter' : '▶ Abspielen');

  function tick(t) {
    if (!play) return;
    prog += (t - lastT) / 1000 / DUR;
    lastT = t;
    if (prog >= 1) { prog = 1; play = false; }
    if (play) requestAnimationFrame(tick);
  }
  function toggle() {
    if (play) { play = false; return; }
    if (prog >= 1) prog = 0;
    play = true;
    lastT = performance.now();
    requestAnimationFrame(tick);
  }
  function choose(id) { play = false; prog = 0; selId = id; }
  onDestroy(() => { play = false; });

  // "Top 5" schickt einen Lauf hierher und startet ihn
  $effect(() => {
    const n = bus.nonce;
    if (!n) return;
    untrack(() => {
      choose(bus.run);
      setTimeout(() => { if (!play) toggle(); }, RM ? 0 : 800);
    });
  });
</script>

<section class="t2" id="replay">
  <div class="k rv" use:rv>Kapitel 6 · Replay</div>
  <h2 class="rv" use:rv>Lauf abspielen</h2>
  <p class="rv mut" use:rv>Wähle einen Lauf und zieh den Regler oder drück Play. Die Linie zeigt meinen echten Weg, der Film ist nur schneller als ich.</p>
  <div class="rv" use:rv>
    <select aria-label="Lauf auswählen" value={selId} onchange={(e) => choose(e.target.value)}>
      {#each withRoute as r}
        <option value={r.i}>{fd(r)} · {de(r.km)} km · {r.n}{r.away ? ' (auswärts)' : ''}</option>
      {/each}
    </select>
  </div>
  <div class="rv" use:rv>
    <svg class="pmap" viewBox={geo.vb} preserveAspectRatio="xMidYMid meet">
      <path d={pathD(Q)} fill="none" stroke="var(--fg)" stroke-opacity=".25" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" />
      <polyline points={at.pts} fill="none" stroke="var(--acc)" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" />
      <circle cx={at.x} cy={at.y} r={geo.s * 0.03} fill="var(--acc)" fill-opacity=".35" />
      <circle cx={at.x} cy={at.y} r={geo.s * 0.016} fill="var(--acc)" stroke="var(--fg)" stroke-width="3" vector-effect="non-scaling-stroke" />
    </svg>
  </div>
  <div class="card">
    <div class="row">
      <button onclick={toggle}>{label}</button>
      <input type="range" min="0" max="1000" value={Math.round(prog * 1000)} style="flex:1;min-width:150px" aria-label="Fortschritt"
        oninput={(e) => { play = false; prog = e.target.value / 1000; }}>
    </div>
    <div class="kv">
      <div><strong>{Math.floor(at.tt / 60)}:{String(Math.floor(at.tt % 60)).padStart(2, '0')}</strong><small>Laufzeit</small></div>
      <div><strong>{de(at.d / 1000, 2)}</strong><small>km</small></div>
      <div><strong>{at.pace}</strong><small>min/km</small></div>
      <div><strong>{Math.round(at.e)}</strong><small>m über Meer</small></div>
    </div>
    <svg viewBox="0 0 720 130" style="margin-top:12px" role="img" aria-label="Höhenprofil">
      <path d={prof.area} fill="var(--fg)" fill-opacity=".2" />
      <path d={prof.line} fill="none" stroke="var(--fg)" stroke-width="3" />
      <text x="36" y={prof.py(prof.e0) + 5} text-anchor="end">{Math.round(prof.e0)}</text>
      <text x="36" y={prof.py(prof.e1) + 5} text-anchor="end">{Math.round(prof.e1)}</text>
      <line x1={prof.px(at.d)} x2={prof.px(at.d)} y1="10" y2="118" stroke="var(--acc)" stroke-width="3" />
    </svg>
  </div>
  <p class="note">
    {cur.n} · {fd(cur)} · {de(cur.km)} km. Anfang und Ende (je 500 m) sind ausgeblendet, deshalb startet der Zähler nicht bei null{cur.nout ? ' · ' + cur.nout + ' Kilometer mit GPS-Sprung verworfen' : ''}.
  </p>
</section>
