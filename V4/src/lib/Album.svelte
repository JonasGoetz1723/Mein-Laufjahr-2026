<script>
  import { getContext } from 'svelte';
  import { jr } from './journey.svelte.js';
  import { CARDS } from './cards.js';
  const cards = CARDS(getContext('D'));
  let open = $state({});
  const n = $derived(cards.filter((c) => jr.got[c.id]).length);
  const all = () => cards.forEach((c) => (jr.got[c.id] = true));
</script>

<div class="al" id="album">
  <div class="row" style="justify-content:space-between;margin-bottom:10px">
    <span class="cnt">{n} von {cards.length} Heldenkarten</span>
    {#if n < cards.length}<button class="chip" onclick={all}>Alle aufdecken</button>{/if}
  </div>
  <div class="grid">
    {#each cards as c, i}
      {@const got = jr.got[c.id]}
      <button class="cd" class:got class:flip={open[c.id]} disabled={!got} onclick={() => (open[c.id] = !open[c.id])} style="--r:{(i % 3) - 1}deg" aria-label={got ? c.title : 'Gesperrte Karte'}>
        <span class="face front">
          {#if got}
            <small>{c.rank}</small><b>{c.title}</b><em>{c.big}</em>
          {:else}
            <span class="q">?</span><small>Noch nicht entdeckt</small>
          {/if}
        </span>
        <span class="face back"><small>{c.title}</small><span>{c.txt}</span></span>
      </button>
    {/each}
  </div>
  <p class="note">Karten schaltest du frei, indem du die Kapitel liest. Tippe eine Karte an, um sie umzudrehen.</p>
</div>

<style>
  .cnt{font:400 1.5rem var(--head);letter-spacing:.05em;color:var(--hdc)}
  .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:14px}
  .cd{position:relative;aspect-ratio:3/4;padding:0;background:none;border:0;box-shadow:none;perspective:700px;transform:rotate(var(--r));text-transform:none;letter-spacing:0;font-weight:700;color:#14110f}
  .cd:hover:not(:disabled){transform:rotate(0) scale(1.05);box-shadow:none}
  .face{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:space-between;align-items:center;text-align:center;padding:10px 8px;border:4px solid #14110f;box-shadow:5px 5px 0 #14110f;backface-visibility:hidden;transition:transform .5s cubic-bezier(.3,1.4,.4,1);background:repeating-linear-gradient(135deg,#9a96a8 0 8px,#8a869a 8px 16px)}
  .got .front{background:radial-gradient(circle,rgba(232,32,42,.18) 30%,transparent 32%) 0 0/9px 9px,#FFD400}
  .back{background:#FFF3D1;transform:rotateY(180deg);justify-content:center;gap:8px;font-size:.88rem;line-height:1.25}
  .flip .front{transform:rotateY(180deg)}.flip .back{transform:rotateY(0)}
  .front small,.back small{font:400 .95rem var(--head);letter-spacing:.08em;text-transform:uppercase;background:#14110f;color:#FFD400;padding:.1em .6em}
  .front b{font:400 1.35rem/1.05 var(--head);letter-spacing:.03em;text-transform:uppercase}
  .front em{font:400 1.7rem/1 var(--head);font-style:normal;color:#E8202A;-webkit-text-stroke:1px #14110f;paint-order:stroke fill;text-shadow:2px 2px 0 #14110f}
  .q{font:400 5rem/1 var(--head);color:#14110f;opacity:.55;margin:auto}
  .cd:disabled{cursor:default;opacity:.9}
  @media (prefers-reduced-motion:reduce){.face{transition:none}}
</style>
