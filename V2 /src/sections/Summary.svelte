<script>
  import { getContext } from 'svelte';
  import { rv, countup } from '../lib/actions.js';
  import { DAYF, de, fd, hm, RM } from '../lib/util.js';

  const { J, R, first, last, home, total, movH, elH, asc, kcal, nK, cadM, steps, hMean, known, topD, wn } = getContext('D');

  const cells = [
    [de(total, 0), 'Kilometer · ' + (total >= J.mb ? 'einmal Luftlinie München–Berlin plus ' + de(total - J.mb, 0) + ' km' : 'unterwegs nach Berlin')],
    [String(R.length), 'Läufe, davon ' + home.length + ' mit Spur in meinem Revier'],
    [de(movH, 0) + ' h', 'in Bewegung, dazu ' + de(elH - movH, 0) + ' h Pausen'],
    [de(asc, 0) + ' m', 'Höhenmeter, etwa ' + Math.round(asc / 99) + ' Frauenkirchen-Türme'],
    [de((J.cells.length * J.cell * J.cell) / 1e6) + ' km²', 'Revier, ' + Math.round(known) + ' % davon schon bekannt'],
    [de(steps / 1000, 0) + ' Tsd.', 'Schritte, geschätzt aus Ø ' + Math.round(cadM) + ' pro Minute'],
    [de(kcal / 430, 0), 'Maß Helles verbrannt (laut Uhr, ' + nK + ' Läufe mit Wert, 1 Maß ≈ 430 kcal)'],
    [DAYF[topD], 'mein Lauftag (' + wn[topD] + ' Läufe), Ø Start um ' + hm(hMean) + ' Uhr']
  ];
</script>

<section class="t6">
  <div class="k rv" use:rv>Zum Schluss</div>
  <h2 class="rv" use:rv>Mein 2026 in Zahlen</h2>
  <div class="sum rv" use:rv>
    {#each cells as [v, label]}
      <div><span use:countup>{v}</span><small>{label}</small></div>
    {/each}
  </div>
  <div class="row rv" use:rv style="margin-top:22px">
    <button onclick={() => scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' })}>Nochmal von vorn ↑</button>
  </div>
  <p class="note rv" use:rv style="margin-top:28px">
    Daten: Strava-Export, {R.length} Läufe vom {fd(first)} bis {fd(last)} aus FIT-Dateien und Aktivitätsliste (Krafttraining nicht gezählt). Uhrzeiten in deutscher Ortszeit. Von den Routen sind Start und Ende (je 500 m) entfernt.
  </p>
</section>
