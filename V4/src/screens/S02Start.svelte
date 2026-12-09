<script>
  import { getContext } from 'svelte';
  import { rv } from '../lib/actions.js';
  import Screen from '../lib/Screen.svelte';
  import Count from '../lib/Count.svelte';
  import Trip from '../lib/Trip.svelte';
  import { de, dlong, mmss, pace, fp } from '../lib/util.js';

  const { first, M, air } = getContext('D');
  const jan = M[0];
</script>

<Screen n={2} theme="dark" act="Kapitel 1 · Der Ruf des Abenteuers · Januar" asof="2026-01-03">
  <p class="mono mut rv" use:rv style="margin:0">Lauf Nr. 001 · {dlong(first.date)}</p>
  <h2 class="hd rv" use:rv>Es begann mit<br>5 Kilometern.</h2>
  <svg class="start-line rv" use:rv viewBox="0 0 600 40" aria-hidden="true">
    <path class="dl" pathLength="1" d="M4 20 H596" stroke="var(--acc)" stroke-width="5" stroke-linecap="round" fill="none" />
    <circle cx="596" cy="20" r="9" fill="var(--acc)" />
  </svg>
  <div class="kv rv" use:rv>
    <div><strong><Count to={first.km} dec={2} /> km</strong><small>Distanz</small></div>
    <div><strong>{mmss(first.mv)}</strong><small>Bewegungszeit (min)</small></div>
    <div><strong>{fp(pace(first))}</strong><small>Pace (min/km)</small></div>
  </div>
  <p class="rv" use:rv>Am {dlong(first.date)} fing es an: fünf Kilometer, gut 32 Minuten{first.indoor ? ', auf dem Laufband und deshalb ohne GPS-Spur' : ''} – und der erste Eintrag eines Jahres, das noch einiges bereithalten sollte.</p>

  <hr class="hr">
  <h3 class="hd m rv" use:rv>Kleine Schritte,<br>große Dinge.</h3>
  <div class="kv rv" use:rv>
    <div><strong><Count to={jan.steps} /></strong><small>Schritte im Januar</small></div>
    <div><strong><Count to={jan.walk} dec={2} /> km</strong><small>Gehen und Laufen</small></div>
    <div><strong>{de(jan.train / 60)} h</strong><small>Training laut Apple Health</small></div>
    <div><strong><Count to={jan.floors} /></strong><small>Etagen</small></div>
  </div>
  <Trip km={jan.walk} to="Stuttgart" ref={air.Stuttgart} />
  <p class="rv" use:rv>Schon der Januar hat mich zu Fuß fast bis nach Stuttgart gebracht, gemessen an der Luftlinie. Das Jahr hatte gerade erst begonnen. Doch nicht alles verlief nach Plan.</p>
</Screen>

<style>
  .start-line{width:100%;height:40px;margin:.6rem 0}
  .start-line .dl{stroke-dasharray:1;stroke-dashoffset:1}
  :global(.start-line.on) .dl{animation:dr 2.4s .2s ease forwards}
  @keyframes dr{to{stroke-dashoffset:0}}
  @media (prefers-reduced-motion:reduce){.start-line .dl{stroke-dashoffset:0;animation:none!important}}
</style>
