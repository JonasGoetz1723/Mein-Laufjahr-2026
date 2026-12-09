<script>
  import { setContext } from 'svelte';
  import { build } from './lib/story.js';
  import Tip from './lib/Tip.svelte';
  import Nav from './lib/Nav.svelte';
  import Odo from './lib/Odo.svelte';
  import Hud from './lib/Hud.svelte';
  import S01 from './screens/S01Intro.svelte';
  import S02 from './screens/S02Start.svelte';
  import S03 from './screens/S03Pause.svelte';
  import S04 from './screens/S04Rueckkehr.svelte';
  import S05 from './screens/S05Zweistellig.svelte';
  import S06 from './screens/S06Schritte.svelte';
  import S07 from './screens/S07Mai.svelte';
  import S08 from './screens/S08Juni.svelte';
  import S09 from './screens/S09Vo2.svelte';
  import S10 from './screens/S10Sommer.svelte';
  import S11 from './screens/S11Distanzen.svelte';
  import S12 from './screens/S12BigOne.svelte';
  import S13 from './screens/S13Damals.svelte';
  import S14 from './screens/S14Rhythmus.svelte';
  import S15 from './screens/S15Dezember.svelte';
  import S16 from './screens/S16Hundert.svelte';
  import S17 from './screens/S17Weit.svelte';
  import S18 from './screens/S18Profil.svelte';
  import S19 from './screens/S19Koerper.svelte';
  import S20 from './screens/S20Finale.svelte';

  let { J, H } = $props();
  // Die Daten ändern sich zur Laufzeit nie: einmal berechnen, per Kontext an alle Screens geben.
  // svelte-ignore state_referenced_locally
  const D = build(J, H);
  setContext('D', D);
</script>

<Tip />
<Nav />
<Odo />
<Hud />

<main>
  <S01 /><S02 /><S03 /><S04 /><S05 /><S06 /><S07 /><S08 /><S09 /><S10 />
  <S11 /><S12 /><S13 /><S14 /><S15 /><S16 /><S17 /><S18 /><S19 /><S20 />
</main>
