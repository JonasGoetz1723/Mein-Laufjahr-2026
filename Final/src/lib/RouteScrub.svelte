<script>
  import { rv } from './actions.js';
  import { normD, de, hmmss, fp } from './util.js';

  // Der längste Lauf zum Nachverfolgen: Regler oder Autolauf bewegen einen Punkt entlang der Route.
  let { r } = $props();
  const Q = r.route, N = Q.x.length;
  const x0 = Math.min(...Q.x), x1 = Math.max(...Q.x), y0 = Math.min(...Q.y), y1 = Math.max(...Q.y);
  const w = Math.max(x1 - x0, 1), h = Math.max(y1 - y0, 1), s = Math.max(w, h), k = 88 / s;
  // i ist beim Abspielen und Ziehen eine Kommazahl: Werte zwischen zwei Messpunkten interpolieren
  const at = (A, f) => {
    const a = Math.min(N - 1, Math.max(0, Math.floor(f))), b = Math.min(N - 1, a + 1), u = f - a;
    return A[a] + (A[b] - A[a]) * u;
  };
  const px = (f) => (at(Q.x, f) - x0 + (s - w) / 2) * k + 6;
  const py = (f) => (at(Q.y, f) - y0 + (s - h) / 2) * k + 6;
  const e0 = Math.min(...Q.e), e1 = Math.max(...Q.e);
  const prof = Q.e.map((e, i) => (i / (N - 1)) * 300 + ',' + (58 - ((e - e0) / Math.max(e1 - e0, 1)) * 50)).join(' ');
  let i = $state(0);
  let playing = $state(false);
  let raf;
  // Die Route ist gekürzt (erster/letzter Punkt fehlen): Strecke und Zeit auf 0 bis Gesamtwert skalieren
  const d0 = Q.d[0], d1 = Q.d[N - 1], t0 = Q.t[0], t1 = Q.t[N - 1];
  const km = $derived(((at(Q.d, i) - d0) / Math.max(d1 - d0, 1)) * r.km);
  // Die Zeitstempel der gekuerzten Route sind unzuverlaessig (springen abschnittsweise).
  // Deshalb: Zeit laeuft proportional zur Strecke, am Ende genau die echte Bewegungszeit.
  const total = r.mv ? r.mv * 60 : t1 - t0;
  const secs = $derived((km / r.km) * total);
  const pc = total / 60 / r.km;  // Durchschnittspace des ganzen Laufs in min/km
  const pct = $derived(i / (N - 1));

  function play() {
    if (playing) { playing = false; cancelAnimationFrame(raf); return; }
    if (i >= N - 1) i = 0;
    playing = true;
    let last = performance.now();
    const step = (t) => {
      i = Math.min(N - 1, i + (t - last) / 55);
      last = t;
      if (i >= N - 1) { playing = false; return; }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  }
</script>

<div class="rs">
  <svg class="route rv" use:rv viewBox="0 0 100 100" role="img" aria-label="Route des längsten Laufs mit beweglichem Punkt">
    <path class="draw" pathLength="1" d={normD(r, 100, 6)} fill="none" stroke="var(--acc)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" />
    <circle cx={px(i)} cy={py(i)} r="4.6" fill="var(--hl)" stroke="var(--bg)" stroke-width="1.6" />
    
  </svg>
  <div class="ctl card">
    <div class="read">
      <div><strong>{de(km, 2)}</strong><small>km</small></div>
      <div><strong>{hmmss(secs / 60)}</strong><small>Zeit</small></div>
      <div><strong>{fp(pc)}</strong><small>Ø min/km</small></div>
      <div><strong>{Math.round(at(Q.e, i))}</strong><small>m ü. NN</small></div>
    </div>
    <svg class="prof" viewBox="0 0 300 64" preserveAspectRatio="none" aria-hidden="true">
      <polyline points={prof} fill="none" stroke="var(--hl)" stroke-width="3" vector-effect="non-scaling-stroke" />
      <line x1={pct * 300} x2={pct * 300} y1="0" y2="64" stroke="var(--fg)" stroke-width="3" vector-effect="non-scaling-stroke" />
    </svg>
    <div class="row">
      <button onclick={play}>{playing ? 'Stopp' : 'Lauf abspielen'}</button>
      <input type="range" min="0" max={N - 1} step="0.1" bind:value={i} aria-label="Position auf der Strecke" oninput={() => { playing = false; cancelAnimationFrame(raf); }} style="flex:1;min-width:140px">
    </div>
  </div>
</div>

<style>
  .rs{display:grid;gap:10px}
  .read{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;text-align:center}
  .read strong{display:block;font:800 1.7rem/1 var(--head);color:var(--hl);letter-spacing:.03em}
  .read small{font-size:.75rem;color:var(--mut)}
  .prof{width:100%;height:56px;margin:8px 0;background:var(--line);border-radius:12px}
  .ctl{margin-top:0}
</style>
