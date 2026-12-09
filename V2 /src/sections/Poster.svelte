<script>
  import { getContext } from 'svelte';
  import { rv } from '../lib/actions.js';
  import RunCard from '../lib/RunCard.svelte';
  import { MON, de, fd, normD } from '../lib/util.js';

  const { R, peak, withRoute, nIn } = getContext('D');
  const MC = ['#9db4ff', '#c9a3ff', '#ff5fa8', '#ff8a5b', '#ffb938', '#ffe14d', '#c8ff3d', '#3de2a8', '#38c6ff', '#7b8cff', '#b57bff', '#ff6b6b'];
  const col = (r) => MC[r.mo];
  const months = [...new Set(R.map((r) => r.mo))].sort((a, b) => a - b);
  const nShort = R.filter((r) => !r.route && !r.indoor).length;
  let sel = $state(peak);
</script>

<section class="td">
  <div class="k rv" use:rv>Kapitel 4 · Poster</div>
  <h2 class="rv" use:rv>Mein Jahr als Poster</h2>
  <p class="rv mut" use:rv>
    Jeder Lauf bekommt ein Feld, die Farbe ist der Monat. {withRoute.length} Läufe haben eine Spur, Ringe ({nIn}) sind Laufband.
    {nShort ? 'Punkte (' + nShort + ') sind Läufe ohne brauchbare Spur. ' : ''}Tippe ein Feld an.
  </p>
  <div class="poster rv" use:rv>
    {#each R as r, i}
      <button class="po-c" class:on={sel === r} style="--d:{i * 22}ms" aria-label="{fd(r)}, {de(r.km)} km" onclick={() => (sel = r)}>
        <svg viewBox="0 0 100 100" aria-hidden="true">
          {#if r.route}
            <path d={normD(r)} fill="none" stroke={col(r)} stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" />
          {:else if r.indoor}
            <circle cx="50" cy="50" r="22" fill="none" stroke={col(r)} stroke-width="4" />
          {:else}
            <circle cx="50" cy="50" r="6" fill={col(r)} />
          {/if}
        </svg>
        <small>{de(r.km, 1)}</small>
      </button>
    {/each}
  </div>
  <ul class="mlg">
    {#each months as m}<li><i style="background:{MC[m]}"></i>{MON[m]}</li>{/each}
  </ul>
  <div class="card"><RunCard r={sel} /></div>
</section>
