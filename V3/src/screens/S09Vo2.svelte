<script>
  import { getContext } from 'svelte';
  import { rv, seen } from '../lib/actions.js';
  import { hov } from '../lib/tip.svelte.js';
  import Screen from '../lib/Screen.svelte';
  import { de, dayNum, dlong, MON } from '../lib/util.js';

  const { vo2, vMax } = getContext('D');
  const first = vo2[0], last = vo2[vo2.length - 1];
  const gain = Math.round((vMax.v / first.v - 1) * 100);
  const d0 = dayNum('2026-01-01'), d1 = dayNum('2026-12-08');
  const X = (iso) => 30 + ((dayNum(iso) - d0) / (d1 - d0)) * 630;
  const lo = 32, hi = 44;
  const Y = (v) => 190 - ((v - lo) / (hi - lo)) * 170;
  const line = 'M' + vo2.map((p) => X(p.d) + ' ' + Y(p.v)).join('L');
  let on = $state(false);
</script>

<Screen n={9} theme="cream" act="Akt IV · Fahrt aufnehmen · Der Motor" asof="2026-06-30">
  <h2 class="hd rv" use:rv>Mehr als nur<br>Kilometer.</h2>
  <p class="sub rv" use:rv>Meine Uhr schätzt die maximale Sauerstoffaufnahme (VO₂max). Erster Wert am {dlong(first.d, false)}: <b>{de(first.v)}</b>. Höchster Wert am {dlong(vMax.d, false)}: <b>{de(vMax.v)}</b>, das sind rund <b>{gain} % mehr</b>.</p>
  <div use:seen={() => (on = true)} class="rv" use:rv>
    <svg viewBox="0 0 680 230" role="img" aria-label="VO2max-Schätzwerte im Jahresverlauf, {vo2.length} Messtage">
      {#each [34, 38, 42] as v}<line x1="30" x2="660" y1={Y(v)} y2={Y(v)} stroke="var(--line)" /><text x="24" y={Y(v) + 5} text-anchor="end">{v}</text>{/each}
      <path class="vl" class:go={on} pathLength="1" d={line} fill="none" stroke="var(--acc)" stroke-width="3.5" stroke-linejoin="round" />
      {#each vo2 as p}<circle cx={X(p.d)} cy={Y(p.v)} r="3.8" fill={p.d === vMax.d ? 'var(--fg)' : 'var(--acc)'} use:hov={() => dlong(p.d, false) + ' · ' + de(p.v)} />{/each}
      <circle cx={X(vMax.d)} cy={Y(vMax.v)} r="9" fill="none" stroke="var(--fg)" stroke-width="2.5" />
      {#each [0, 2, 4, 6, 8, 10] as m}<text x={X('2026-' + String(m + 1).padStart(2, '0') + '-01')} y="224">{MON[m]}</text>{/each}
    </svg>
  </div>
  <p class="rv" use:rv>Der letzte Wert vom {dlong(last.d, false)} liegt bei {de(last.v)}. Im Diagramm sind genau die {vo2.length} Tage mit einem Wert eingezeichnet, fehlende Tage bleiben leer.</p>
  <p class="note rv" use:rv>Die Werte der Apple Watch sind Schätzungen, kein medizinischer Leistungstest.</p>
</Screen>

<style>
  .vl{stroke-dasharray:1;stroke-dashoffset:1;transition:stroke-dashoffset 2.6s ease}
  .vl.go{stroke-dashoffset:0}
  @media (prefers-reduced-motion:reduce){.vl{stroke-dashoffset:0;transition:none}}
</style>
