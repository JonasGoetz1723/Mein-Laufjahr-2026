<script>
  import { getContext } from 'svelte';
  import { rv } from '../lib/actions.js';
  import Screen from '../lib/Screen.svelte';
  import Count from '../lib/Count.svelte';
  import Bars from '../lib/Bars.svelte';
  import { de, dlong, hrmin, MARATHON } from '../lib/util.js';

  const { M, milestones, R } = getContext('D');
  const jun = M[5];
  const top = M.reduce((a, b) => (b.km > a.km ? b : a));
  const k300 = milestones[2].run, r50 = R[49];
</script>

<Screen n={8} theme="dark" act="Kapitel 4 · Die Kraft erwacht · Juni" asof="2026-06-30">
  <h2 class="hd rv" use:rv>Der Juni war<br>eine Klasse für sich.</h2>
  <p class="big rv" use:rv><Count to={jun.km} dec={2} /><small>km</small></p>
  <p class="sub rv" use:rv>{jun.n} Läufe, {hrmin(jun.mv)} Bewegungszeit. {top.m === 5 ? 'Der stärkste Monat des Jahres, bei Distanz und Zahl der Läufe.' : ''}</p>
  <div class="rv" use:rv><Bars values={M.map((m) => m.km)} hi={[5]} unit="km" label="Laufkilometer pro Monat" h={170} dec={0} /></div>
  <div class="kv rv" use:rv>
    <div><strong>alle {de(30 / jun.n, 1)}</strong><small>Tage ein Lauf</small></div>
    <div><strong>{de(jun.km / 0.4, 0)}</strong><small>Stadionrunden</small></div>
    <div><strong>{de(jun.km / MARATHON, 1)}</strong><small>Marathons, fast das Dreifache</small></div>
  </div>
  <p class="rv" use:rv>Die 300-Kilometer-Marke fiel am {dlong(k300.date, false)}, der 50. Lauf des Jahres am {dlong(r50.date, false)}.</p>
</Screen>
