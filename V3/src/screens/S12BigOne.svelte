<script>
  import { getContext } from 'svelte';
  import { rv } from '../lib/actions.js';
  import Screen from '../lib/Screen.svelte';
  import Count from '../lib/Count.svelte';
  import Route from '../lib/Route.svelte';
  import { de, dlong, fp, hmmss, pace } from '../lib/util.js';

  const { peak, byDate, first } = getContext('D');
  const steps = byDate[peak.date]?.s;
</script>

<Screen n={12} theme="peak" act="Akt VI · Der Halbmarathon · September" asof="2026-09-06">
  <p class="mono hl rv" use:rv style="margin:0;font-size:1.1rem">{dlong(peak.date).toUpperCase()} · DER GROSSE</p>
  <div class="split">
    <div>
      <p class="big rv" use:rv style="font-size:clamp(5rem,24vw,13rem)"><Count to={peak.km} dec={2} dur={2600} /><small>km</small></p>
      <h2 class="hd m rv" use:rv>Halbmarathon-Distanz<br>freigeschaltet.</h2>
    </div>
    <Route r={peak} width={2.6} label="Strecke des längsten Laufs" />
  </div>
  <div class="kv rv" use:rv>
    <div><strong>{hmmss(peak.mv)} h</strong><small>Bewegungszeit</small></div>
    <div><strong>{fp(pace(peak))}</strong><small>Ø Pace (min/km)</small></div>
    <div><strong>{de(peak.asc, 1)} m</strong><small>Höhenmeter</small></div>
    {#if steps}<div><strong>{de(steps, 0)}</strong><small>Schritte an dem Tag</small></div>{/if}
  </div>
  <p class="sub rv" use:rv>Acht Monate zuvor waren es {de(first.km, 0)} Kilometer. Jetzt waren es über 21. Nicht über mehrere Tage verteilt, nicht über Wochen gesammelt. In einem einzigen Lauf.</p>
  <p class="note rv" use:rv>Eine Halbmarathon-Distanz, kein offizieller Wettkampf: Aus den Daten lässt sich kein Wettkampf ableiten.</p>
</Screen>
