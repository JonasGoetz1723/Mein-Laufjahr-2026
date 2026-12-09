<script>
  import { rv } from './actions.js';
  import { normD, de, hmmss, fp } from './util.js';

  // Der längste Lauf zum Nachverfolgen: Regler oder Autolauf bewegen den Helden entlang der Route.
  let { r } = $props();
  const Q = r.route, N = Q.x.length;
  const x0 = Math.min(...Q.x), x1 = Math.max(...Q.x), y0 = Math.min(...Q.y), y1 = Math.max(...Q.y);
  const w = Math.max(x1 - x0, 1), h = Math.max(y1 - y0, 1), s = Math.max(w, h), k = 88 / s;
  const px = (i) => (Q.x[i] - x0 + (s - w) / 2) * k + 6;
  const py = (i) => (Q.y[i] - y0 + (s - h) / 2) * k + 6;
  const e0 = Math.min(...Q.e), e1 = Math.max(...Q.e);
  const prof = Q.e.map((e, i) => (i / (N - 1)) * 300 + ',' + (58 - ((e - e0) / Math.max(e1 - e0, 1)) * 50)).join(' ');
  let i = $state(0);
  let playing = $state(false);
  let raf;
  const km = $derived(Q.d[i] / 1000);
  const secs = $derived(Q.t[i]);
  const pc = $derived(Q.v[i] > 5 ? 1000 / (Q.v[i] / 10) / 60 : null);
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
  const ii = $derived(Math.round(i));
</script>

<div class="rs">
  <svg class="route rv" use:rv viewBox="0 0 100 100" role="img" aria-label="Route des längsten Laufs mit beweglichem Helden">
    <path class="draw" pathLength="1" d={normD(r, 100, 6)} fill="none" stroke="var(--acc)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" />
    <circle cx={px(ii)} cy={py(ii)} r="4.6" fill="#FFD400" stroke="#14110f" stroke-width="1.6" />
    <path d="M{px(ii) - 1.6} {py(ii) - 2.4} l3.2 0 -1.6 2.4 1.8 0 -3 3.6 .8 -2.6 -2 0z" fill="#14110f" />
  </svg>
  <div class="ctl card">
    <div class="read">
      <div><strong>{de(km, 2)}</strong><small>km</small></div>
      <div><strong>{hmmss(secs / 60)}</strong><small>Zeit</small></div>
      <div><strong>{pc ? fp(pc) : '–'}</strong><small>min/km</small></div>
      <div><strong>{Math.round(Q.e[ii])}</strong><small>m ü. NN</small></div>
    </div>
    <svg class="prof" viewBox="0 0 300 64" preserveAspectRatio="none" aria-hidden="true">
      <polyline points={prof} fill="none" stroke="#D6212B" stroke-width="3" vector-effect="non-scaling-stroke" />
      <line x1={pct * 300} x2={pct * 300} y1="0" y2="64" stroke="#14110f" stroke-width="3" vector-effect="non-scaling-stroke" />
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
  .read strong{display:block;font:400 1.6rem/1 var(--head);color:#D6212B;letter-spacing:.03em}
  .read small{font-size:.75rem;color:#54463a}
  .prof{width:100%;height:56px;margin:8px 0;background:rgba(20,17,15,.06);border:2px solid #14110f}
  .ctl{margin-top:0}
</style>
