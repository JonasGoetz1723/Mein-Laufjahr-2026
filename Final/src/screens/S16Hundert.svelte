<script>
  import { getContext, onMount } from 'svelte';
  import { de, dlong, fp, mmss, pace, clamp } from '../lib/util.js';
  import { live } from '../lib/game.svelte.js';
  import { ERAS, eraOfMonth } from '../lib/era.js';

  // Scroll-gesteuerter Zähler von 001 bis 100. Pausen bei 25, 50, 75 und 100.
  const { R, first, last } = getContext('D');
  let sec, p = $state(0), inView = $state(false);
  const STOPS = [25, 50, 75, 100];
  // Abschnitte: [Start-p, Ende-p, von, bis]; dazwischen Halte
  const SEG = [[0, 0.16, 1, 25], [0.2, 0.36, 25, 50], [0.4, 0.56, 50, 75], [0.6, 0.8, 75, 100]];
  function runAt(p) {
    for (const [a, b, f, t] of SEG) {
      if (p < a) return f;
      if (p <= b) return Math.round(f + ((p - a) / (b - a)) * (t - f));
    }
    return 100;
  }
  const n = $derived(runAt(p));
  const r = $derived(R[n - 1]);
  const done = $derived(n === 100 && p >= 0.84);
  const hold = $derived(STOPS.includes(n));
  const th = 'a2';
  const era = $derived(eraOfMonth(r.mo));
  const days = Math.round(last.day - first.day);

  function onScroll() {
    const b = sec.getBoundingClientRect();
    p = clamp(-b.top / (b.height - innerHeight), 0, 1);
    inView = b.top < innerHeight * 0.5 && b.bottom > innerHeight * 0.5;
  }
  $effect(() => { live.km = inView ? r.cum : null; });
  onMount(onScroll);
</script>

<svelte:window onscroll={onScroll} onresize={onScroll} />

<section class="scr th-{th} hundred" id="hundred" bind:this={sec} data-asof="2026-12-08" style="--acc:{era.id === 'a' ? '#fff' : era.id === 'w' ? '#F7C48C' : era.id === 'p' ? '#FF3D81' : '#D7FF1F'};--hl:var(--acc)">
  <div class="stick">
    <div class="top"><div class="k">Dezember · Die Hundert</div><div class="sn" aria-hidden="true">16 / 20</div></div>
    <p class="mut" style="margin:0">Lauf Nr.</p>
    <p class="big mega" aria-label="Lauf Nummer {n}">{String(n).padStart(3, '0')}</p>
    <div class="info" class:hold>
      <p class="mono">{dlong(r.date)}</p>
      <p><b>{r.n}</b> · {de(r.km, 2)} km · {fp(pace(r))} min/km</p>
      <p class="mut">zusammen {de(r.cum, 1)} km</p>
    </div>
    <div class="bar" aria-hidden="true"><i style="width:{n}%"></i></div>
    {#if done}
      <div class="fin">
        <h2 class="hd m">Aus einem Lauf<br>wurden hundert.</h2>
        <p>Am {dlong(last.date)}, {days} Tage nach dem ersten Lauf, war es so weit: <b>{de(last.km, 2)} km · {mmss(last.mv)} min · {fp(pace(last))} min/km</b>.</p>
      </div>
    {:else}
      <p class="note">Scrolle weiter: Der Zähler läuft durch alle 100 Läufe und hält bei 25, 50, 75 und 100.</p>
    {/if}
  </div>
</section>

<style>
  .hundred::before{width:auto;height:auto;inset:0;border-radius:0;background:radial-gradient(circle at 100% 0,var(--glow),transparent 60%)}
  .hundred{min-height:480svh;display:block;padding-block:0;overflow:visible}
  .stick{position:sticky;top:0;height:100svh;display:flex;flex-direction:column;justify-content:center;padding-block:12vh 6vh}
  .mega{font-size:clamp(7rem,38vw,22rem);line-height:.8;font-variant-numeric:tabular-nums}
  .info{margin-top:1rem;min-height:5.2rem;transition:transform .3s}
  .info p{margin:.15em 0}
  .info.hold{transform:scale(1.03);transform-origin:left}
  .bar{height:8px;border-radius:99px;background:var(--line);margin:.8rem 0;max-width:640px;overflow:hidden}
  .bar i{display:block;height:100%;background:var(--acc)}
  .fin{animation:up .6s both}
  @keyframes up{from{opacity:0;transform:translateY(20px)}}
  @media (prefers-reduced-motion:reduce){.fin{animation:none}}
</style>
