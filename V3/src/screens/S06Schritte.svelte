<script>
  import { getContext } from 'svelte';
  import { rv, seen } from '../lib/actions.js';
  import { hov } from '../lib/tip.svelte.js';
  import Screen from '../lib/Screen.svelte';
  import Count from '../lib/Count.svelte';
  import { de, dlong } from '../lib/util.js';

  const { days, topDay, hTot, R } = getContext('D');
  const ran = R.some((r) => r.date === topDay.d);
  const maxS = topDay.s;
  const bw = 680 / days.length;
  let on = $state(false);
</script>

<Screen n={6} theme="orange" act="Akt III · Zurück im Rhythmus · April" asof="2026-04-11">
  <p class="mono rv" use:rv style="margin:0">Mein aktivster Tag · {dlong(topDay.d, false)}</p>
  <h2 class="hd rv" use:rv>Laufen war nicht<br>das Einzige.</h2>
  <p class="big rv" use:rv style="color:var(--fg)"><Count to={topDay.s} /><small>Schritte</small></p>
  <p class="sub rv" use:rv>{de(topDay.w, 2)} km zu Fuß{ran ? '' : ', und an diesem Tag steht kein Strava-Lauf im Export'}. Das sind <b>{de(topDay.s / hTot.avgSteps, 2)}-mal</b> so viele Schritte wie an einem durchschnittlichen Tag ({de(hTot.avgSteps, 0)}).</p>
  <div use:seen={() => (on = true)} class="rv" use:rv>
    <svg viewBox="0 0 680 150" role="img" aria-label="Schritte pro Tag, {days.length} Tage">
      <line x1="0" x2="680" y1="130" y2="130" stroke="var(--line)" />
      <line x1="0" x2="680" y1={130 - (hTot.avgSteps / maxS) * 120} y2={130 - (hTot.avgSteps / maxS) * 120} stroke="var(--fg)" stroke-dasharray="4 5" />
      {#each days as d, i}
        {@const h = on ? (d.s / maxS) * 120 : 0}
        <rect class="bar" x={i * bw} y={130 - h} width={Math.max(bw - 0.8, 0.6)} height={h} fill={d.d === topDay.d ? 'var(--fg)' : 'var(--acc)'}
          style="transition-delay:{i * 4}ms" use:hov={() => dlong(d.d, false) + ' · ' + de(d.s, 0) + ' Schritte'} />
      {/each}
      <text x="0" y="148">1. Jan</text><text x="680" y="148" text-anchor="end">8. Dez</text>
    </svg>
  </div>
  <p class="note rv" use:rv>Die gestrichelte Linie ist der Tagesdurchschnitt. Hier wird die Schrittstatistik zum ersten Mal selbst zur Hauptfigur.</p>
</Screen>
