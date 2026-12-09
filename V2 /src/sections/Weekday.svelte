<script>
  import { getContext } from 'svelte';
  import { rv } from '../lib/actions.js';
  import { DAYS, DAYF, de } from '../lib/util.js';

  const { R, wn, wkm, topD, lowD } = getContext('D');
  let picked = $state(null);
  const done = $derived(picked !== null);
</script>

<section class="t7">
  <div class="k rv" use:rv>Kapitel 9 · Rhythmus</div>
  <h2 class="rv" use:rv>Welcher Tag ist mein Lauftag?</h2>
  <p class="rv" use:rv>Tippe auf den Wochentag, von dem du denkst, dass ich da am meisten laufe.</p>
  <div class="rv" use:rv>
    <svg viewBox="0 0 720 250" role="img" aria-label="Läufe pro Wochentag">
      {#each DAYS as d, i}
        {@const x = i * 100 + 25}
        {@const h = done ? (wn[i] / wn[topD]) * 180 : 6}
        <text x={x + 25} y="242" text-anchor="middle">{d}</text>
        <rect class="bar" {x} y={214 - h} width="50" height={h} rx="8" fill={done ? (i === topD ? 'var(--acc)' : 'var(--fg)') : 'var(--line)'}
          role="button" tabindex="0" aria-label={DAYF[i]}
          onclick={() => { if (!done) picked = i; }}
          onkeydown={(e) => { if (!done && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); picked = i; } }} />
        <text x={x + 25} y={done ? 208 - h : 204} text-anchor="middle" opacity={done ? 1 : 0}>{wn[i]}</text>
      {/each}
    </svg>
  </div>
  <p>
    {#if done}
      {picked === topD ? 'Treffer! ' : 'Knapp daneben. '}<b>{DAYF[topD]}</b> ist mit {wn[topD]} Läufen ({de(wkm[topD], 0)} km) mein Lauftag. Am seltensten: {DAYF[lowD]} ({wn[lowD]}).
      Wochenende: {wn[5] + wn[6]} Läufe, unter der Woche {R.length - wn[5] - wn[6]}. Ich bin ein {DAYF[topD]}släufer.
    {/if}
  </p>
</section>
