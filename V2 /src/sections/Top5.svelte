<script>
  import { getContext } from 'svelte';
  import { rv } from '../lib/actions.js';
  import { bus } from '../lib/bus.svelte.js';
  import { de, fd, fp, hm, normD, pace, RM } from '../lib/util.js';

  const { R } = getContext('D');
  const top5 = [...R].sort((a, b) => b.km - a.km).slice(0, 5);

  function open(r) {
    if (!r.route) return;
    bus.run = r.i;
    bus.nonce++;
    document.getElementById('replay')?.scrollIntoView({ behavior: RM ? 'auto' : 'smooth' });
  }
</script>

<section class="t11">
  <div class="k rv" use:rv>Kapitel 2 · Bestenliste</div>
  <h2 class="rv" use:rv>Meine Top 5 Läufe</h2>
  <p class="rv mut" use:rv>Nach Distanz sortiert, mit dem Weg, den ich gelaufen bin. Tippe einen Lauf an, dann spielt das Replay ihn ab.</p>
  <ol class="top5 rv" use:rv>
    {#each top5 as r, i}
      <li>
        <button class="t5i" disabled={!r.route} onclick={() => open(r)}>
          <span class="rk">{i + 1}</span>
          <span class="tx">
            <b>{r.n}</b>
            <small>{fd(r)} · {hm(r.hh)} Uhr{r.t != null ? ' · ' + de(r.t, 0) + ' °C' : ''} · {fp(pace(r))} min/km</small>
            <span class="bw"><i style="--w:{((r.km / top5[0].km) * 100).toFixed(1)}%"></i></span>
          </span>
          <span class="km">{de(r.km)}<small>km</small></span>
          {#if r.route}
            <svg viewBox="0 0 100 100" aria-hidden="true"><path d={normD(r)} fill="none" stroke="var(--acc)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" /></svg>
          {:else}
            <small>{r.indoor ? 'Laufband' : 'ohne Spur'}</small>
          {/if}
        </button>
      </li>
    {/each}
  </ol>
</section>
