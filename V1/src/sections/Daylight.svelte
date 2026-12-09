<script>
  import { getContext } from 'svelte';
  import { rv } from '../lib/actions.js';
  import { hov } from '../lib/tip.svelte.js';
  import { MON, dayNum, fd, hm, mean } from '../lib/util.js';

  const { R } = getContext('D');
  const X0 = dayNum('2026-03-01'), X1 = dayNum('2026-12-01'), PL = 56, PR = 708, PT = 16, PB = 262;
  const dx = (d) => PL + ((d - X0) / (X1 - X0)) * (PR - PL);
  const dy = (h) => PT + ((h - 5) / 17) * (PB - PT);

  const sunR = R.filter((r) => r.sr != null).sort((a, b) => a.day - b.day);
  const rise = 'M' + sunR.map((r) => dx(r.day) + ' ' + dy(r.sr)).join('L');
  const set = 'M' + sunR.map((r) => dx(r.day) + ' ' + dy(r.ss)).join('L');
  const band = rise + 'L' + [...sunR].reverse().map((r) => dx(r.day) + ' ' + dy(r.ss)).join('L') + 'Z';

  let filter = $state('all');
  const dim = (r) => (filter === 'all' || (filter === 'in') === r.indoor ? 1 : 0.12);

  const longK = R.reduce((a, b) => (b.el > a.el ? b : a));
  const early = R.reduce((a, b) => (b.hh < a.hh ? b : a));
  const late = R.reduce((a, b) => (b.hh > a.hh ? b : a));
  const noon = R.filter((r) => r.hh >= 11 && r.hh < 16).length;
  const dark = R.filter((r) => r.ss != null && r.hh + r.el / 60 > r.ss);
  const darkMonths = [...new Set(dark.map((r) => MON[r.mo]))].join(', ');
</script>

<section class="t9">
  <div class="k rv" use:rv>Kapitel 11 · Tageslicht</div>
  <h2 class="rv" use:rv>Wann laufe ich?</h2>
  <p class="rv" use:rv>Jede Kapsel ist ein Lauf, von Start bis Ende. Das helle Band ist der Tag zwischen Sonnenaufgang und Sonnenuntergang laut Wetterdaten.</p>
  <div class="chips rv" use:rv>
    <button class="chip" class:on={filter === 'all'} onclick={() => (filter = 'all')}>Alle</button>
    <button class="chip" class:on={filter === 'out'} onclick={() => (filter = 'out')}>Draußen</button>
    <button class="chip" class:on={filter === 'in'} onclick={() => (filter = 'in')}>Laufband</button>
  </div>
  <div class="rv" use:rv>
    <svg viewBox="0 0 720 300" role="img" aria-label="Uhrzeiten der Läufe über das Jahr">
      {#each [6, 9, 12, 15, 18, 21] as h}
        <line x1={PL} x2={PR} y1={dy(h)} y2={dy(h)} stroke="var(--line)" />
        <text x={PL - 8} y={dy(h) + 6} text-anchor="end">{h}:00</text>
      {/each}
      {#each [2, 3, 4, 5, 6, 7, 8, 9, 10] as m}
        <text x={dx(dayNum('2026-' + String(m + 1).padStart(2, '0') + '-01'))} y="288">{MON[m]}</text>
      {/each}
      {#if sunR.length > 3}
        <path d={band} fill="#fff" fill-opacity=".3" />
        <path d={rise} fill="none" stroke="var(--acc)" stroke-width="3" />
        <path d={set} fill="none" stroke="var(--acc)" stroke-width="3" />
      {/if}
      {#each R as r}
        <rect class="cap" x={dx(r.day) - 3.5} y={dy(r.hh)} width="7" height={Math.max(6, (r.el / 60 / 17) * (PB - PT))} rx="3.5"
          fill={r.indoor ? 'none' : 'var(--fg)'} stroke="var(--fg)" stroke-width={r.indoor ? 2 : 0} opacity={dim(r)}
          use:hov={() => fd(r) + ' · ' + hm(r.hh) + ' Uhr · ' + Math.round(r.el) + ' min' + (r.indoor ? ' · Laufband' : '')} />
      {/each}
    </svg>
  </div>
  <p>
    Mein Fenster ist die Mitte des Tages: <b>{Math.round((noon / R.length) * 100)} %</b> der Läufe starteten zwischen 11 und 16 Uhr, Ø Start {hm(mean(R.map((r) => r.hh)))} Uhr.
    Der früheste Lauf begann um {hm(early.hh)} Uhr ({fd(early)}), der späteste um {hm(late.hh)} Uhr ({fd(late)}).
    {#if dark.length}<b>{dark.length}</b> Läufe endeten laut Wetterdaten nach Sonnenuntergang ({darkMonths}).{:else}Kein Lauf endete nach Sonnenuntergang.{/if}
    Die längste Kapsel ist der Lauf am {fd(longK)}: {Math.floor(longK.el / 60)} h {Math.round(longK.el % 60)} min vom Start bis zum Ende, inklusive aller Pausen.
  </p>
</section>
