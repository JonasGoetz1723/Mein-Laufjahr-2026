<script>
  import { getContext } from 'svelte';
  import { rv } from '../lib/actions.js';
  import { hov } from '../lib/tip.svelte.js';
  import Screen from '../lib/Screen.svelte';
  import { DAYS, DAYF, RM, de, fd, hm, mean } from '../lib/util.js';

  const { R, wdN, topWd, hourN, topHour, BUCKETS, total, movMin, peak } = getContext('D');
  const hMean = mean(R.map((r) => r.hh));
  const tw = hMean < 9 ? 'Frühaufsteher' : hMean < 12 ? 'Vormittagsläufer' : hMean < 17 ? 'Nachmittagsläufer' : hMean < 21 ? 'Abendläufer' : 'Nachtläufer';
  const topB = BUCKETS.reduce((a, b) => (b.n > a.n ? b : a));
  let tilt = $state('');
  function move(e) {
    if (RM) return;
    const b = e.currentTarget.getBoundingClientRect();
    const dx = (e.clientX - b.left) / b.width - 0.5, dy = (e.clientY - b.top) / b.height - 0.5;
    tilt = 'perspective(900px) rotateY(' + dx * 10 + 'deg) rotateX(' + -dy * 10 + 'deg)';
  }
  let hb = $state(null); // gewählter Distanzbereich
  const bucketOf = (r) => BUCKETS.find((b) => b.f(r)).k;
  const COL = { u5: '#F3F1EB', 5: '#FC5200', 10: '#FFC400', 15: '#ff6bb5', 20: '#6fb7ff' };
</script>

<Screen n={18} theme="peak" act="Epilog · Das Heldenprofil" asof="2026-12-08">
  <h2 class="hd rv" use:rv>Mein<br>Läuferprofil.</h2>
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div class="pcard rv" use:rv style:transform={tilt} onpointermove={move} onpointerleave={() => (tilt = '')}>
    <div class="lbl">Lauftyp 2026</div>
    <h3>Der {DAYF[topWd]}s-<br>{tw}</h3>
    <p>Lieblingstag: <b>{DAYF[topWd]}</b> ({wdN[topWd]} Läufe) · Lieblingsstunde: <b>{topHour} Uhr</b> ({hourN[topHour]} Läufe). Während alle über Montage schimpfen, laufe ich.</p>
    <div class="days" role="img" aria-label="Läufe pro Wochentag">
      {#each DAYS as d, i}
        <div class="dc"><i style="height:{(wdN[i] / Math.max(...wdN)) * 100}%" class:top={i === topWd}></i><span>{wdN[i]}</span><small>{d}</small></div>
      {/each}
    </div>
    <div class="ft"><span>{de(total, 0)} km</span><span>{R.length} Läufe</span><span>Ø Start {hm(hMean)} Uhr</span></div>
  </div>

  <hr class="hr">
  <h3 class="hd m rv" use:rv>Der Mittelstrecken-<br>Spezialist.</h3>
  <p class="rv" use:rv>Am häufigsten laufe ich <b>{topB.l}</b>: {topB.n} von {R.length} Läufen. Weil es genau 100 Läufe sind, ist jede Kachel ein Prozentpunkt.</p>
  <div class="chips rv" use:rv>
    {#each BUCKETS as b}
      <button class="chip" class:on={hb === b.k} onclick={() => (hb = hb === b.k ? null : b.k)}><i class="dot" style="background:{COL[b.k]}"></i>{b.l} · {b.n}</button>
    {/each}
  </div>
  <div class="grid100 rv" use:rv aria-label="Alle 100 Läufe als Kacheln, nach Distanz eingefärbt">
    {#each R as r, i}
      <i style="background:{COL[bucketOf(r)]};opacity:{hb && hb !== bucketOf(r) ? 0.15 : 1};transition-delay:{i * 12}ms" use:hov={() => 'Lauf ' + r.nr + ' · ' + fd(r) + ' · ' + de(r.km) + ' km'}></i>
    {/each}
  </div>
</Screen>

<style>
  .pcard{max-width:520px;border-radius:4px;border:5px solid #14110f;padding:clamp(20px,5vw,32px);background:radial-gradient(circle,rgba(232,32,42,.3) 30%,transparent 32%) 0 0/12px 12px,#FFD400;color:#14110f;box-shadow:10px 10px 0 #000}
  :global(.js .pcard.rv.on){transition:transform .15s ease-out}
  .lbl{font:700 .72rem var(--mono);letter-spacing:.14em;text-transform:uppercase}
  .pcard h3{font:400 clamp(2.4rem,10vw,3.8rem)/.92 var(--head);text-transform:uppercase;margin:8px 0 10px;overflow-wrap:anywhere}
  .pcard p{margin:0 0 10px;font-weight:600}
  .days{display:grid;grid-template-columns:repeat(7,1fr);gap:8px;height:120px;align-items:end;margin:14px 0}
  .dc{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;gap:2px}
  .dc i{width:100%;background:rgba(17,17,17,.35);border-radius:6px 6px 2px 2px;display:block;min-height:6px}
  .dc i.top{background:#111}
  .dc span{font:700 .8rem var(--mono)}.dc small{font-weight:700;opacity:.7}
  .ft{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;font-weight:800;border-top:3px solid #111;padding-top:12px}
  .dot{display:inline-block;width:.7em;height:.7em;border-radius:50%;margin-right:.45em}
  .grid100{display:grid;grid-template-columns:repeat(10,1fr);gap:5px;max-width:460px}
  .grid100 i{aspect-ratio:1;border-radius:6px;display:block}
  :global(.js .grid100 i){transform:scale(.3);transition:transform .4s,opacity .3s}
  :global(.js .grid100.on i){transform:none}
</style>
