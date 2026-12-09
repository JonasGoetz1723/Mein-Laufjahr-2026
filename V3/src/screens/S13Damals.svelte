<script>
  import { getContext } from 'svelte';
  import { rv } from '../lib/actions.js';
  
  import Screen from '../lib/Screen.svelte';
  import { de, dlong, fp, mmss, hmmss, normD, pace, fd } from '../lib/util.js';

  const { R, first, peak, M, milestones } = getContext('D');
  const sep = M[8];
  const k600 = milestones[5].run;
  const dp = Math.round((pace(first) - pace(peak)) * 60);
  const first75 = R.slice(0, peak.nr);
  let sel = $state(peak);
</script>

<Screen n={13} theme="cream" act="Akt VI · Der Halbmarathon · September" asof="2026-09-30">
  <h2 class="hd rv" use:rv>Schau, wie weit<br>ich gekommen bin.</h2>
  <div class="vs rv" use:rv>
    <div class="card"><span class="mono mut">DAMALS · {dlong(first.date, false).toUpperCase()}</span>
      <p class="num">{de(first.km, 2)} km</p><p class="num s">{fp(pace(first))} min/km</p><p class="num s">{mmss(first.mv)} min</p></div>
    <div class="card now"><span class="mono">HEUTE · {dlong(peak.date, false).toUpperCase()}</span>
      <p class="num">{de(peak.km, 2)} km</p><p class="num s">{fp(pace(peak))} min/km</p><p class="num s">{hmmss(peak.mv)} h</p></div>
  </div>
  <p class="sub rv" use:rv><b>{de(peak.km / first.km, 2)}-mal</b> so weit. Und rund <b>{dp} Sekunden pro Kilometer</b> schneller.</p>

  <hr class="hr">
  <h3 class="hd m rv" use:rv>Lauf Nr. {String(peak.nr).padStart(3, '0')}<br>war ein besonderer.</h3>
  <p class="rv" use:rv>Der Halbmarathon war zugleich mein {peak.nr}. Lauf des Jahres. Hier sind alle {peak.nr} Strecken, die bis dahin zusammengekommen sind. Ringe sind Laufbandläufe. Tippe eine an.</p>
  <div class="poster rv" use:rv>
    {#each first75 as r, i}
      <button class="pc" class:hot={r === peak} class:on={sel === r} style="--d:{i * 18}ms" aria-label="Lauf {r.nr}, {fd(r)}, {de(r.km)} km" onclick={() => (sel = r)}>
        <svg viewBox="0 0 100 100" aria-hidden="true">
          {#if r.route}<path d={normD(r)} fill="none" stroke={r === peak ? 'var(--acc)' : 'var(--fg)'} stroke-width={r === peak ? 4.5 : 3.4} stroke-linecap="round" stroke-linejoin="round" />
          {:else}<circle cx="50" cy="50" r="20" fill="none" stroke="var(--fg)" stroke-opacity=".55" stroke-width="4" />{/if}
        </svg>
      </button>
    {/each}
  </div>
  <p class="card" style="margin-top:12px"><b>Lauf {sel.nr}</b> · {dlong(sel.date, false)} · {de(sel.km, 2)} km · {fp(pace(sel))} min/km{sel.indoor ? ' · Laufband' : ''}</p>
  <div class="kv rv" use:rv>
    <div><strong>{de(sep.km, 2)} km</strong><small>Laufdistanz im September</small></div>
    <div><strong>{sep.n}</strong><small>Läufe</small></div>
    <div><strong>{de(sep.steps, 0)}</strong><small>Schritte</small></div>
    <div><strong>{de(sep.walk, 2)} km</strong><small>zu Fuß und gelaufen</small></div>
  </div>
  <p class="rv" use:rv>Die 600 Laufkilometer fielen am {dlong(k600.date, false)}. Aber selbst nach dem bisher größten Erfolg war die Reise noch nicht vorbei.</p>
</Screen>

<style>
  .vs{display:grid;grid-template-columns:1fr 1fr;gap:14px}
  .vs .card{margin:0}
  .now{background:var(--fg);color:var(--bg)}.now .mono{color:var(--acc)}
  .num{font:800 clamp(2rem,9vw,3.6rem)/1 var(--head);margin:.2em 0;max-width:none}
  .num.s{font-size:clamp(1.3rem,5.4vw,2rem);font-weight:700;opacity:.85}
  .poster{display:grid;grid-template-columns:repeat(auto-fill,minmax(52px,1fr));gap:6px;margin-top:8px}
  .pc{aspect-ratio:1;padding:6px;border-radius:12px;background:var(--card);color:var(--fg);border:2px solid transparent}
  .pc.hot{background:var(--fg);grid-column:span 2;grid-row:span 2}
  .pc.hot svg path{stroke:var(--acc)}
  .pc.on{border-color:var(--acc)}
  .pc svg{width:100%;height:100%}
  :global(.js .poster .pc){opacity:0;transform:scale(.5);transition:opacity .4s var(--d),transform .5s var(--d) cubic-bezier(.2,.9,.3,1.3)}
  :global(.js .poster.on .pc){opacity:1;transform:none}
</style>
