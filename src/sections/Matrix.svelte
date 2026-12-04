<script>
  import { getContext } from 'svelte';
  import { rv } from '../lib/actions.js';
  import { hov } from '../lib/tip.svelte.js';
  import { MON, clamp, de, fd, fp, mean, rgb, sum } from '../lib/util.js';

  const { R, vs, halves, okR, negN } = getContext('D');
  const maxK = Math.max(...R.map((r) => r.sp.length));
  const ML = 64, MT = 34, mrh = 14, mcw = (720 - ML - 6) / maxK;
  const SLOW = [30, 8, 0], FAST = [255, 247, 214], PS = 7.8, PF = 5.6;
  const pc = (p) => rgb(SLOW, FAST, clamp((PS - p) / (PS - PF), 0, 1));
  const H = MT + R.length * mrh + 8;

  let selI = $state(-1);
  const sel = $derived(selI >= 0 ? R[selI] : null);
  const selHalves = $derived(sel && vs(sel).length >= 4 ? halves(sel) : null);
  const dSec = $derived(selHalves ? Math.round((selHalves[1] - selHalves[0]) * 60) : 0);

  const allSp = R.flatMap((r) => vs(r).map((p) => ({ p, r })));
  const fast = allSp.reduce((a, b) => (b.p < a.p ? b : a));
  const longR = R.filter((r) => vs(r).length >= 8);
  const fade = mean(longR.map((r) => { const v = vs(r); return mean(v.slice(-3)) - mean(v.slice(0, 3)); })) * 60;
  const nOutR = R.filter((r) => r.nout).length;
  const nOutK = sum(R, (r) => r.nout);
  const nJ = R.filter((r) => r.jmp > 5).length;
</script>

<section class="t3">
  <div class="k rv" use:rv>Kapitel 7 · Kilometer für Kilometer</div>
  <h2 class="rv" use:rv>Jede Zeile ein Lauf</h2>
  <p class="rv" use:rv>Jede Zelle ist ein Kilometer. Hell = schnell, dunkel = langsam. Gestrichelt = hier ist das GPS gesprungen, der Wert ist verworfen. Tippe eine Zeile an.</p>
  <div class="rv" use:rv>
    <svg viewBox="0 0 720 {H}" role="img" aria-label="Tempo pro Kilometer für jeden Lauf">
      {#each [1, 5, 10, 15, 20] as k}
        {#if k <= maxK}<text x={ML + (k - 0.5) * mcw} y="22" text-anchor="middle">{k}</text>{/if}
      {/each}
      <text x={ML} y="22" text-anchor="end" dx="-8">km</text>
      {#each R as r, i}
        <g class="mx-row" style:opacity={selI < 0 || selI === i ? 1 : 0.3}>
          {#each r.sp as p, k}
            <rect
              x={ML + k * mcw + 1} y={MT + i * mrh + 1} width={mcw - 2} height={mrh - 2} rx="2"
              fill={p ? pc(p) : 'none'}
              stroke={p ? undefined : 'var(--fg)'} stroke-dasharray={p ? undefined : '3 2'}
              use:hov={() => r.n + ' · ' + fd(r) + ' · km ' + (k + 1) + ': ' + (p ? fp(p) + ' min/km' : 'GPS-Sprung, Wert verworfen')}
            />
          {/each}
          <rect x="0" y={MT + i * mrh} width="720" height={mrh} fill="transparent" style="cursor:pointer" role="button" tabindex="0" aria-label="{r.n}, {fd(r)}"
            onclick={() => (selI = i)} onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); selI = i; } }} />
          {#if i === 0 || R[i - 1].mo !== r.mo}
            <text x={ML - 10} y={MT + i * mrh + mrh - 1} text-anchor="end">{MON[r.mo]}</text>
          {/if}
        </g>
      {/each}
    </svg>
  </div>
  <svg viewBox="0 0 720 34" aria-hidden="true">
    {#each Array(12) as _, k}<rect x={64 + k * 24} y="4" width="22" height="14" rx="3" fill={pc(PS - ((PS - PF) * k) / 11)} />{/each}
    <text x="56" y="17" text-anchor="end">{fp(PS)}</text>
    <text x={64 + 12 * 24 + 8} y="17">{fp(PF)} min/km</text>
    <rect x="470" y="4" width="22" height="14" rx="3" fill="none" stroke="var(--fg)" stroke-dasharray="3 2" />
    <text x="498" y="17">GPS-Sprung</text>
  </svg>
  <div class="card">
    {#if !sel}
      <span class="mut">Noch keine Zeile gewählt.</span>
    {:else}
      <b>{sel.n}</b> · {fd(sel)} · {de(sel.km)} km{sel.indoor ? ' · Laufband' : ''}
      {#if selHalves}
        <br>Erste Hälfte {fp(selHalves[0])}, zweite Hälfte {fp(selHalves[1])} min/km: {Math.abs(dSec) <= 3 ? 'gleichmäßig.' : dSec < 0 ? Math.abs(dSec) + ' s/km schneller zum Schluss.' : dSec + ' s/km langsamer zum Schluss.'}
      {/if}
      {#if sel.nout}<br><span class="mut">{sel.nout} Kilometer mit GPS-Sprung verworfen.</span>{/if}
    {/if}
  </div>
  <p style="margin-top:18px">
    Schnellster plausibler Kilometer: <b>{fp(fast.p)} min/km</b> am {fd(fast.r)}. In <b>{negN} von {okR.length}</b> Läufen war die zweite Hälfte schneller als die erste.
    Auf langen Läufen (ab 8 gültigen Kilometern) werde ich zum Schluss im Schnitt {#if fade >= 0}<b>{Math.round(fade)} s/km langsamer</b>{:else}<b>{Math.round(-fade)} s/km schneller</b>{/if}.
    Und die Daten lügen manchmal: In {nJ} Läufen sprang das GPS, bei {nOutK} Kilometern in {nOutR} Läufen war das Tempo unmöglich schnell (zum Beispiel 3:23 min/km mitten im lockeren Langen Lauf). Die habe ich nicht gezählt.
  </p>
</section>
