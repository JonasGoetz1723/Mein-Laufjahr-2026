<script>
  import { getContext } from 'svelte';
  import { rv } from '../lib/actions.js';
  import Screen from '../lib/Screen.svelte';
  import Count from '../lib/Count.svelte';
  import { de, dlong } from '../lib/util.js';

  const { best, coldest } = getContext('D');
  const runs = best.runs;
  const km = runs.reduce((s, r) => s + r.km, 0);
</script>

<Screen n={15} act="Dezember · Die Serie" asof="2026-12-08">
  <h2 class="hd rv" use:rv>{best.n} Tage.<br>{best.n} Läufe.</h2>
  <p class="sub rv" use:rv>Vom {dlong(runs[0].date, false)} bis zum {dlong(runs[runs.length - 1].date, false)} bin ich jeden Tag gelaufen: <b>{de(km, 2)} Kilometer</b> in {best.n} aufeinanderfolgenden Tagen. Das ist die längste Serie von Lauftagen im ganzen Export.</p>
  <div class="tiles">
    {#each runs as r, i}
      <div class="tile rv" use:rv style="transition-delay:{i * 140}ms">
        <span class="mono">{dlong(r.date, false).replace('Dezember', 'Dez.')}</span>
        <b>{de(r.km, 2)}</b><small>km{r.date === coldest.date ? ' · ' + de(coldest.t) + ' °C' : ''}</small>
      </div>
    {/each}
  </div>
  {#if runs.some((r) => r.date === coldest.date)}
    <p class="rv" use:rv>Der {dlong(coldest.date, false)} war mit {de(coldest.t)} °C mein kältester Lauf des Jahres, im Sommer waren es noch über 33 Grad.</p>
  {/if}
  <p class="note rv" use:rv>Ein beobachteter Moment des Jahres, keine Aufforderung, künftig ohne Erholungstage zu trainieren.</p>
</Screen>

<style>
  .tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:10px;margin:1.2rem 0}
  .tile{background:var(--card);color:var(--fg);border-radius:16px;border:1px solid var(--line);padding:12px 14px;display:flex;flex-direction:column;gap:2px}
  .tile .mono{font-size:.7rem;letter-spacing:.06em;text-transform:uppercase;color:var(--mut)}
  .tile b{font:800 2.4rem/1 var(--head);color:var(--hl)}
  .tile small{color:var(--mut)}
  .tile:last-child{background:var(--hl);color:var(--bg)}.tile:last-child b,.tile:last-child .mono,.tile:last-child small{color:var(--bg)}
</style>
