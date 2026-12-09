<script>
  import { getContext } from 'svelte';
  import { rv } from '../lib/actions.js';
  import Screen from '../lib/Screen.svelte';
  import Count from '../lib/Count.svelte';
  import Bars from '../lib/Bars.svelte';
  import { de, dlong, fp, mmss, pace } from '../lib/util.js';

  const { R, M, fastest5, first, H } = getContext('D');
  const jun = M[5], oct = M[9], nov = M[10];
  const novRuns = R.filter((r) => r.mo === 10);
  // Lücke vor dem einzigen Novemberlauf
  const idx = R.indexOf(novRuns[0]);
  const gap = Math.round(R[idx].day - R[idx - 1].day);
  const gapFrom = R[idx - 1];
  const healthNovRuns = H.workouts.filter((w) => w.t === 'Laufen' && w.d.startsWith('2026-11')).length;
  // In welchen Health-Messgrößen ist der Oktober der Spitzenmonat?
  const metrics = [
    ['Trainingsminuten', 'train'], ['aktiver Energie', 'kcal'], ['Stehzeit', 'stand'], ['Tageslichtzeit', 'daylight']
  ].filter(([, k]) => M.every((m) => m[k] <= oct[k])).map(([l]) => l);
  const more = oct.steps - jun.steps;
  const sec = Math.round((first.mv - fastest5.mv) * 60);
  const mm = Math.floor(sec / 60), ss = sec % 60;
</script>

<Screen n={14} theme="cool" act="Akt VII · Die leisen Kilometer · Oktober und November" asof="2026-11-30">
  <h2 class="hd rv" use:rv>Fortschritt ist<br>keine Gerade.</h2>
  <div class="rv" use:rv><Bars values={M.map((m) => m.km)} from={5} to={10} hi={[9, 10]} unit="km" dec={1} label="Laufkilometer Juni bis November" h={150} /></div>
  <p class="rv" use:rv>Nach dem laufintensiven Sommer änderten sich die Zahlen: <b>{oct.n} Läufe im Oktober</b>, im November nur noch <b>{nov.n} aufgezeichneter Strava-Lauf</b>. Zwischen dem {dlong(gapFrom.date, false)} und dem {dlong(novRuns[0].date, false)} liegen {gap} Tage.</p>

  <hr class="hr">
  <h3 class="hd m rv" use:rv>Weniger Laufen heißt<br>nicht weniger Bewegen.</h3>
  <div class="kv rv" use:rv>
    <div><strong><Count to={oct.steps} /></strong><small>Schritte im Oktober</small></div>
    <div><strong>{de(oct.walk)} km</strong><small>zu Fuß</small></div>
    <div><strong>{de(oct.bike)} km</strong><small>Radfahren</small></div>
    <div><strong><Count to={oct.train} /></strong><small>Trainingsminuten</small></div>
  </div>
  <p class="rv" use:rv>Der Oktober hat {more > 0 ? 'rund ' + de(Math.round(more / 1000) * 1000, 0) + ' Schritte mehr' : 'etwas weniger Schritte'} als der laufstärkste Monat Juni.{metrics.length ? ' Außerdem ist er mein Spitzenmonat bei ' + metrics.join(', ').replace(/, ([^,]*)$/, ' und $1') + '.' : ''}</p>

  <hr class="hr">
  <h3 class="hd m rv" use:rv>Tempo<br>freigeschaltet.</h3>
  <div class="vs rv" use:rv>
    <div class="card"><span class="mono mut">{dlong(first.date, false).toUpperCase()}</span><p class="num">{mmss(first.mv)}</p><p class="mut" style="margin:0">{de(first.km, 2)} km</p></div>
    <div class="card now"><span class="mono">{dlong(fastest5.date, false).toUpperCase()}</span><p class="num">{mmss(fastest5.mv)}</p><p style="margin:0">{de(fastest5.km, 2)} km · {fp(pace(fastest5))} min/km</p></div>
  </div>
  <p class="rv" use:rv>Meine schnellste Fünf-Kilometer-Einheit: <b>{mm} Minuten und {ss} Sekunden schneller</b> als der erste Lauf des Jahres. Genug Zeit, um am Ziel noch ein Lied zu hören.</p>

  <hr class="hr">
  <h3 class="hd m rv" use:rv>Der stillste Monat.</h3>
  <div class="kv rv" use:rv>
    <div><strong>{nov.n}</strong><small>Strava-Lauf</small></div>
    <div><strong>{de(nov.km, 2)} km</strong><small>Laufdistanz</small></div>
    <div><strong>{de(nov.steps, 0)}</strong><small>Schritte</small></div>
    <div><strong>{de(nov.walk)} km</strong><small>zu Fuß</small></div>
  </div>
  <p class="note rv" use:rv>Apple Health führt für den November {healthNovRuns} Laufeinträge, Strava nur {nov.n}. Die beiden Quellen bilden also nicht exakt denselben Umfang ab. Nicht jeder Monat brauchte einen neuen Rekord.</p>
</Screen>

<style>
  .vs{display:grid;grid-template-columns:1fr 1fr;gap:14px}
  .vs .card{margin:0}
  .now{background:var(--fg);color:var(--bg)}.now .mono{color:var(--acc)}
  .num{font:800 clamp(2.6rem,11vw,4.6rem)/1 var(--head);margin:.15em 0}
</style>
