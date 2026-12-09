<script>
  import { getContext } from 'svelte';
  import { rv } from '../lib/actions.js';
  import { hov } from '../lib/tip.svelte.js';
  import { de, fd, fp, sum } from '../lib/util.js';

  const { R, total, mxkm } = getContext('D');
  const TY = ['Langer Lauf', 'Dauerlauf', 'Intervalle', 'Tempo'];
  const TYC = { 'Langer Lauf': '#4b2cff', Dauerlauf: '#ff4f1f', Intervalle: '#00a884', Tempo: '#1a1400' };
  const DESC = { 'Langer Lauf': 'der Wochenhöhepunkt', Dauerlauf: 'lockeres Grundtempo', Intervalle: 'schnell, Pause, schnell', Tempo: 'zügig am Stück' };
  const stats = TY.map((t) => {
    const a = R.filter((r) => r.ty === t);
    return { t, n: a.length, km: sum(a, (r) => r.km), p: sum(a, (r) => r.mv) / sum(a, (r) => r.km) };
  });
  const lk = stats.find((s) => s.t === 'Langer Lauf');
  const slowT = [...stats].sort((a, b) => b.p - a.p)[0];
  const fastT = [...stats].sort((a, b) => a.p - b.p)[0];

  let sel = $state(null);
</script>

<section class="t6">
  <div class="k rv" use:rv>Kapitel 8 · Der Plan</div>
  <h2 class="rv" use:rv>Vier Sorten Lauf</h2>
  <p class="rv" use:rv>Fast jeder Lauf kam aus einer Trainings-App (Runna). Aus den Namen der Einheiten habe ich vier Sorten gemacht. Tippe eine an.</p>
  <div class="types rv" use:rv>
    {#each stats as s}
      <button class="ty" class:on={sel === s.t} onclick={() => (sel = sel === s.t ? null : s.t)}>
        <strong><i style="background:{TYC[s.t]}"></i>{s.t}</strong>
        {s.n} Läufe · {de(s.km, 0)} km<br>Ø {fp(s.p)} min/km<br><span class="mut">{DESC[s.t]}</span>
      </button>
    {/each}
  </div>
  <div class="rv" use:rv>
    <svg viewBox="0 0 720 70" style="margin-top:14px" role="img" aria-label="Alle Läufe nach Sorte">
      {#each R as r, i}
        <circle
          class="dot-c" cx={14 + i * (692 / (R.length - 1))} cy="36" r={2 + Math.sqrt(r.km / mxkm) * 5} fill={TYC[r.ty]}
          opacity={!sel || r.ty === sel ? 1 : 0.15}
          use:hov={() => r.n + ' · ' + fd(r) + ' · ' + de(r.km) + ' km'}
        />
      {/each}
    </svg>
  </div>
  <p>
    Die <b>{lk.n} Langen Läufe</b> sind nur {Math.round((lk.n / R.length) * 100)} % der Einheiten, aber <b>{Math.round((lk.km / total) * 100)} % der Kilometer</b>.
    Am schnellsten war im Schnitt {fastT.t} ({fp(fastT.p)}), am langsamsten {slowT.t} ({fp(slowT.p)}){slowT.t === 'Intervalle' ? ', weil die Gehpausen zwischen den schnellen Stücken die Zeit schlucken' : ''}.
    Die Einheiten sind dem Namen nach sortiert, ob ein Lauf wirklich so gelaufen wurde, sagt nur die Uhr.
  </p>
</section>
