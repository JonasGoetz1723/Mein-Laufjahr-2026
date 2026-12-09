<script>
  import { seen } from './actions.js';
  import { hov } from './tip.svelte.js';
  import { MON, de } from './util.js';

  // Säulendiagramm über Monate. hi = hervorgehobene Monate (Index), from/to = sichtbarer Bereich.
  let { values, hi = [], from = 0, to = 11, dec = 0, unit = '', label = 'Monatswerte', h = 150, dim = false } = $props();
  let on = $state(false);
  const vs = $derived(values.slice(from, to + 1));
  const max = $derived(Math.max(...vs, 1));
  const bw = $derived(640 / vs.length);
</script>

<svg viewBox="0 0 680 {h + 40}" role="img" aria-label={label} use:seen={() => (on = true)}>
  <line x1="20" x2="660" y1={h} y2={h} stroke="var(--line)" />
  {#each vs as v, i}
    {@const m = from + i}
    {@const bh = on ? Math.max((v / max) * (h - 26), v > 0 ? 3 : 0) : 0}
    <rect class="bar" x={20 + i * bw + bw * 0.12} y={h - bh} width={bw * 0.76} height={bh} rx="4"
      fill={hi.includes(m) ? 'var(--acc)' : dim ? 'var(--line)' : 'var(--fg)'} fill-opacity={hi.includes(m) || !dim ? 1 : 1}
      style="transition-delay:{i * 50}ms"
      use:hov={() => MON[m] + ' · ' + de(v, dec) + (unit ? ' ' + unit : '')} />
    <text x={20 + i * bw + bw / 2} y={h + 22} text-anchor="middle">{MON[m]}</text>
    {#if on && (hi.includes(m) || vs.length <= 7)}
      <text class="val" x={20 + i * bw + bw / 2} y={h - bh - 8} text-anchor="middle">{de(v, dec)}</text>
    {/if}
  {/each}
</svg>
