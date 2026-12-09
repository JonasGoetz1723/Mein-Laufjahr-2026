<script>
  import { getContext } from 'svelte';
  import { rv, seen } from '../lib/actions.js';
  import Screen from '../lib/Screen.svelte';
  import Count from '../lib/Count.svelte';
  import { de, dlong } from '../lib/util.js';

  const { M, hottest, coldest, milestones } = getContext('D');
  const jul = M[6];
  const best = M.reduce((a, b) => (b.steps > a.steps ? b : a));
  const k400 = milestones[3].run;
  let on = $state(false);
  // Thermometer von der kältesten bis zur wärmsten hinterlegten Lauftemperatur
  const tmin = Math.floor(coldest.t), tmax = Math.ceil(hottest.t);
  const pct = (t) => ((t - tmin) / (tmax - tmin)) * 100;
</script>

<Screen n={10} theme="warm" act="Kapitel 5 · Die Feuerprobe · Juli" asof="2026-07-31">
  <h2 class="hd rv" use:rv>Ein Sommer<br>voller Schritte.</h2>
  <div class="kv rv" use:rv>
    <div><strong><Count to={jul.steps} /></strong><small>Schritte im Juli{best.m === 6 ? ', mein schrittstärkster Monat' : ''}</small></div>
    <div><strong><Count to={jul.stepsPerDay} /></strong><small>Schritte pro Tag</small></div>
    <div><strong>{de(jul.walk)} km</strong><small>zu Fuß, rund {de(jul.laps, 0)} Stadionrunden</small></div>
    <div><strong>{de(jul.km)} km</strong><small>gelaufen in {jul.n} Läufen</small></div>
  </div>
  <p class="rv" use:rv>Am {dlong(k400.date, false)} kam die 400-Kilometer-Marke dazu.</p>

  <hr class="hr">
  <h3 class="hd m rv" use:rv>Manche mögen&rsquo;s heiß.</h3>
  <div class="split">
    <div>
      <p class="sub rv" use:rv>Am {dlong(hottest.date, false)} lief ich {de(hottest.km, 2)} Kilometer bei einer hinterlegten Wettertemperatur von <b>{de(hottest.t)} °C</b>, dem höchsten Wert des Jahres. Weil der Sommer offenbar noch nicht heiß genug war.</p>
      <p class="note rv" use:rv>Mut, kein Vorbild: Bei solcher Hitze sind früh am Tag und langsamer die bessere Wahl.</p>
    </div>
    <div use:seen={() => (on = true)} class="rv" use:rv>
      <svg viewBox="0 0 120 260" role="img" aria-label="Thermometer, höchste Lauftemperatur {de(hottest.t)} Grad" class="th">
        <rect x="45" y="10" width="30" height="190" rx="15" fill="var(--card)" stroke="var(--fg)" stroke-width="3" />
        <circle cx="60" cy="214" r="30" fill="var(--fg)" />
        <rect class="mer" x="52" y={on ? 200 - pct(hottest.t) * 1.74 : 200} width="16" height={on ? pct(hottest.t) * 1.74 + 12 : 12} rx="8" fill="var(--bg)" />
        <text x="100" y="40" class="val" style="fill:var(--fg)">{tmax}°</text>
        <text x="100" y="196" class="val" style="fill:var(--fg)">{tmin}°</text>
      </svg>
    </div>
  </div>
</Screen>

<style>
  .th{max-width:170px;margin:0 auto}
  .mer{transition:y 2.4s cubic-bezier(.2,.8,.2,1),height 2.4s cubic-bezier(.2,.8,.2,1)}
  @media (prefers-reduced-motion:reduce){.mer{transition:none}}
</style>
