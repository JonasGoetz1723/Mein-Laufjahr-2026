<script>
  import { setContext } from 'svelte';
  import { build } from './lib/data.js';
  import Tip from './lib/Tip.svelte';
  import Nav from './lib/Nav.svelte';
  import Ticker from './lib/Ticker.svelte';
  import Intro from './sections/Intro.svelte';
  import Calendar from './sections/Calendar.svelte';
  import Top5 from './sections/Top5.svelte';
  import Atlas from './sections/Atlas.svelte';
  import Poster from './sections/Poster.svelte';
  import Neuland from './sections/Neuland.svelte';
  import Replay from './sections/Replay.svelte';
  import Matrix from './sections/Matrix.svelte';
  import Types from './sections/Types.svelte';
  import Weekday from './sections/Weekday.svelte';
  import Stairs from './sections/Stairs.svelte';
  import Daylight from './sections/Daylight.svelte';
  import Factors from './sections/Factors.svelte';
  import Gaps from './sections/Gaps.svelte';
  import Persona from './sections/Persona.svelte';
  import Summary from './sections/Summary.svelte';
  import { de, DAYF, hm } from './lib/util.js';

  let { J } = $props();
  // J ändert sich nie, deshalb reicht der Anfangswert.
  // svelte-ignore state_referenced_locally
  const D = build(J);
  setContext('D', D);

  const tick1 = [de(D.total, 0) + ' km', D.R.length + ' Läufe', de(D.movH, 0) + ' Stunden', de(D.asc, 0) + ' Höhenmeter'];
  const tick2 = [DAYF[D.topD] + 's-Läufer', hm(D.hMean) + ' Uhr', Math.round(D.known) + ' % Hausrunde', 'Gipfel ' + de(D.peak.km) + ' km'];
</script>

<Tip />
<Nav />

<main>
  <Intro />
  <Ticker items={tick1} bg="#c8ff3d" fg="#111" />
  <Calendar />
  <Top5 />
  <Atlas />
  <Poster />
  <Neuland />
  <Replay />
  <Matrix />
  <Types />
  <Weekday />
  <Stairs />
  <Daylight />
  <Factors />
  <Gaps />
  <Ticker items={tick2} bg="#ff5fa8" fg="#2a0a1a" reverse />
  <Persona />
  <Summary />
</main>
