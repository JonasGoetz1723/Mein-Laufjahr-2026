<script>
  import { clamp } from './util.js';
  let { r } = $props();
  const n = $derived(r.sp.length);
  const bw = $derived(300 / Math.max(n, 10));
</script>

{#if n}
  <svg viewBox="0 0 300 52" style="margin-top:10px" aria-hidden="true">
    {#each r.sp as p, i}
      {#if p}
        {@const h = clamp((9.5 - p) / 5, 0.08, 1) * 44}
        <rect x={i * bw + 1} y={48 - h} width={bw - 2} height={h} rx="2" fill="var(--acc)" />
      {:else}
        <rect x={i * bw + 1} y="14" width={bw - 2} height="34" rx="2" fill="none" stroke="var(--fg)" stroke-dasharray="3 2" />
      {/if}
    {/each}
  </svg>
  <small class="mut">Tempo pro Kilometer, höher = schneller{r.nout ? ' · gestrichelt = GPS-Sprung' : ''}</small>
{/if}
