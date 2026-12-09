<script>
  import { getContext } from 'svelte';
  import { rv } from '../lib/actions.js';
  import { DAYF, RM, de, hm, normD } from '../lib/util.js';

  const { R, total, movH, peak, withRoute, known, hMean, topD, okR, negN, VARS } = getContext('D');

  // Alles auf der Karte ist aus den Daten berechnet, nichts ausgedacht.
  const tw = hMean < 9 ? 'Frühaufsteher' : hMean < 12 ? 'Vormittagsläufer' : hMean < 17 ? 'Nachmittagsläufer' : hMean < 21 ? 'Abendläufer' : 'Nachtläufer';
  const negShare = negN / okR.length, tempR = VARS[0].cr;
  const pts = [
    known >= 55 ? 'Hausrunden-Fan · ' + Math.round(known) + ' % bekannt' : 'Entdecker · ' + (100 - Math.round(known)) + ' % neu',
    'Gipfel ' + de(peak.km) + ' km',
    (Math.abs(tempR) < 0.2 ? 'Wetter-gelassen' : 'Wetterfühlig') + ' · r = ' + de(tempR, 2),
    (negShare >= 0.55 ? 'Zieht zum Schluss an' : negShare <= 0.45 ? 'Startet gern schnell' : 'Gleichmäßig') + ' · 2. Hälfte schneller in ' + negN + ' von ' + okR.length
  ];
  const artRun = peak.route ? peak : withRoute[0];

  let tilt = $state('');
  function move(e) {
    if (RM) return;
    const b = e.currentTarget.getBoundingClientRect();
    const dx = (e.clientX - b.left) / b.width - 0.5, dy = (e.clientY - b.top) / b.height - 0.5;
    tilt = 'perspective(900px) rotateY(' + dx * 10 + 'deg) rotateX(' + -dy * 10 + 'deg)';
  }
</script>

<section class="t0">
  <div class="k rv" use:rv>Kapitel 14 · Lauftyp</div>
  <h2 class="rv" use:rv>Und wer bin ich jetzt?</h2>
  <p class="rv mut" use:rv>Aus den Daten berechnet, nicht ausgedacht. Bewege die Maus oder den Finger über die Karte. Für das Teilen reicht ein Screenshot.</p>
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div class="pcard rv" use:rv style:transform={tilt} onpointermove={move} onpointerleave={() => (tilt = '')}>
    <div class="lbl">Lauftyp 2026</div>
    <h3>Der {DAYF[topD]}s-<br>{tw}</h3>
    <p>Startet am liebsten {DAYF[topD].toLowerCase()}s gegen {hm(hMean)} Uhr, {known >= 55 ? 'dreht lieber die vertraute Runde' : 'geht gern neue Wege'} und hat dieses Jahr {de(total, 0)} Kilometer gesammelt.</p>
    {#if artRun}
      <svg class="art" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
        <path class="draw" pathLength="1" d={normD(artRun, 100, 8)} fill="none" stroke="#1a0b4d" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
    {/if}
    <div class="pts">{#each pts as p}<span class="pt">{p}</span>{/each}</div>
    <div class="ft"><span>{de(total, 0)} km</span><span>{R.length} Läufe</span><span>{de(movH, 0)} h</span></div>
  </div>
</section>
