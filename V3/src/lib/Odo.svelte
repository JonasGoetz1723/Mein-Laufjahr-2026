<script>
  import { getContext, onMount } from 'svelte';
  import { de, easeOut, RM } from './util.js';
  import { live } from './game.svelte.js';

  // Fester Kilometerzähler: zeigt, wie viele Laufkilometer bis zum aktuellen Punkt der Geschichte
  // schon gelaufen sind. Die orangefarbene Linie am Rand wächst mit.
  const { R, total } = getContext('D');
  let secs = [];
  let target = 0;
  let shown = $state(0);
  let raf;

  const kmAt = (iso) => {
    let k = 0;
    for (const r of R) { if (r.date <= iso) k = r.cum; else break; }
    return k;
  };
  function glide(to) {
    cancelAnimationFrame(raf);
    const from = shown, t0 = performance.now();
    if (RM) { shown = to; return; }
    const step = (t) => {
      const k = Math.min(1, (t - t0) / 700);
      shown = from + (to - from) * easeOut(k);
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  }
  function update() {
    let a = secs[0];
    secs.forEach((s) => { if (s.getBoundingClientRect().top < innerHeight * 0.5) a = s; });
    if (a?.id === 'hundred') return; // dort führt der Zähler des Bildschirms (live.km)
    const km = kmAt(a?.dataset.asof || '2026-01-01');
    if (km !== target) { target = km; glide(km); }
  }
  $effect(() => { if (live.km != null) { cancelAnimationFrame(raf); target = live.km; shown = live.km; } });
  onMount(() => { secs = [...document.querySelectorAll('main > section')]; update(); return () => cancelAnimationFrame(raf); });
</script>

<svelte:window onscroll={update} />

<div class="odo-line" aria-hidden="true"><i style="height:{(shown / total) * 100}%"></i></div>
<div class="odo mono" aria-hidden="true">{de(shown)} KM</div>
