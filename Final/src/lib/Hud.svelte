<script>
  import { jr } from './journey.svelte.js';
  import { eraOf } from './era.js';

  // Klick = kleines Konfetti in den Farben der aktuellen Schuh-Phase
  let bursts = $state([]);
  let id = 0;
  function click(e) {
    if (e.target.closest('input,select,#pg')) return;
    const era = eraOf(jr.active);
    const cols = [era.shoe.sa === '#0B0B0B' ? era.shoe.ss : era.shoe.sa, era.shoe.ss, era.bg === '#0B0B0B' ? '#fff' : era.bg, '#fff'];
    const b = { id: id++, x: e.clientX, y: e.clientY, c: cols[0] === '#FFFFFF' ? '#999' : cols[0],
      p: Array.from({ length: 9 }, (_, i) => { const a = (i / 9) * 6.283 + Math.random(); const r = 40 + Math.random() * 50; return { x: Math.cos(a) * r, y: Math.sin(a) * r, c: cols[i % cols.length] }; }) };
    bursts = [...bursts.slice(-5), b];
    setTimeout(() => (bursts = bursts.filter((x) => x.id !== b.id)), 900);
  }
</script>

<svelte:window onclick={click} />

{#each bursts as b (b.id)}
  <div class="pop" style="left:{b.x}px;top:{b.y}px;--c:{b.c}">
    {#each b.p as q}<i style="--x:{q.x}px;--y:{q.y}px;--c:{q.c}"></i>{/each}
  </div>
{/each}
