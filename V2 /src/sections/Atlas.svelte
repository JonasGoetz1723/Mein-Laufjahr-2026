<script>
  import { getContext, onDestroy } from 'svelte';
  import { rv } from '../lib/actions.js';
  import RouteMini from '../lib/RouteMini.svelte';
  import { bbox, clamp, de, easeOut, fd, fp, hex, hm, pace, pathD, rgb, sum } from '../lib/util.js';

  const { J, home, away, withRoute, known } = getContext('D');

  const VH = bbox(home, 300);
  const VA = away.length ? bbox(away, 500) : VH;
  let vb = $state(VH.slice());
  let svg;

  // Häufigkeit: 100-m-Felder, Helligkeit = Zahl der Läufe (log)
  const maxc = Math.max(...J.cells.map((c) => c[2]));
  const heat = J.cells.map((c) => ({
    x: c[0] * J.cell + 4, y: c[1] * J.cell + 4, s: J.cell - 8,
    fill: rgb(hex('#3b2d9c'), hex('#c8ff3d'), Math.log(c[2]) / Math.log(maxc))
  }));

  // Tempo: Streckenstücke in 8 Geschwindigkeitsklassen gebündelt (ein Pfad pro Klasse)
  const bins = Array.from({ length: 8 }, () => []);
  withRoute.forEach((r) => {
    const q = r.route;
    for (let i = 0; i < q.x.length - 1; i++) {
      const dx = q.x[i + 1] - q.x[i], dy = q.y[i + 1] - q.y[i];
      if (dx * dx + dy * dy > 160000) continue; // Lücken überspringen
      const v = (q.v[i] + q.v[i + 1]) / 2, p = v > 0 ? 166.67 / v : 99;
      bins[clamp(Math.floor(((8 - p) / 3) * 8), 0, 7)].push('M' + q.x[i] + ' ' + q.y[i] + 'L' + q.x[i + 1] + ' ' + q.y[i + 1]);
    }
  });
  const tempo = bins.map((a, b) => ({ d: a.join(''), stroke: rgb(hex('#7a5cff'), hex('#c8ff3d'), b / 7) }));

  const HINTS = {
    routes: 'Tippe eine Linie an, um den Lauf zu sehen.',
    heat: 'Je heller ein 100-Meter-Feld, desto in mehr Läufen war ich dort.',
    tempo: 'Hell = schnell, violett = langsam. Die Stücke stammen aus der Geschwindigkeit der Uhr.'
  };

  let mode = $state('routes');
  let awayView = $state(false);
  let sel = $state(null);
  let msg = $state(HINTS.routes);
  let playing = $state(false);
  let playPos = $state(-1); // bis zu welcher Linie die Wiedergabe schon ist
  let flash = $state(-1);
  const timers = [];
  let raf;

  function setMode(m) {
    mode = m;
    if (!sel) msg = HINTS[m];
  }
  function pick(m) { sel = null; setMode(m); }

  function fly(to) {
    const from = vb.slice(), t0 = performance.now();
    cancelAnimationFrame(raf);
    const step = (t) => {
      const k = Math.min(1, (t - t0) / 900), e = easeOut(k);
      vb = from.map((v, i) => v + (to[i] - v) * e);
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  }
  function toggleAway() {
    awayView = !awayView;
    sel = null;
    setMode(mode);
    fly(awayView ? VA : VH);
  }

  function toSvg(e) {
    const pt = svg.createSVGPoint();
    pt.x = e.clientX; pt.y = e.clientY;
    return pt.matrixTransform(svg.getScreenCTM().inverse());
  }
  function tap(e) {
    if (mode !== 'routes') return;
    const p = toSvg(e), lim = vb[2] * 0.045;
    let best = null, bd = lim * lim;
    withRoute.forEach((r) => {
      if (r.away !== awayView) return;
      const Q = r.route;
      for (let i = 0; i < Q.x.length; i++) {
        const d = (Q.x[i] - p.x) ** 2 + (Q.y[i] - p.y) ** 2;
        if (d < bd) { bd = d; best = r; }
      }
    });
    sel = best;
    if (!best) setMode('routes');
  }

  function play() {
    if (playing) return;
    playing = true; sel = null; setMode('routes');
    if (awayView) { awayView = false; fly(VH); }
    playPos = -1; flash = -1;
    let cum = 0;
    withRoute.forEach((r, i) => {
      timers.push(setTimeout(() => {
        playPos = i;
        if (!r.away) {
          cum += r.km; flash = i;
          msg = 'Spur ' + (i + 1) + ' von ' + withRoute.length + ' · ' + fd(r) + ' · ' + de(r.km) + ' km · zusammen ' + de(cum, 0) + ' km';
          timers.push(setTimeout(() => { if (flash === i) flash = -1; }, 450));
        }
        if (i === withRoute.length - 1) {
          timers.push(setTimeout(() => { playing = false; msg = 'Jede Linie ist ein Lauf. Wo es hell wird, bin ich oft.'; }, 900));
        }
      }, 300 + i * 170));
    });
  }
  onDestroy(() => { timers.forEach(clearTimeout); cancelAnimationFrame(raf); });

  const op = (r, i) => (playing ? (i > playPos ? 0 : i === flash ? 0.95 : 0.42) : sel ? (r === sel ? 0.95 : 0.1) : 0.42);
  const wd = (r, i) => (playing ? (i === flash ? 5 : 2.4) : r === sel ? 4 : 2.4);

  const farMax = Math.max(...home.map((r) => r.far));
  const awayLo = away.length ? Math.round(Math.min(...away.map((r) => r.far))) : 0;
  const awayHi = away.length ? Math.round(Math.max(...away.map((r) => r.far))) : 0;
  const core = J.cells.filter((c) => c[2] >= 10).length;
</script>

<section class="td">
  <div class="k rv" use:rv>Kapitel 3 · Die Karte</div>
  <h2 class="rv" use:rv>Mein Revier</h2>
  <p class="rv mut" use:rv>{home.length} Spuren aus den GPS-Dateien, übereinandergelegt und ganz ohne Kartenhintergrund. Es gibt nur meine Linien. Wo viele liegen, leuchtet es.</p>
  <div class="chips rv" use:rv>
    <button class="chip" class:on={mode === 'routes'} onclick={() => pick('routes')}>Routen</button>
    <button class="chip" class:on={mode === 'heat'} onclick={() => pick('heat')}>Häufigkeit</button>
    <button class="chip" class:on={mode === 'tempo'} onclick={() => pick('tempo')}>Tempo</button>
    <button class="chip" onclick={play}>▶ Jahr abspielen</button>
    {#if away.length}
      <button class="chip" class:on={awayView} onclick={toggleAway}>{awayView ? '← Zurück' : 'Auswärts (' + away.length + ')'}</button>
    {/if}
  </div>
  <div class="rv" use:rv>
    <svg bind:this={svg} class="map" viewBox={vb.join(' ')} preserveAspectRatio="xMidYMid meet" role="img" aria-label="Alle Laufrouten übereinander" onpointerdown={tap}>
      {#if mode === 'heat'}
        <g>{#each heat as c}<rect x={c.x} y={c.y} width={c.s} height={c.s} rx="14" fill={c.fill} />{/each}</g>
      {/if}
      {#if mode === 'routes'}
        <g>
          {#each withRoute as r, i}
            <path class="line" d={pathD(r.route)} fill="none" stroke="var(--acc)" stroke-width={wd(r, i)} stroke-opacity={op(r, i)} stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" />
          {/each}
        </g>
      {/if}
      {#if mode === 'tempo'}
        <g>{#each tempo as t}<path d={t.d} fill="none" stroke={t.stroke} stroke-width="2.4" stroke-opacity=".55" stroke-linecap="round" vector-effect="non-scaling-stroke" />{/each}</g>
      {/if}
    </svg>
  </div>
  <div class="card">
    {#if sel}
      <RouteMini r={sel} size={90} />
      <b>{sel.n}</b><br>
      <span class="mut">{fd(sel)} · {hm(sel.hh)} Uhr</span><br>
      {de(sel.km)} km · {fp(pace(sel))} min/km{sel.new != null ? ' · ' + sel.new + ' % davon Neuland' : ''}
    {:else}
      {msg}
    {/if}
  </div>
  <div class="kv rv" use:rv>
    <div><strong>{de((J.cells.length * J.cell * J.cell) / 1e6)} km²</strong><small>Revier (100-m-Felder)</small></div>
    <div><strong>{de(farMax)} km</strong><small>weitester Punkt vom Startgebiet</small></div>
    <div><strong>{core}</strong><small>Felder in mindestens 10 Läufen</small></div>
    <div><strong>{Math.round(known)} %</strong><small>der Strecke schon einmal gelaufen</small></div>
  </div>
  <p class="note rv" use:rv>
    Privatsphäre: Die ersten und letzten 500 Meter jedes Laufs sind abgeschnitten, es gibt keine Koordinaten und keinen Kartenhintergrund. GPS-Sprünge in den Rohdaten habe ich herausgefiltert.{away.length ? ' ' + away.length + ' Läufe fanden ' + (awayLo === awayHi ? 'rund ' + awayLo : awayLo + ' bis ' + awayHi) + ' km vom Startgebiet entfernt statt, sie sind unter „Auswärts“ zu sehen.' : ''}
  </p>
</section>
