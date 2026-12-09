<script>
  import { onMount } from 'svelte';
  import { jr, pop } from './journey.svelte.js';
  import { CARDS } from './cards.js';
  import { getContext } from 'svelte';
  import Hero from './Hero.svelte';

  const D = getContext('D');
  const cards = CARDS(D);
  const SFX = ['POW!', 'WUMM!', 'ZACK!', 'BAM!', 'SCHWUPP!', 'KLATSCH!', 'WOOSH!', 'ZOOM!', 'KRACH!'];
  let bursts = $state([]);
  let id = 0;
  const n = $derived(cards.filter((c) => jr.got[c.id]).length);

  function click(e) {
    if (e.target.closest('input,select,#pg,.hud')) return;
    const b = { id: id++, x: e.clientX, y: e.clientY, w: SFX[Math.floor(Math.random() * SFX.length)] };
    bursts = [...bursts.slice(-5), b];
    setTimeout(() => (bursts = bursts.filter((x) => x.id !== b.id)), 950);
  }

  // Heldenkarten werden freigeschaltet, sobald der zugehörige Screen zur Hälfte im Bild ist.
  onMount(() => {
    const secs = [...document.querySelectorAll('main > section')];
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      const i = secs.indexOf(e.target);
      cards.filter((c) => c.screen === i && !jr.got[c.id]).forEach((c) => {
        jr.got[c.id] = true;
        pop('Neue Heldenkarte!', c.title);
      });
    }), { threshold: 0.45 });
    secs.forEach((s) => io.observe(s));
    return () => io.disconnect();
  });

  const toAlbum = () => document.getElementById('album')?.scrollIntoView({ behavior: 'smooth' });
  $effect(() => { document.body.classList.toggle('tusche', jr.tusche); });
</script>

<svelte:window onclick={click} />

<div class="hud">
  <button onclick={() => (jr.tusche = !jr.tusche)} aria-pressed={jr.tusche} title="Wie ein Comic vor der Kolorierung">{jr.tusche ? 'Farbe' : 'Tusche'}</button>
  <button onclick={toAlbum} title="Zum Kartenalbum">Karten {n}/{cards.length}</button>
</div>

<Hero />

{#if jr.toast}
  {#key jr.toast.k}
    <div class="toast" class:lvl={jr.toast.kind === 'lvl'} role="status"><b>{jr.toast.title}</b><span>{jr.toast.text}</span></div>
  {/key}
{/if}

{#each bursts as b (b.id)}
  <div class="sfx" style="left:{b.x}px;top:{b.y}px">{b.w}</div>
{/each}

<style>
  .hud{position:fixed;top:max(28px,calc(env(safe-area-inset-top,0px) + 28px));left:max(10px,env(safe-area-inset-left,0px));z-index:56;display:flex;gap:8px}
  .hud button{font-size:.9rem;padding:.2em .7em;box-shadow:3px 3px 0 #14110f}
  .toast{position:fixed;z-index:120;left:50%;top:max(64px,calc(env(safe-area-inset-top,0px) + 64px));translate:-50% 0;display:flex;flex-direction:column;align-items:center;background:#FFD400;color:#14110f;border:4px solid #14110f;box-shadow:6px 6px 0 #14110f;padding:.25em 1em .4em;transform:rotate(-2deg);animation:tin .4s cubic-bezier(.3,1.8,.4,1);text-align:center;pointer-events:none;max-width:90vw}
  .toast b{font:400 1.6rem/1 var(--head);letter-spacing:.06em;text-transform:uppercase;color:#E8202A;-webkit-text-stroke:1.5px #14110f;paint-order:stroke fill}
  .toast span{font-weight:700}
  .toast.lvl{background:#E8202A;color:#fff}.toast.lvl b{color:#FFD400;font-size:2.2rem}
  @keyframes tin{from{transform:translateY(-40px) scale(.4) rotate(8deg);opacity:0}}
</style>
