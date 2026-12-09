<script>
  import { getContext } from 'svelte';
  import { rv } from '../lib/actions.js';
  import Screen from '../lib/Screen.svelte';
  import Count from '../lib/Count.svelte';
  import { de, dayNum, dlong } from '../lib/util.js';
  import { hov } from '../lib/tip.svelte.js';

  const { R, M, workoutsIn } = getContext('D');
  const feb = M[1];
  // Der letzte Lauf vor und der erste Lauf nach dem Februar
  const before = [...R].reverse().find((r) => r.date < '2026-02-01');
  const after = R.find((r) => r.date >= '2026-02-01');
  const gap = Math.round(after.day - before.day);

  // Kalender: 12. Januar bis 8. März, Spalte = Woche, Zeile = Wochentag
  const d0 = dayNum('2026-01-05'), d1 = dayNum('2026-03-15');
  const weeks = Math.round((d1 - d0) / 7);
  const cells = [];
  for (let d = d0; d < d1; d++) {
    const w = Math.floor((d - d0) / 7), wd = (d - d0) % 7;
    const run = R.find((r) => r.day === d);
    cells.push({ w, wd, d, run, inFeb: d >= dayNum('2026-02-01') && d < dayNum('2026-03-01') });
  }
  const st = 640 / weeks;
  const NAME = { 'Funktionelles Krafttraining': 'Krafttraining', Radfahren: 'Radfahren', Laufen: 'Läufe', Pickleball: 'Pickleball', Gehen: 'Gehen' };
  const wk = Object.entries(workoutsIn(1)).sort((a, b) => b[1] - a[1]);
  const wkTxt = wk.map(([t, n]) => n + '× ' + (NAME[t] || t)).join(', ');
</script>

<Screen n={3} theme="grey" act="Kapitel 2 · Die Weigerung · Februar" asof="2026-02-28">
  <h2 class="hd rv" use:rv>Dann wurde<br>es still.</h2>
  <p class="sub rv" use:rv>Nicht jeder Monat war ein Laufmonat. Zwischen dem {dlong(before.date, false)} und dem {dlong(after.date, false)} liegen <b>{gap} Tage</b>. Im gesamten Februar steht kein einziger Lauf in meinem Strava-Export.</p>
  <div class="rv" use:rv>
    <svg viewBox="0 0 680 190" role="img" aria-label="Kalender von Mitte Januar bis Mitte März, Läufe hervorgehoben">
      {#each cells as c}
        <circle cx={20 + c.w * st + st / 2} cy={20 + c.wd * 22} r={c.run ? 8 : 3.2}
          fill={c.run ? 'var(--acc)' : 'var(--fg)'} fill-opacity={c.run ? 1 : c.inFeb ? 0.55 : 0.3}
          use:hov={() => (c.run ? dlong(new Date(c.d * 864e5).toISOString().slice(0, 10)) + ' · ' + de(c.run.km) + ' km' : 'kein Lauf')} />
      {/each}
      <text x="20" y="186">12. Jan</text><text x="680" y="186" text-anchor="end">8. Mär</text>
    </svg>
  </div>
  <p class="note rv" use:rv>Die Daten verraten nicht, warum diese Pause entstanden ist. Ich erfinde keinen Grund.</p>

  <hr class="hr">
  <h3 class="hd m rv" use:rv>Kein Lauf.<br>Trotzdem in Bewegung.</h3>
  <div class="kv rv" use:rv>
    <div><strong><Count to={feb.steps} /></strong><small>Schritte</small></div>
    <div><strong><Count to={feb.walk} dec={2} /> km</strong><small>zu Fuß</small></div>
    <div><strong>{de(feb.bike, 2)} km</strong><small>Radfahren</small></div>
    <div><strong><Count to={feb.train} /></strong><small>Trainingsminuten</small></div>
  </div>
  <p class="rv" use:rv>Apple Health kennt für den Februar: {wkTxt}. Der eine Lauf dort steht nicht in meinem Strava-Export.</p>
  <p class="rv" use:rv>{de(feb.walk, 0)} Kilometer zu Fuß sind rund {de(feb.laps, 0)} Runden auf einer 400-Meter-Bahn. Vielleicht war es kein Laufmonat. Aber ein Bewegungsmonat war es trotzdem.</p>
</Screen>
