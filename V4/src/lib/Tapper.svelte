<script>
  import { onDestroy } from 'svelte';
  import { say } from './journey.svelte.js';

  // Schritt-Duell: Kannst du im Takt meiner Laufschritte tippen? Takt aus Apple Health:
  // Laufgeschwindigkeit geteilt durch Schrittlänge (Schritte pro Sekunde).
  let { speedKmh, stride } = $props();
  const sps = $derived(speedKmh / 3.6 / stride);
  const T = $derived(1000 / sps);
  const BEATS = 25;
  const WIN = 120; // ms Toleranz
  let state = $state('idle'); // idle | count | run | done
  let pulse = $state(0);
  let hits = $state(0);
  let taps = $state(0);
  let cd = $state(3);
  let raf, t0, hit = new Set(), timer;

  function start() {
    state = 'count'; cd = 3; hits = 0; taps = 0; hit = new Set(); pulse = 0;
    clearInterval(timer);
    timer = setInterval(() => {
      cd--;
      if (cd <= 0) { clearInterval(timer); run(); }
    }, 700);
  }
  function run() {
    state = 'run';
    t0 = performance.now() + T; // erster Schlag nach einem Takt
    const loop = (now) => {
      const el = now - t0;
      pulse = el < 0 ? 0 : 1 - ((el % T) / T);
      if (el > BEATS * T) { finish(); return; }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
  }
  function finish() {
    state = 'done';
    cancelAnimationFrame(raf);
    hits = hit.size;
    say(hits >= 20 ? 'Wow, du hast Laufrhythmus!' : hits >= 12 ? 'Nicht schlecht! Übung macht den Läufer.' : 'Hmm. Vielleicht doch lieber Radfahren?', 5200);
  }
  function tap() {
    if (state !== 'run') return;
    const el = performance.now() - t0;
    taps++;
    const k = Math.round(el / T);
    if (k >= 0 && k < BEATS && Math.abs(el - k * T) <= WIN) hit.add(k);
    hits = hit.size;
  }
  const key = (e) => { if (e.code === 'Space' && state === 'run') { e.preventDefault(); tap(); } };
  onDestroy(() => { cancelAnimationFrame(raf); clearInterval(timer); });
</script>

<svelte:window onkeydown={key} />

<div class="card tp">
  <b>Schritt-Duell: Halte meinen Takt!</b>
  <p style="margin:.3em 0">Beim Laufen mache ich im Schnitt {sps.toFixed(1).replace('.', ',')} Schritte pro Sekunde (aus {speedKmh.toFixed(1).replace('.', ',')} km/h und {stride.toFixed(2).replace('.', ',')} m Schrittlänge). Tippe {BEATS} Schläge lang im Takt der Fußspur.</p>
  <div class="stage">
    <div class="foot" style="transform:scale({0.7 + pulse * 0.5});opacity:{0.35 + pulse * 0.65}" aria-hidden="true"></div>
    {#if state === 'count'}<div class="cd">{cd}</div>{/if}
    {#if state === 'done'}<div class="res"><strong>{hits}/{BEATS}</strong><small>Schritte getroffen ({taps} Taps)</small></div>{/if}
  </div>
  <div class="row">
    {#if state === 'run'}
      <button class="tapbtn" onpointerdown={tap}>TAP!</button>
      <span class="note">Leertaste geht auch · {hits}/{BEATS}</span>
    {:else}
      <button onclick={start} disabled={state === 'count'}>{state === 'done' ? 'Nochmal' : 'Start'}</button>
    {/if}
  </div>
</div>

<style>
  .stage{position:relative;height:130px;display:grid;place-items:center}
  .foot{width:84px;height:84px;border-radius:50%;background:#E8202A;border:4px solid #14110f;box-shadow:4px 4px 0 #14110f}
  .cd,.res{position:absolute;inset:0;display:grid;place-items:center;font:400 4.5rem var(--head);color:#14110f}
  .res{place-content:center;text-align:center;background:rgba(255,243,209,.9)}
  .res strong{font:400 3.4rem/1 var(--head);color:#D6212B}
  .res small{font-size:.9rem;color:#54463a}
  .tapbtn{font-size:2rem;padding:.3em 1.6em;touch-action:manipulation;user-select:none}
  button:disabled{opacity:.5}
</style>
