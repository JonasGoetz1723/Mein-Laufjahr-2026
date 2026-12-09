<script>
  import { onMount } from 'svelte';
  import { RM } from './util.js';
  import { jr } from './journey.svelte.js';
  import { THEME } from './era.js';

  let secs = $state([]);
  let active = $state(0);

  $effect(() => { document.documentElement.style.setProperty('--pf', THEME[active]?.endsWith('2') ? '#fff' : '#0B0B0B'); });
  const go = (i) => secs[i]?.scrollIntoView({ behavior: RM ? 'auto' : 'smooth' });
  function update() {
    let a = 0;
    secs.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * 0.5) a = i; });
    active = a;
    jr.active = a;
  }
  onMount(() => { secs = [...document.querySelectorAll('main > section')]; update(); });
</script>

<svelte:window onscroll={update} />

<div id="pg">
  {#each secs as s, i}
    <i
      class:d={i <= active}
      role="button" tabindex="0"
      aria-label="Zu Bildschirm {i + 1} von {secs.length}"
      onclick={() => go(i)}
      onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(i); } }}
    ></i>
  {/each}
</div>
<button id="nx" class:h={active >= secs.length - 1} aria-label="Weiter" onclick={() => go(Math.min(active + 1, secs.length - 1))}>↓</button>
