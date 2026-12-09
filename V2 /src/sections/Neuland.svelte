<script>
  import { getContext } from 'svelte';
  import { rv } from '../lib/actions.js';
  import { hov } from '../lib/tip.svelte.js';
  import { MON, de, fd, mean } from '../lib/util.js';

  const { home, known } = getContext('D');
  const n = home.length, bw = 640 / n;
  const Y = (v) => 250 - v * 2.2;

  const ma = home.map((_, i) => mean(home.slice(Math.max(0, i - 4), i + 1).map((r) => r.new)));
  const maD = 'M' + ma.map((v, i) => 64 + i * bw + bw / 2 + ' ' + Y(v)).join('L');

  // Monatsbeschriftung, ohne dass sich Labels überlagern
  const labels = [];
  let lastMo = -1, lastX = -99;
  home.forEach((r, i) => {
    if (r.mo !== lastMo) {
      lastMo = r.mo;
      const x = 64 + i * bw;
      if (x - lastX > 46) { lastX = x; labels.push({ x, t: MON[r.mo] }); }
    }
  });

  const h1 = mean(home.slice(0, Math.floor(n / 2)).map((r) => r.new));
  const h2 = mean(home.slice(Math.floor(n / 2)).map((r) => r.new));
  const longN = mean(home.filter((r) => r.km >= 15).map((r) => r.new));
  const shortN = mean(home.filter((r) => r.km < 15).map((r) => r.new));
  const nLong = home.filter((r) => r.km >= 15).length;
  const sameN = home.filter((r) => r.new <= 10).length;

  let guess = $state(null);
</script>

<section class="t4">
  <div class="k rv" use:rv>Kapitel 5 · Neuland</div>
  <h2 class="rv" use:rv>Entdecker oder Gewohnheitstier?</h2>
  <p class="rv" use:rv>Ich teile die Karte in 100-Meter-Felder. Wie viel von allem, was ich gelaufen bin, war schon einmal dran? Tipp zuerst.</p>
  <div class="chips rv" use:rv>
    {#each [25, 50, 75, 90] as g}
      <button class="chip" class:on={guess === g} disabled={guess !== null} onclick={() => (guess = g)}>ca. {g} %</button>
    {/each}
  </div>
  <div class="rv" use:rv>
    <svg viewBox="0 0 720 300" role="img" aria-label="Anteil neuer Wege pro Lauf">
      {#each [0, 50, 100] as v}
        <line x1="60" x2="704" y1={Y(v)} y2={Y(v)} stroke="var(--line)" />
        <text x="52" y={Y(v) + 6} text-anchor="end">{v} %</text>
      {/each}
      {#each home as r, i}
        {@const h = guess !== null ? Math.max(r.new * 2.2, 1.5) : 0}
        <rect
          class="bar" x={64 + i * bw} y={250 - h} width={Math.max(bw - 2, 2)} height={h} rx="2"
          style="transition-delay:{i * 30}ms"
          fill={r.new >= 70 ? 'var(--acc)' : 'var(--fg)'}
          use:hov={() => fd(r) + ' · ' + de(r.km) + ' km · ' + r.new + ' % Neuland'}
        />
      {/each}
      {#each labels as l}<text x={l.x} y="278">{l.t}</text>{/each}
      <path d={maD} fill="none" stroke="var(--acc)" stroke-width="4" stroke-linecap="round" style="transition:opacity 1s .6s" opacity={guess !== null ? 1 : 0} />
    </svg>
  </div>
  <p>
    {#if guess === null}
      Tippe oben einen Schätzwert an.
    {:else}
      Tatsächlich war <b>{Math.round(known)} %</b> meiner Strecke schon einmal dran{Math.abs(guess - known) <= 8 ? '. Gut getippt.' : guess < known ? '. Ich bin ein größeres Gewohnheitstier, als du dachtest.' : '. Ich bin mehr unterwegs gewesen, als du dachtest.'}
      Die Linie zeigt den gleitenden Mittelwert: {#if h1 > h2 + 5}In der ersten Hälfte des Jahres war im Schnitt <b>{Math.round(h1)} %</b> pro Lauf neu, in der zweiten nur noch <b>{Math.round(h2)} %</b>.{:else}In beiden Jahreshälften war im Schnitt etwa <b>{Math.round((h1 + h2) / 2)} %</b> pro Lauf neu.{/if}
      <b>{sameN} von {n}</b> Läufen gingen zu mindestens 90 % über bekannte Wege.
      {#if nLong >= 3 && longN > shortN + 10}Die Ausnahmen sind die langen Läufe: ab 15 km waren Ø {Math.round(longN)} % neu ({nLong} Läufe), darunter Ø {Math.round(shortN)} %. Für lange Strecken bin ich also ins Unbekannte gezogen, den Alltag habe ich auf der Hausrunde erledigt.{/if}
      Der erste Lauf zählt per Definition zu 100 % als neu.
    {/if}
  </p>
</section>
