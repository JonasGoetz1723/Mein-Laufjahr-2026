<script>
  import { getContext } from 'svelte';
  import { rv } from '../lib/actions.js';
  import { hov } from '../lib/tip.svelte.js';
  import { de, fd, mean } from '../lib/util.js';

  const { J, R, peak, mxkm } = getContext('D');
  const bw = 720 / R.length;
  let n = $state(1);

  const cum = $derived(R.slice(0, n).reduce((s, r) => s + r.km, 0));
  let acc = 0;
  const reach = R.findIndex((r) => (acc += r.km) >= J.mb);
  const first10 = mean(R.slice(0, 10).map((r) => r.km));
  const post = R.filter((r) => r.day > peak.day);
  const npost = post.length;
  const postAvg = post.length ? post.reduce((s, r) => s + r.km, 0) / post.length : 0;
</script>

<section class="t8">
  <div class="k rv" use:rv>Kapitel 10 · Die Treppe</div>
  <h2 class="rv" use:rv>Einmal München–Berlin</h2>
  <p class="rv" use:rv>Zieh den Regler und spule durch mein Jahr. Jeder Balken ist ein Lauf, Luftlinie München–Berlin ist die Messlatte.</p>
  <div class="rv" use:rv>
    <svg viewBox="0 0 720 220" role="img" aria-label="Läufe in zeitlicher Reihenfolge">
      {#each R as r, i}
        {@const h = (r.km / mxkm) * 170}
        <rect x={i * bw + 1} y={200 - h} width={Math.max(bw - 2, 2)} height={h} rx="2"
          fill={i < n ? (r === peak ? 'var(--fg)' : 'var(--acc)') : 'var(--line)'}
          use:hov={() => fd(r) + ' · ' + de(r.km) + ' km'}
          role="button" tabindex="-1" aria-label="Lauf {i + 1}"
          onclick={() => (n = i + 1)} onkeydown={() => {}} />
      {/each}
      <text x={R.indexOf(peak) * bw} y="16" text-anchor="middle">★ {de(peak.km)} km</text>
    </svg>
    <input type="range" min="1" max={R.length} bind:value={n} aria-label="Lauf wählen">
  </div>
  <div class="card">
    <div class="row"><span class="big" style="font-size:2.6rem">{de(cum, 0)} km</span><span class="mut">Lauf {n} · {fd(R[n - 1])}</span></div>
    <div class="track">
      <i style="width:{Math.min(100, (cum / J.mb) * 100)}%"></i>
      <span style="left:0">München</span>
      <span style="right:0">{cum >= J.mb ? 'Berlin erreicht ✓' : 'Berlin · ' + J.mb + ' km'}</span>
    </div>
  </div>
  <p>
    Im Schnitt lief ich zu Beginn {de(first10)} km pro Lauf. Dann baut der Plan auf und gipfelt in <b>{de(peak.km)} km am {fd(peak)}</b>, einer Halbmarathon-Distanz.
    Berlin (Luftlinie) hatte ich {#if reach >= 0}<b>nach Lauf {reach + 1} am {fd(R[reach])}</b> erreicht.{:else}nicht erreicht.{/if}
    Nach dem Gipfel folgen noch {npost} Läufe mit im Schnitt {de(postAvg)} km.
  </p>
</section>
