<script>
  import { getContext } from 'svelte';
  import { rv, seen } from '../lib/actions.js';
  import Screen from '../lib/Screen.svelte';
  import { de } from '../lib/util.js';
  import Tapper from '../lib/Tapper.svelte';

  const { days, mech, hTot, sportList, vMax } = getContext('D');
  const avg = (k) => { const v = days.map((d) => d[k]).filter((x) => x != null); return v.reduce((a, b) => a + b, 0) / v.length; };
  const NAME = { 'Funktionelles Krafttraining': 'Krafttraining' };
  const maxN = Math.max(...sportList.map((s) => s.n));
  const kwh = hTot.kcal * 0.001163;
  const ledYears = kwh / 0.01 / 24 / 365;
  let tab = $state('mech');
  let on = $state(false);
  const TABS = [['mech', 'Laufmechanik'], ['heart', 'Herz und Motor'], ['sport', 'Workouts'], ['duel', 'Schritt-Duell']];
  const hrs = avg('hr'), rhr = avg('rhr'), whr = avg('whr'), hrv = avg('hrv');
</script>

<Screen n={19} theme="cool" act="Geheimlabor · Apple Health" asof="2026-12-08">
  <h2 class="hd rv" use:rv>Der Körper hinter<br>den Kilometern.</h2>
  <p class="sub rv" use:rv>Die zweite Erzählebene: was meine Uhr zwischen und während der Läufe misst. Mittelwerte vorhandener Messungen, keine Wettkampfwerte und keine medizinische Bewertung.</p>
  <div class="chips rv" use:rv role="tablist">
    {#each TABS as [k, l]}<button class="chip" role="tab" aria-selected={tab === k} class:on={tab === k} onclick={() => (tab = k)}>{l}</button>{/each}
  </div>

  {#if tab === 'mech'}
    <div class="kv">
      <div><strong>{de(mech['Schrittlänge Laufen'].mean, 2)} m</strong><small>Ø Laufschrittlänge, ungefähr ein Meter pro Schritt</small></div>
      <div><strong>{de(mech['Bodenkontaktzeit'].mean, 0)} ms</strong><small>Ø Bodenkontaktzeit, rund ein Drittel Sekunde am Boden</small></div>
      <div><strong>{de(mech['Vertikale Bewegung'].mean, 2)} cm</strong><small>Ø vertikale Bewegung, etwa eine Kaffeetasse hoch</small></div>
      <div><strong>{de(mech['Laufleistung'].mean, 0)} W</strong><small>Ø Laufleistung</small></div>
      <div><strong>{de(mech['Laufgeschwindigkeit'].mean, 2)} km/h</strong><small>Ø gemessene Laufgeschwindigkeit</small></div>
    </div>
    <div class="stride" aria-hidden="true"><i></i><i></i><i></i></div>
    <p class="note">Arithmetische Mittel der Einzelmessungen, nicht nach Zeit oder Distanz gewichtet.</p>
  {:else if tab === 'heart'}
    <div class="heart" aria-hidden="true">♥</div>
    <div class="kv">
      <div><strong>{de(rhr, 1)}</strong><small>Ø Ruhepuls (bpm)</small></div>
      <div><strong>{de(whr, 1)}</strong><small>Ø Gehpuls (bpm)</small></div>
      <div><strong>{de(hrs, 1)}</strong><small>Ø Tagespuls (bpm)</small></div>
      <div><strong>{de(hrv, 1)}</strong><small>Ø HRV (ms)</small></div>
      <div><strong>{de(mech['Trainingspuls Läufe'].mean, 1)}</strong><small>Ø Puls in Läufen mit Pulsdaten (bpm)</small></div>
      <div><strong>{de(mech['Herzfrequenzerholung 1 Min'].mean, 0)}</strong><small>Ø Pulserholung nach einer Minute (bpm)</small></div>
      <div><strong>{de(vMax.v)}</strong><small>höchster VO₂max-Schätzwert</small></div>
    </div>
    <p class="note">Nicht an jedem Tag liegen Messwerte vor, deshalb sind das Mittelwerte über die vorhandenen Tage.</p>
  {:else if tab === 'duel'}
    <Tapper speedKmh={mech['Laufgeschwindigkeit'].mean} stride={mech['Schrittlänge Laufen'].mean} />
  {:else}
    <p class="rv" use:rv><b>{sportList.reduce((s, x) => s + x.n, 0)} Workouts</b> aus {sportList.length} Sportarten. Laufen war die Hauptrolle, aber die Nebendarsteller waren auch gut.</p>
    <div use:seen={() => (on = true)}>
      <ul class="sp">
        {#each sportList as s, i}
          <li><span>{NAME[s.t] || s.t}</span><div><i style="width:{on ? (s.n / maxN) * 100 : 0}%;transition-delay:{i * 80}ms"></i></div><b>{s.n}</b><small>{de(s.min / 60, 1)} h</small></li>
        {/each}
      </ul>
    </div>
    <p class="note">Die {sportList.find((s) => s.t === 'Laufen')?.n} Läufe in Apple Health nicht zu den 100 Strava-Läufen addieren: Viele Aktivitäten überschneiden sich.</p>
    <div class="card"><b>Aktive Energie: {de(hTot.kcal, 0)} kcal</b> sind umgerechnet rund {de(kwh, 0)} kWh. Damit könnte man eine 10-Watt-LED-Lampe etwa {de(ledYears, 1)} Jahre lang betreiben. Nur eine Rechenspielerei, keine Aussage über nutzbare Energie oder Ernährungsbedarf.</div>
  {/if}
</Screen>

<style>
  .stride{display:flex;gap:14px;margin:18px 0;height:46px;align-items:flex-end}
  .stride i{width:30px;height:30px;border-radius:50%;background:var(--acc);animation:bounce .62s ease-in-out infinite alternate}
  .stride i:nth-child(2){animation-delay:.15s}.stride i:nth-child(3){animation-delay:.3s}
  @keyframes bounce{to{transform:translateY(-16px)}}
  .heart{font-size:3.6rem;color:var(--acc);animation:beat 1s ease-in-out infinite;display:inline-block;margin-top:6px}
  @keyframes beat{0%,100%{transform:scale(1)}15%{transform:scale(1.25)}30%{transform:scale(1)}45%{transform:scale(1.15)}}
  .sp{list-style:none;padding:0;margin:12px 0;display:grid;gap:8px}
  .sp li{display:grid;grid-template-columns:minmax(96px,150px) 1fr 34px 48px;gap:10px;align-items:center}
  .sp div{height:14px;border-radius:99px;background:var(--line);overflow:hidden}
  .sp i{display:block;height:100%;background:var(--acc);border-radius:99px;transition:width 1.1s cubic-bezier(.2,.9,.3,1)}
  .sp b{text-align:right;font-family:var(--mono)}.sp small{color:var(--mut)}
  @media (prefers-reduced-motion:reduce){.stride i,.heart{animation:none}.sp i{transition:none}}
</style>
