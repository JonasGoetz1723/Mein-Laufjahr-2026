<script>
  import { getContext } from 'svelte';
  import { rv } from '../lib/actions.js';
  import { MON, MONF, dayNum, fd } from '../lib/util.js';

  const { R, Y0, Y1, first, last } = getContext('D');
  const gx = (d) => 10 + ((d - Y0) / (Y1 - Y0)) * 700;

  // Pläne laufen zum Teil parallel: eine Zeile pro Plan, ein Punkt pro Lauf.
  // Läufe ohne Plan-Hinweis in der Beschreibung bekommen die vierte Zeile.
  const LANES = [
    { k: '10k', name: '10k-Plan', op: 0.75 },
    { k: 'Half', name: 'Half Marathon Plan', op: 0.55 },
    { k: 'Schuster', name: 'Sport-Schuster-Halbmarathonplan', op: 0.35 },
    { k: 'Plan', name: 'ohne Plan', op: 0.2 }
  ].map((l) => ({ ...l, runs: R.filter((r) => r.pl === l.k) })).filter((l) => l.runs.length);
  const laneY = (i) => 44 + i * 30;
  const gapY = 44 + LANES.length * 30 + 8;

  // Lücken ab 12 Tagen
  const gaps = [];
  for (let i = 1; i < R.length; i++) {
    const d = R[i].day - R[i - 1].day;
    if (d >= 12) gaps.push({ a: R[i - 1], b: R[i], d, x1: gx(R[i - 1].day), x2: gx(R[i].day) });
  }
  const lg = gaps.reduce((a, b) => (b.d > a.d ? b : a));

  // Wie oft wechselt der Plan von einem Lauf zum nächsten?
  const planned = R.filter((r) => r.pl !== 'Plan');
  const switches = planned.filter((r, i) => i > 0 && r.pl !== planned[i - 1].pl).length;

  // Die zwei leersten Monate zwischen erstem und letztem Lauf
  const perMonth = [];
  for (let m = first.mo; m <= last.mo; m++) perMonth.push([m, R.filter((r) => r.mo === m).length]);
  const quiet = [...perMonth].sort((a, b) => a[1] - b[1]).slice(0, 2).sort((a, b) => a[0] - b[0]);
  const H = gapY + 70;
</script>

<section class="td">
  <div class="k rv" use:rv>Kapitel 13 · Stille</div>
  <h2 class="rv" use:rv>Wo die Daten schweigen</h2>
  <p class="rv mut" use:rv>Die interessantesten Stellen eines Datensatzes sind oft die Lücken.</p>
  <div class="rv" use:rv>
    <svg viewBox="0 0 720 {H}" role="img" aria-label="Pläne und Pausen im Jahresverlauf">
      {#each LANES as l, i}
        <text x="10" y={laneY(i) - 12} style="font-size:14px">{l.name}</text>
        <rect x={gx(l.runs[0].day)} y={laneY(i) - 8} width={Math.max(gx(l.runs[l.runs.length - 1].day) - gx(l.runs[0].day), 4)} height="16" rx="8" fill="var(--acc)" fill-opacity={l.op * 0.4} />
        {#each l.runs as r}
          <circle cx={gx(r.day)} cy={laneY(i)} r="3.6" fill={r.indoor ? 'var(--bg)' : 'var(--acc)'} stroke="var(--acc)" stroke-width={r.indoor ? 1.5 : 0} />
        {/each}
      {/each}
      <rect x="10" y={gapY} width="700" height="20" rx="10" fill="var(--line)" />
      {#each gaps as g}
        <rect x={g.x1} y={gapY} width={g.x2 - g.x1} height="20" fill="var(--acc)" fill-opacity=".3" />
        <text x={(g.x1 + g.x2) / 2} y={gapY + 44} text-anchor="middle" style="font-size:15px">{g.d} T</text>
      {/each}
      {#each Array(12) as _, m}
        <text x={gx(dayNum('2026-' + String(m + 1).padStart(2, '0') + '-01'))} y={H - 8}>{MON[m]}</text>
      {/each}
    </svg>
  </div>
  <ul class="gl">
    {#each LANES as l}
      <li><i style="background:var(--acc);opacity:{l.op}"></i><b>{l.name}</b> · {fd(l.runs[0])} bis {fd(l.runs[l.runs.length - 1])} · {l.runs.length} Läufe</li>
    {/each}
  </ul>
  <p>
    Aus {LANES.filter((l) => l.k !== 'Plan').length} Plänen kamen meine Einheiten, und von einem Lauf zum nächsten wechselte der Plan {switches} Mal. Zeitweise liefen also mehrere nebeneinander.
    Die längste Lücke: <b>{lg.d} Tage</b> ({fd(lg.a)} bis {fd(lg.b)}). Am leersten waren {MONF[quiet[0][0]]} ({quiet[0][1]} {quiet[0][1] === 1 ? 'Lauf' : 'Läufe'}) und {MONF[quiet[1][0]]} ({quiet[1][1]} {quiet[1][1] === 1 ? 'Lauf' : 'Läufe'}).
    Die Daten wissen nicht, warum es still wurde. Sie sehen nur, dass etwas fehlt. Ringe sind Laufbandläufe.
  </p>
</section>
