<script>
  import { getContext } from 'svelte';
  import { rv, seen } from '../lib/actions.js';
  
  import Screen from '../lib/Screen.svelte';
  
  import { de, dlong, MARATHON } from '../lib/util.js';

  const { R, M, milestones, peak, records } = getContext('D');
  // Rekordläufe ab 10 km: jede neue längste Distanz wird freigeschaltet
  const unlocks = records.filter((r) => r.km >= 10);
  const aug = M[7];
  const k500 = milestones[4].run;
  let lit = $state(0);
  function fill() {
    const t0 = performance.now();
    const f = (t) => { lit = Math.min(500, Math.round(((t - t0) / 2600) * 500)); if (lit < 500) requestAnimationFrame(f); };
    requestAnimationFrame(f);
  }
</script>

<Screen n={11} theme="yellow" act="Kapitel 5 · Neue Kräfte · August" asof="2026-08-31">
  <h2 class="hd rv" use:rv>Jede neue<br>Distanz wird<br>freigeschaltet.</h2>
  <ol class="unl">
    {#each unlocks.filter((r) => r.nr !== peak.nr) as r, i}
      <li class="rv" use:rv style="transition-delay:{i * 90}ms"><span class="mono">{dlong(r.date, false)}</span><b>{de(r.km, 2)} km</b><i>✓</i></li>
    {/each}
    <li class="rv lock" use:rv style="transition-delay:{unlocks.length * 90}ms"><span class="mono">Nächster Meilenstein …</span><b>21,1 km?</b><i>🔒</i></li>
  </ol>
  <p class="note rv" use:rv>Gezeigt ist jeder Lauf, der meine bisherige Bestdistanz übertroffen hat, ab 10 Kilometern.</p>

  <hr class="hr">
  <h3 class="hd m rv" use:rv>Fünfhundert Kilometer<br>Dranbleiben.</h3>
  <p class="rv" use:rv>Am {dlong(k500.date, false)} habe ich die 500 Laufkilometer überschritten, knapp {de(500 / MARATHON, 0)} Marathons. Jeder Punkt ist ein Kilometer.</p>
  <div use:seen={fill} class="rv" use:rv>
    <svg viewBox="0 0 500 200" role="img" aria-label="500 Punkte für 500 Kilometer">
      {#each Array(500) as _, i}<circle cx={10 + (i % 50) * 9.8} cy={12 + Math.floor(i / 50) * 18.4} r="3.6" fill={i < lit ? 'var(--acc)' : 'var(--line)'} />{/each}
    </svg>
    <p class="big" style="font-size:clamp(3rem,14vw,7rem);color:var(--fg)">{lit}<small>km</small></p>
  </div>
  <div class="kv rv" use:rv>
    <div><strong>{aug.n}</strong><small>Läufe im August</small></div>
    <div><strong>{de(aug.km, 2)} km</strong><small>Laufdistanz</small></div>
    <div><strong>{de(aug.longest, 2)} km</strong><small>längster Lauf</small></div>
    <div><strong>{de(aug.steps, 0)}</strong><small>Schritte</small></div>
  </div>
</Screen>

<style>
  .unl{list-style:none;padding:0;margin:1rem 0;display:grid;gap:8px;max-width:560px}
  .unl li{display:grid;grid-template-columns:1fr auto auto;gap:14px;align-items:center;background:var(--card);border-radius:4px;border:3px solid #14110f;box-shadow:3px 3px 0 #14110f;padding:12px 16px}
  .unl b{font:400 1.8rem/1 var(--head)}
  .unl i{font-style:normal;color:var(--acc);font-weight:800}
  .unl .lock{opacity:.6;border:2px dashed var(--fg);background:transparent}
</style>
