<script>
  import { getContext } from 'svelte';
  import { rv } from '../lib/actions.js';
  import Screen from '../lib/Screen.svelte';
  import { game } from '../lib/game.svelte.js';
  import { RM } from '../lib/util.js';

  const { days } = getContext('D');
  const go = () => document.getElementById('explore')?.scrollIntoView({ behavior: RM ? 'auto' : 'smooth' });
</script>

<Screen n={1} theme="dark" act="Prolog · Die gewöhnliche Welt" asof="2026-01-01" id="start">
  <svg class="intro-line" viewBox="0 0 800 300" preserveAspectRatio="none" aria-hidden="true">
    <path pathLength="1" d="M-10 250 C 120 250, 160 90, 280 120 S 430 260, 520 170 S 640 40, 810 60" fill="none" stroke="#FC5200" stroke-width="5" stroke-linecap="round" />
  </svg>
  <h1 class="hd rv" use:rv>Ein Jahr<br>in Bewegung.</h1>
  <p class="sub rv" use:rv>{days.length} Tage, zwei Datenquellen, eine Geschichte. Strava erzählt vom Laufen, Apple Health von allem dazwischen.</p>
  <div class="card rv" use:rv>
    <b>Bevor es losgeht: Wie viele Kilometer bin ich 2026 gelaufen?</b>
    <input type="range" min="50" max="1500" step="10" bind:value={game.guess} oninput={() => (game.touched = true)} aria-label="Geschätzte Kilometer">
    <div class="row"><span class="big" style="font-size:3.4rem">{game.guess}<small>km</small></span><span class="note">Die Auflösung gibt es im Finale.</span></div>
  </div>
  <div class="row rv" use:rv style="margin-top:22px">
    <span class="mono note">Scrolle, um die Reise zu starten ↓</span>
    <button class="link" onclick={go}>Story überspringen</button>
  </div>
</Screen>

<style>
  .intro-line{position:absolute;inset:auto 0 0 0;width:100%;height:40%;opacity:.3;z-index:0;pointer-events:none}
  .intro-line path{stroke-dasharray:1;stroke-dashoffset:1;animation:dr 3.2s .3s ease-out forwards}
  @keyframes dr{to{stroke-dashoffset:0}}
  @media (prefers-reduced-motion:reduce){.intro-line path{animation:none;stroke-dashoffset:0}}
</style>
