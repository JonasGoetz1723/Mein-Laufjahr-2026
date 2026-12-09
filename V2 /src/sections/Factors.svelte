<script>
  import { getContext } from 'svelte';
  import { rv } from '../lib/actions.js';
  import { hov } from '../lib/tip.svelte.js';
  import { clamp, de, fd, fp, mean, pace } from '../lib/util.js';

  const { S, VARS } = getContext('D');
  let vi = $state(0);
  const v = $derived(VARS[vi]);

  const wlabel = (r) => {
    const a = Math.abs(r);
    return a < 0.2 ? 'kaum ein Zusammenhang' : a < 0.4 ? 'ein schwacher Zusammenhang' : a < 0.6 ? 'ein mittlerer Zusammenhang' : 'ein deutlicher Zusammenhang';
  };

  // Achsen und Regressionsgerade für den gewählten Faktor
  const g = $derived.by(() => {
    const xs = v.pts.map((p) => p.x), ys = v.pts.map((p) => p.y);
    let x0 = Math.min(...xs), x1 = Math.max(...xs);
    const xp = (x1 - x0 || 1) * 0.06;
    x0 -= xp; x1 += xp;
    const y0 = Math.floor(Math.min(...ys) * 2) / 2 - 0.25, y1 = Math.ceil(Math.max(...ys) * 2) / 2 + 0.25;
    const X = (x) => 64 + ((x - x0) / (x1 - x0)) * 640, Y = (y) => 270 - ((y - y0) / (y1 - y0)) * 254;
    const mx = mean(xs), my = mean(ys);
    let sxy = 0, sxx = 0;
    xs.forEach((x, i) => { sxy += (x - mx) * (ys[i] - my); sxx += (x - mx) ** 2; });
    const b = sxy / (sxx || 1), a = my - b * mx;
    const hl = [];
    for (let y = Math.ceil(y0 * 2) / 2; y <= y1; y += 0.5) hl.push(y);
    return {
      X, Y, hl,
      xt: [0, 1, 2, 3, 4].map((k) => x0 + ((x1 - x0) * (k + 0.5)) / 5),
      line: { x1: X(x0), y1: Y(clamp(a + b * x0, y0, y1)), x2: X(x1), y2: Y(clamp(a + b * x1, y0, y1)) }
    };
  });

  const bestV = [...VARS].sort((a, b) => Math.abs(b.cr) - Math.abs(a.cr))[0];
  const hotP = mean(S.filter((r) => r.t >= 25).map(pace));
  const coolP = mean(S.filter((r) => r.t < 15).map(pace));
</script>

<section class="t10">
  <div class="k rv" use:rv>Kapitel 12 · Einflüsse</div>
  <h2 class="rv" use:rv>Was bremst mich?</h2>
  <p class="rv" use:rv>Jeder Punkt ist ein Lauf draußen (ab 4 km, mit Wetterdaten). Wähle einen Faktor und sieh, ob mein Tempo mitgeht.</p>
  <div class="chips rv" use:rv>
    {#each VARS as x, i}<button class="chip" class:on={vi === i} onclick={() => (vi = i)}>{x.l}</button>{/each}
  </div>
  <div class="rv" use:rv>
    <svg viewBox="0 0 720 345" role="img" aria-label="Tempo gegen gewählten Faktor">
      {#each g.hl as y}
        <line x1="64" x2="704" y1={g.Y(y)} y2={g.Y(y)} stroke="var(--line)" />
        <text x="56" y={g.Y(y) + 6} text-anchor="end">{fp(y)}</text>
      {/each}
      {#each g.xt as x}<text x={g.X(x)} y="304" text-anchor="middle">{de(x, v.dg)}</text>{/each}
      <text x="704" y="338" text-anchor="end">{v.l} ({v.u})</text>
      {#key vi}
        {#each v.pts as p, i}
          <circle class="sc-dot" style="animation-delay:{i * 15}ms" cx={g.X(p.x)} cy={g.Y(p.y)} r={4 + p.r.km / 3} fill="var(--fg)" fill-opacity=".8"
            use:hov={() => fd(p.r) + ' · ' + de(p.x, v.dg) + ' ' + v.u + ' · ' + fp(p.y) + ' min/km'} />
        {/each}
      {/key}
      <line x1={g.line.x1} y1={g.line.y1} x2={g.line.x2} y2={g.line.y2} stroke="var(--acc)" stroke-width="4" stroke-linecap="round" stroke-dasharray="2 9" />
    </svg>
  </div>
  <div class="card">
    <div class="row">
      <span class="big" style="font-size:3rem">r = {de(v.cr, 2)}</span>
      <span style="flex:1;min-width:200px"><b>{v.l}</b> und Tempo: {wlabel(v.cr)} ({v.pts.length} Läufe){Math.abs(v.cr) >= 0.2 ? (v.cr > 0 ? ', je höher, desto langsamer.' : ', je höher, desto schneller.') : '.'}</span>
    </div>
  </div>
  <p>
    Unter 15 °C lief ich im Schnitt {fp(coolP)} min/km, ab 25 °C {fp(hotP)}. Am stärksten hängt mein Tempo an <b>{bestV.l}</b> (r = {de(bestV.cr, 2)}).
    {#if Math.abs(bestV.cr) < 0.4}Kein Faktor erklärt mein Tempo gut. Vermutlich bestimmt eher der Plan, wie schnell ich laufe.{:else}Das ist {wlabel(bestV.cr)}, aber auch dieser Faktor erklärt nur einen Teil meines Tempos.{/if} Und der Mond? {Math.abs(VARS[6].cr) < 0.2 ? 'Kein Einfluss' : 'Ein Zufall, aber ' + wlabel(VARS[6].cr)} (r = {de(VARS[6].cr, 2)}).
  </p>
</section>
