<script>
  import { getContext } from 'svelte';
  import { rv } from '../lib/actions.js';
  import Screen from '../lib/Screen.svelte';
  import Count from '../lib/Count.svelte';
  import Bars from '../lib/Bars.svelte';
  import Trip from '../lib/Trip.svelte';
  import { de, hrmin, dlong } from '../lib/util.js';

  const { R, M, air } = getContext('D');
  const mar = M[2], jan = M[0];
  const back = R.find((r) => r.date >= '2026-03-01');
  const pct = Math.round((mar.km / jan.km - 1) * 100);
  const marRuns = R.filter((r) => r.mo === 2);
  const maxKm = Math.max(...marRuns.map((r) => r.km));
</script>

<Screen n={4} theme="orange" act="Kapitel 3 · Die Rückkehr des Helden · März" asof="2026-03-31">
  <h2 class="hd rv" use:rv>Und dann bin<br>ich wieder<br>gelaufen.</h2>
  <p class="sub rv" use:rv>Am {dlong(back.date, false)} kam ich mit {de(back.km)} Kilometern zurück. Danach begann der erste wirklich laufintensive Monat: <b>+{pct} %</b> Laufkilometer gegenüber dem Januar.</p>
  <div class="dots rv" use:rv aria-label="Zwölf Läufe im März, Größe nach Distanz">
    {#each marRuns as r, i}
      <i style="--s:{0.45 + (r.km / maxKm) * 0.55};--d:{i * 120}ms" title="{r.da}. März · {de(r.km)} km"></i>
    {/each}
  </div>
  <Bars values={M.map((m) => m.km)} from={0} to={3} hi={[2]} unit="km" dec={0} label="Laufkilometer Januar bis April" h={130} />
  <div class="kv rv" use:rv>
    <div><strong>{mar.n} / {de(mar.km)} km</strong><small>{mar.n === 1 ? "Lauf" : "Läufe"} / Laufdistanz</small></div>
    <div><strong>{hrmin(mar.mv)}</strong><small>Laufzeit</small></div>
    <div><strong>{de(mar.longest)} km</strong><small>längster Lauf</small></div>
    <div><strong>{de(mar.asc, 0)} m</strong><small>Höhenmeter</small></div>
    <div><strong><Count to={mar.steps} /></strong><small>Schritte</small></div>
    <div><strong>{de(mar.walk)} km</strong><small>zu Fuß insgesamt</small></div>
  </div>
  <Trip km={mar.walk} to="Zürich" ref={air.Zürich} />
</Screen>

<style>
  .dots{display:flex;gap:10px;flex-wrap:wrap;margin:1.2rem 0}
  .dots i{width:calc(var(--s)*46px);height:calc(var(--s)*46px);border-radius:50%;background:var(--fg);display:block;align-self:center}
  :global(.js .dots i){opacity:0;transform:scale(.2);transition:opacity .4s var(--d),transform .5s var(--d) cubic-bezier(.2,.9,.3,1.4)}
  :global(.js .dots.on i){opacity:1;transform:none}
</style>
