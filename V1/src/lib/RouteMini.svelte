<script>
  import { normD } from './util.js';
  let { r, size = 110 } = $props();
</script>

{#if !r.route}
  <span class="mut" style="float:right;margin-left:12px">{r.indoor ? 'Laufband, kein GPS' : 'Route zu kurz'}</span>
{:else}
  {#key r.i}
    <svg viewBox="0 0 100 100" style="width:{size}px;float:right;margin-left:12px" aria-hidden="true">
      <path d={normD(r, 100, 5)} fill="none" stroke="var(--acc)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1">
        <animate attributeName="stroke-dashoffset" from="1" to="0" dur="1.2s" fill="freeze" />
      </path>
    </svg>
  {/key}
{/if}
