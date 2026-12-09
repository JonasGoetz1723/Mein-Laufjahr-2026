<script>
  import { HERO } from './heroSvg.js';
  import { jr, say, QUIPS, CLICK_QUIPS } from './journey.svelte.js';

  let running = $state(false);
  let rt;
  let last = -1;
  let clickN = 0;

  function onScroll() {
    running = true;
    clearTimeout(rt);
    rt = setTimeout(() => (running = false), 220);
  }
  // Bei jedem neuen Screen spricht der Held einen Satz.
  $effect(() => {
    if (jr.active !== last) { last = jr.active; say(QUIPS[jr.active] ?? '', innerWidth < 600 ? 3000 : 4300); }
  });
  const poke = () => say(CLICK_QUIPS[clickN++ % CLICK_QUIPS.length]);
</script>

<svelte:window onscroll={onScroll} />

<div class="hero" class:run={running}>
  {#if jr.say}<div class="bubble say" role="status">{jr.say}</div>{/if}
  <button class="hbtn" onclick={poke} aria-label="Käpt’n Kilometer anstupsen">
    {@html HERO}
  </button>
</div>

<style>
  .hero{position:fixed;right:max(70px,calc(env(safe-area-inset-right,0px) + 70px));bottom:max(6px,env(safe-area-inset-bottom,0px));z-index:58;width:78px;pointer-events:none}
  .hbtn{pointer-events:auto;background:none;border:0;box-shadow:none;padding:0;width:78px;height:96px;display:block;cursor:pointer}
  .hbtn:hover,.hbtn:active{transform:none;box-shadow:none}
  .hbtn:hover :global(svg){transform:rotate(-4deg) scale(1.08)}
  .hbtn :global(svg){width:100%;height:100%;overflow:visible;transition:transform .15s;animation:bob 2.4s ease-in-out infinite}
  .say{position:absolute;right:6px;bottom:100px;width:max-content;max-width:min(200px,calc(100vw - 150px));font-size:.92rem;line-height:1.25;pointer-events:none;animation:pp .35s cubic-bezier(.3,1.7,.4,1)}
  .say::after{content:"";position:absolute;right:22px;bottom:-14px;border:9px solid transparent;border-top:12px solid #14110f;border-bottom:0}
  .say::before{content:"";position:absolute;right:24px;bottom:-9px;border:7px solid transparent;border-top:10px solid #fff;border-bottom:0;z-index:1}
  @keyframes pp{from{transform:scale(.3) rotate(6deg);opacity:0}}
  @keyframes bob{50%{translate:0 -4px}}
  .hero :global(.legF),.hero :global(.legB),.hero :global(.armF),.hero :global(.armB){transform-box:view-box}
  .hero :global(.legF){transform-origin:56px 96px}.hero :global(.legB){transform-origin:62px 96px}
  .hero :global(.armF){transform-origin:50px 58px}.hero :global(.armB){transform-origin:70px 56px}
  .hero :global(.cape){transform-origin:44px 54px}
  .run :global(.legF){animation:sw .22s ease-in-out infinite alternate}
  .run :global(.legB){animation:sw .22s ease-in-out infinite alternate-reverse}
  .run :global(.armF){animation:sw .22s ease-in-out infinite alternate-reverse}
  .run :global(.armB){animation:sw .22s ease-in-out infinite alternate}
  .run :global(.cape){animation:cp .16s ease-in-out infinite alternate}
  .run :global(svg){animation:none}
  @keyframes sw{from{transform:rotate(-32deg)}to{transform:rotate(32deg)}}
  @keyframes cp{from{transform:rotate(-5deg) scaleX(1)}to{transform:rotate(5deg) scaleX(.9)}}
  @media (prefers-reduced-motion:reduce){.hero :global(*){animation:none!important}}
  @media (min-width:1100px){.say{right:-56px}.say::after{right:78px}.say::before{right:80px}}
  @media (max-width:520px){.hero{width:60px;right:64px}.hbtn{width:60px;height:74px}.say{bottom:78px;font-size:.85rem}}
</style>
