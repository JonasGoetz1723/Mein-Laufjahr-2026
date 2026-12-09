<script>
  import { getContext } from 'svelte';
  import { ERAS } from './era.js';
  const BASE = import.meta.env.BASE_URL;
  import { de, fp } from './util.js';

  // Schuhregal: vier Phasen, vier Farben. Wähle ein Paar und sieh, was in dieser Zeit gelaufen wurde.
  const { R } = getContext('D');
  const keys = ['a', 'v', 'p', 'w'];
  const stat = (k) => {
    const rs = R.filter((r) => ERAS[k].months.includes(r.mo));
    const km = rs.reduce((s, r) => s + r.km, 0), mv = rs.reduce((s, r) => s + r.mv, 0);
    return { n: rs.length, km, pace: km ? mv / km : null, best: rs.reduce((a, r) => (r.km > a ? r.km : a), 0) };
  };
  const S = Object.fromEntries(keys.map((k) => [k, stat(k)]));
  const maxKm = Math.max(...keys.map((k) => S[k].km));
  let sel = $state('v');
  const e = $derived(ERAS[sel]);
</script>

<div class="shelf" role="tablist" aria-label="Schuhe des Jahres">
  {#each keys as k}
    <button role="tab" aria-selected={sel === k} class="pair" class:on={sel === k} onclick={() => (sel = k)} style="--b:{ERAS[k].bg};--f:{ERAS[k].fg}">
      <span class="sw"><img src="{BASE}shoes/{k}.jpg" alt="Schuh der Phase {ERAS[k].name}" loading="lazy" decoding="async"></span>
      <b>{ERAS[k].name}</b>
      <small>{ERAS[k].brand} · {ERAS[k].span}</small>
      <i style="width:{(S[k].km / maxKm) * 100}%"></i>
    </button>
  {/each}
</div>
{#key sel}
  <div class="card det" style="--b:{e.bg};--f:{e.fg}">
    <div class="kv" style="margin-top:0">
      <div><strong>{S[sel].n}</strong><small>Läufe</small></div>
      <div><strong>{de(S[sel].km, 1)} km</strong><small>Laufdistanz</small></div>
      <div><strong>{S[sel].pace ? fp(S[sel].pace) : '–'}</strong><small>Ø Pace (min/km)</small></div>
      <div><strong>{de(S[sel].best, 2)} km</strong><small>längster Lauf</small></div>
    </div>
    <p class="note" style="margin-bottom:0">Die Phasen zeigen nur, wann welche Schuhe getragen wurden. Unterschiede bei Pace und Distanz hängen auch von Jahreszeit, Training und Strecke ab, nicht nur vom Schuh.</p>
  </div>
{/key}

<style>
  .shelf{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin-top:18px}
  .pair{position:relative;overflow:hidden;display:flex;flex-direction:column;align-items:flex-start;gap:2px;text-align:left;padding:8px 8px 20px;border-radius:24px;background:var(--b);color:var(--f);border:2px solid transparent;transition:transform .3s var(--ease),border-color .2s}
  .pair:hover{transform:translateY(-4px)}
  .pair.on{border-color:var(--fg);transform:translateY(-6px)}
  .sw{width:100%;display:block;margin-bottom:10px;border-radius:18px;overflow:hidden;aspect-ratio:4/3;background:#ececea}
  .sw img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .5s var(--ease)}
  .pair:hover .sw img{transform:scale(1.05)}
  .pair b,.pair small{padding-inline:8px}
  .pair b{font:800 1.5rem/1 var(--head);text-transform:uppercase}
  .pair small{font:500 .74rem var(--body);opacity:.8}
  .pair i{position:absolute;left:0;bottom:0;height:6px;background:currentColor;opacity:.45;transition:width 1.2s var(--ease)}
  .det{animation:up .4s var(--ease) both}
  @keyframes up{from{opacity:0;transform:translateY(10px)}}
</style>
