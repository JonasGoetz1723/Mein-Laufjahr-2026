<script>
  import { getContext } from 'svelte';
  import { rv } from '../lib/actions.js';
  import { MON, dayNum, fd } from '../lib/util.js';

  const { R, peak } = getContext('D');
  const GX0 = dayNum('2026-03-01'), GX1 = dayNum('2026-12-01');
  const gx = (d) => 10 + ((d - GX0) / (GX1 - GX0)) * 700;
  const PLN = { Half: 'Half Marathon Plan', Schuster: 'Sport-Schuster-Halbmarathonplan', '10k': '10k-Plan' };
  const PCol = { Half: 0.55, Schuster: 0.3, '10k': 0.75 };

  // Trainingsphasen: aufeinanderfolgende Läufe desselben Plans
  const phases = [];
  let cur = 'Half';
  R.forEach((r) => {
    if (r.pl !== 'Plan') cur = r.pl;
    const l = phases[phases.length - 1];
    if (l && l.k === cur) { l.e = r.day; l.n++; } else phases.push({ k: cur, s: r.day, e: r.day, n: 1 });
  });

  // Lücken ab 12 Tagen, plus die Stille nach dem letzten Lauf
  const gaps = [];
  for (let i = 1; i < R.length; i++) {
    const d = R[i].day - R[i - 1].day;
    if (d >= 12) gaps.push({ a: R[i - 1], b: R[i], d, x1: gx(R[i - 1].day), x2: gx(R[i].day) });
  }
  const lastR = R[R.length - 1], tail = GX1 - lastR.day;
  const lg = gaps.reduce((a, b) => (b.d > a.d ? b : a));
  const find = (day) => R.find((r) => r.day === day);
</script>

<section class="td">
  <div class="k rv" use:rv>Kapitel 13 · Stille</div>
  <h2 class="rv" use:rv>Wo die Daten schweigen</h2>
  <p class="rv mut" use:rv>Die interessantesten Stellen eines Datensatzes sind oft die Lücken.</p>
  <div class="rv" use:rv>
    <svg viewBox="0 0 720 190" role="img" aria-label="Pläne und Pausen im Jahresverlauf">
      <rect x="10" y="70" width="700" height="20" rx="10" fill="var(--line)" />
      {#each phases as p}
        <rect x={gx(p.s)} y="20" width={Math.max(gx(p.e + 1) - gx(p.s), 4)} height="34" rx="8" fill="var(--acc)" fill-opacity={PCol[p.k]} />
      {/each}
      {#each gaps as g}
        <rect x={g.x1} y="70" width={g.x2 - g.x1} height="20" fill="var(--acc)" fill-opacity=".3" />
        <text x={(g.x1 + g.x2) / 2} y="114" text-anchor="middle" style="font-size:15px">{g.d} T</text>
      {/each}
      {#if tail >= 5}
        <rect x={gx(lastR.day)} y="70" width={gx(GX1) - gx(lastR.day)} height="20" fill="var(--acc)" fill-opacity=".3" />
        <text x={gx(lastR.day) + (gx(GX1) - gx(lastR.day)) / 2} y="114" text-anchor="middle" style="font-size:15px">{tail} T</text>
      {/if}
      {#each R as r}
        <circle cx={gx(r.day)} cy="80" r="4" fill={r.indoor ? 'var(--bg)' : 'var(--acc)'} stroke="var(--acc)" stroke-width={r.indoor ? 1.5 : 0} />
      {/each}
      {#each [2, 3, 4, 5, 6, 7, 8, 9, 10] as m}
        <text x={gx(dayNum('2026-' + String(m + 1).padStart(2, '0') + '-01'))} y="150">{MON[m]}</text>
      {/each}
    </svg>
  </div>
  <ul class="gl">
    {#each phases as p}
      <li><i style="background:var(--acc);opacity:{PCol[p.k]}"></i><b>{PLN[p.k]}</b> · {fd(find(p.s))} bis {fd(find(p.e))} · {p.n} Läufe</li>
    {/each}
  </ul>
  <p>
    Der Plan wechselte zweimal. Auf {phases[0] ? PLN[phases[0].k] : ''} folgte nach {gaps[0] ? gaps[0].d + ' Tagen Pause' : 'einer Pause'} ein neuer Halbmarathonplan, nach dem Gipfel am {fd(peak)} der 10k-Plan.
    Die längste Lücke: <b>{lg.d} Tage</b> ({fd(lg.a)} bis {fd(lg.b)}). Im Oktober sind es nur {R.filter((r) => r.mo === 9).length} Läufe, im November {R.filter((r) => r.mo === 10).length}.
    Aufbau, Gipfel, Leere: Die Daten wissen nicht, ob das Ziel erreicht war. Sie sehen nur, dass danach Ruhe einkehrte. Ringe sind Laufbandläufe.
  </p>
</section>
