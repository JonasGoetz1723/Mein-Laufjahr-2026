<script>
  import { getContext, onMount } from 'svelte';
  import { rv } from '../lib/actions.js';
  import { MONF, de, easeOut, RM } from '../lib/util.js';

  const D = getContext('D');
  const { R, total, mbTxt, first, last } = D;

  let n = $state(RM ? R.length : 0);
  let guess = $state(500);
  let shown = $state(null); // während der Auflösung animierter Wert
  let solved = $state(false);

  onMount(() => {
    if (RM) return;
    const t0 = performance.now();
    const f = (t) => {
      const k = Math.min(1, (t - t0) / 1100);
      n = Math.round(R.length * easeOut(k));
      if (k < 1) requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  });

  function solve() {
    const g = guess, t0 = performance.now();
    solved = false;
    const step = (t) => {
      const k = Math.min(1, (t - t0) / 1400);
      shown = Math.round(g + (total - g) * easeOut(k));
      if (k < 1) requestAnimationFrame(step);
      else solved = true;
    };
    requestAnimationFrame(step);
  }
  const q = $derived(guess / total);
</script>

<section class="t0">
  <div class="k rv" use:rv>Mein Online-Leben 2026 · Wrapped</div>
  <div class="hero">
    <h1 class="rv" use:rv><span>{n}</span><br>Läufe.</h1>
    <div class="stk rv" use:rv aria-hidden="true">100 % echte Daten</div>
  </div>
  <p class="rv lead" use:rv>Mein digitaler Fußabdruck 2026 besteht fast nur aus einer App: Strava. Kein Feed, keine Posts, null Reaktionen. Dafür stecken in meinen Aktivitäten GPS-Spuren, Kilometerzeiten, Höhenprofile, Wetter und Sonnenstand. Erst mal raten.</p>
  <div class="card rv" use:rv>
    <b>Wie viele Kilometer bin ich von {MONF[first.mo]} bis {MONF[last.mo]} gelaufen?</b>
    <input type="range" min="50" max="1500" bind:value={guess} oninput={() => { shown = null; solved = false; }} aria-label="Geschätzte Kilometer">
    <div class="row">
      <span class="big" style="font-size:2.6rem">{shown ?? guess} km</span>
      <button onclick={solve}>Auflösen</button>
    </div>
    <div style="margin-top:10px">
      {#if solved}
        Tatsächlich: <b>{de(total, 0)} km</b> in {R.length} Läufen, das sind {de(total / 42.195)} Marathons. {mbTxt}
        Du lagst {q < 1 ? Math.round((1 - q) * 100) + ' % zu niedrig.' : q > 1 ? Math.round((q - 1) * 100) + ' % zu hoch.' : 'genau richtig.'}
      {/if}
    </div>
  </div>
</section>
