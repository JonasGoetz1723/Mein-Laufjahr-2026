<script>
  import { getContext } from 'svelte';
  import { rv } from '../lib/actions.js';
  import Screen from '../lib/Screen.svelte';
  import Trip from '../lib/Trip.svelte';
  import { de, MARATHON } from '../lib/util.js';

  const { total, hTot, asc, air } = getContext('D');
  const ZUG = 2962;
  const TABS = [
    { k: 'run', l: 'Nur Laufen', v: total, u: 'km',
      rows: [[de(total / MARATHON, 1), 'vollständige Marathons'], [de(total / 0.4, 0), 'Stadionrunden à 400 m'], [de(total / air.Paris, 2) + '×', 'die Luftlinie München–Paris (' + de(air.Paris, 0) + ' km)']],
      trip: { to: 'Paris', ref: air.Paris } },
    { k: 'walk', l: 'Gehen und Laufen', v: hTot.walk, u: 'km',
      rows: [[de(hTot.walk / MARATHON, 1), 'Marathondistanzen'], [de(hTot.walk / air.Zürich, 1) + '×', 'München–Zürich (' + de(air.Zürich, 0) + ' km)'], [de(hTot.steps / 1e6, 2) + ' Mio.', 'Schritte laut Apple Health']],
      trip: null },
    { k: 'bike', l: 'Radfahren', v: hTot.bike, u: 'km',
      rows: [[de(hTot.bike / air.Berlin, 2) + '×', 'die Luftlinie München–Berlin (' + de(air.Berlin, 0) + ' km)'], [de(hTot.bike / 0.4, 0), 'Stadionrunden à 400 m']],
      trip: { to: 'Berlin', ref: air.Berlin } },
    { k: 'up', l: 'Nach oben', v: asc, u: 'm',
      rows: [[de((asc / ZUG) * 100, 0) + ' %', 'der Zugspitze (' + de(ZUG, 0) + ' m) beim Laufen'], [de(hTot.floors, 0), 'gestiegene Etagen laut Apple Health, eine andere Messgröße als die Laufhöhenmeter']],
      trip: null }
  ];
  let sel = $state('run');
  const t = $derived(TABS.find((x) => x.k === sel));
</script>

<Screen n={17} theme="cream" act="Kapitel 8 · Die Weite" asof="2026-12-08">
  <h2 class="hd rv" use:rv>Wie weit bin ich<br>wirklich gekommen?</h2>
  <div class="chips rv" use:rv role="tablist">
    {#each TABS as x}<button class="chip" class:on={sel === x.k} role="tab" aria-selected={sel === x.k} onclick={() => (sel = x.k)}>{x.l}</button>{/each}
  </div>
  {#key sel}
    <p class="big rv" use:rv>{de(t.v, t.u === 'm' ? 0 : 2)}<small>{t.u}</small></p>
    <ul class="cmp">
      {#each t.rows as [v, l], i}<li class="rv" use:rv style="transition-delay:{i * 100}ms"><b>{v}</b><span>{l}</span></li>{/each}
    </ul>
    {#if t.trip}<Trip km={t.v} to={t.trip.to} ref={t.trip.ref} legs={t.trip.legs ?? 1} verb={t.k === 'bike' ? 'auf dem Rad' : 'zu Fuß'} />{/if}
  {/key}
  <p class="note rv" use:rv>Geografische Vergleiche sind Luftlinien ab München, keine tatsächlichen Wege. Die Strava-Laufkilometer sind nicht noch einmal in der Geh- und Laufdistanz von Apple Health addiert, die Läufe sind dort schon enthalten.</p>
</Screen>

<style>
  .cmp{list-style:none;padding:0;margin:1rem 0;display:grid;gap:8px;max-width:620px}
  .cmp li{display:grid;grid-template-columns:minmax(90px,auto) 1fr;gap:16px;align-items:baseline;background:var(--card);border-radius:4px;border:3px solid #14110f;box-shadow:3px 3px 0 #14110f;padding:12px 16px}
  .cmp b{font:400 1.9rem/1 var(--head);color:var(--hl)}
</style>
