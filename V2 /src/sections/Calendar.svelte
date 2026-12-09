<script>
  import { getContext, onMount } from 'svelte';
  import { rv } from '../lib/actions.js';
  import { hov } from '../lib/tip.svelte.js';
  import RunCard from '../lib/RunCard.svelte';
  import { MONF, de, fd } from '../lib/util.js';

  const { R, first, last, peak, mxkm, nIn } = getContext('D');
  // Raster beginnt am Montag der ersten Laufwoche; Spalte = Woche, Zeile = Wochentag
  const day0 = first.day - first.wd;
  const weeks = Math.floor((last.day - day0) / 7) + 1;
  const stepX = 702 / weeks;

  const grid = [];
  for (let w = 0; w < weeks; w++) for (let d = 0; d < 7; d++) if (day0 + w * 7 + d <= last.day) grid.push([w * stepX + stepX / 2, d * 20 + 10]);

  const dots = R.map((r) => {
    const dd = r.day - day0;
    return { r, cx: Math.floor(dd / 7) * stepX + stepX / 2, cy: (dd % 7) * 20 + 10, rad: 2.6 + Math.sqrt(r.km / mxkm) * 5.2 };
  });

  let sel = $state(peak);
  let ready = $state(false);
  onMount(() => { ready = true; });

  const perMonth = R.reduce((a, r) => ((a[r.mo] = (a[r.mo] || 0) + r.km), a), {});
  const nLate = R.filter((r) => r.indoor && r.mo >= 5).length;
  const bm = Object.entries(perMonth).sort((a, b) => b[1] - a[1])[0];
</script>

<section class="t1">
  <div class="k rv" use:rv>Kapitel 1 · Das Jahr als Kalender</div>
  <h2 class="rv" use:rv>Jeder Punkt ein Lauf</h2>
  <p class="rv mut" use:rv>Spalte = Woche, Zeile = Wochentag (oben Montag). Größe = Distanz, Ring = Laufband ohne GPS. Tippe einen Punkt an.</p>
  <div class="rv" use:rv>
    <svg viewBox="0 0 720 150" role="img" aria-label="Kalender aller Läufe">
      <g>{#each grid as [x, y]}<circle cx={x} cy={y} r="2.2" fill="var(--line)" />{/each}</g>
      {#each dots as d, i}
        <circle
          class="cell"
          cx={d.cx} cy={d.cy} r={ready ? d.rad : 0}
          style="transition-delay:{300 + i * 25}ms"
          fill={d.r.indoor ? 'none' : 'var(--acc)'}
          stroke={d.r.indoor ? 'var(--fg)' : 'none'}
          stroke-width="2.5"
          use:hov={() => fd(d.r) + ' · ' + de(d.r.km) + ' km'}
          role="button" tabindex="0" aria-label="{fd(d.r)}, {de(d.r.km)} km"
          onclick={() => (sel = d.r)}
          onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); sel = d.r; } }}
        />
      {/each}
    </svg>
  </div>
  <div class="card"><RunCard r={sel} /></div>
  <p class="rv" use:rv style="margin-top:20px">
    Der längste Lauf ({de(peak.km)} km am {fd(peak)}) ist vorausgewählt. Stärkster Monat: <b>{MONF[bm[0]]}</b> mit {de(bm[1], 0)} km.
    <b>{nIn} von {R.length}</b> Läufen haben keine GPS-Spur, das waren Laufbandeinheiten, {nLate} davon ab Juni.
  </p>
</section>
