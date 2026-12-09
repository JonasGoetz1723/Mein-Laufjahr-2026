<script>
  import { onMount } from 'svelte';
  import { de, easeOut, RM } from './util.js';

  // Zählt eine Zahl hoch, sobald sie im Bild ist. Screenreader bekommen sofort den Endwert.
  let { to, dec = 0, dur = 1400, pad = 0 } = $props();
  const fmt = (x) => (pad ? String(Math.round(x)).padStart(pad, '0') : de(x, dec));
  // Anfangswert reicht: `to` ändert sich nie
  // svelte-ignore state_referenced_locally
  let v = $state(RM ? to : 0);
  let el;

  onMount(() => {
    if (RM) return;
    let raf;
    const io = new IntersectionObserver((es) => {
      if (!es[0].isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const f = (t) => {
        const k = Math.min(1, (t - t0) / dur);
        v = to * easeOut(k);
        if (k < 1) raf = requestAnimationFrame(f);
      };
      raf = requestAnimationFrame(f);
    }, { threshold: 0.5 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  });
</script>

<span bind:this={el} aria-hidden="true">{fmt(v)}</span><span class="sr">{fmt(to)}</span>
