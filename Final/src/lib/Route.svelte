<script>
  import { rv } from './actions.js';
  import { normD } from './util.js';

  // Eine Laufstrecke als orangefarbene Linie, die sich beim Sichtbarwerden zeichnet.
  let { r, width = 3, stroke = 'var(--acc)', label = '', pad = 6 } = $props();
</script>

{#if r.route}
  <svg class="route rv" use:rv viewBox="0 0 100 100" role="img" aria-label={label || 'Laufstrecke am ' + r.date}>
    <path class="draw" pathLength="1" d={normD(r, 100, pad)} fill="none" {stroke} stroke-width={width} stroke-linecap="round" stroke-linejoin="round" />
  </svg>
{/if}
