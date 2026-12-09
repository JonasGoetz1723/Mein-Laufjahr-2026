<script>
  import { getContext } from 'svelte';
  import { rv } from '../lib/actions.js';
  import Screen from '../lib/Screen.svelte';
  import Count from '../lib/Count.svelte';
  import Trip from '../lib/Trip.svelte';
  import { de, dlong, fp, mmss, pace } from '../lib/util.js';

  const { M, fastest, milestones, air } = getContext('D');
  const may = M[4];
  // schnellster Monat nach distanzgewichtetem Tempo (nur Monate mit mindestens zwei Läufen)
  const best = M.filter((m) => m.n >= 2).reduce((a, b) => (b.pace < a.pace ? b : a));
  const k200 = milestones[1].run;
</script>

<Screen n={7} theme="yellow" act="Akt IV · Fahrt aufnehmen · Mai" asof="2026-05-31">
  <h2 class="hd rv" use:rv>Möge das<br>Tempo mit<br>mir sein.</h2>
  <div class="kv rv" use:rv>
    <div><strong><Count to={may.n} /></strong><small>Läufe im Mai</small></div>
    <div><strong><Count to={may.km} dec={2} /></strong><small>Kilometer</small></div>
    <div><strong>{fp(may.pace)}</strong><small>Ø Pace (min/km)</small></div>
    <div><strong><Count to={may.steps} /></strong><small>Schritte</small></div>
  </div>
  <p class="rv" use:rv>{best.m === 4 ? 'Der Mai war mein Monat mit der schnellsten durchschnittlichen Pace (nach Distanz gewichtet).' : 'Im Mai lief ich ein ordentliches Tempo.'} Am {dlong(fastest.date, false)} hatte ich außerdem den Lauf mit der schnellsten Durchschnittspace des ganzen Jahres: {de(fastest.km, 2)} km in {mmss(fastest.mv)} min, also <b>{fp(pace(fastest))} min/km</b>.</p>
  <p class="note rv" use:rv>Kein 5-km-Rekord, denn die Strecke liegt knapp unter fünf Kilometern.</p>

  <hr class="hr">
  <h3 class="hd m rv" use:rv>Kein Zugticket<br>nötig.</h3>
  <p class="big rv" use:rv style="font-size:clamp(3rem,14vw,8rem)"><Count to={may.walk} dec={2} /><small>km zu Fuß im Mai</small></p>
  <Trip km={may.walk} to="Salzburg" ref={air.Salzburg} legs={2} />
  <p class="rv" use:rv>Die Geh- und Laufdistanz des Mai entspricht ungefähr einer Reise von München nach Salzburg und wieder zurück. Am {dlong(k200.date, false)} knackte ich außerdem die 200 Laufkilometer.</p>
</Screen>
