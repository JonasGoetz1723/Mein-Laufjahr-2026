<script>
  import { getContext } from 'svelte';
  import { rv, seen } from '../lib/actions.js';
  import Screen from '../lib/Screen.svelte';
  import Count from '../lib/Count.svelte';
    import Shelf from '../lib/Shelf.svelte';
  import Cover from '../lib/Cover.svelte';
  import { game } from '../lib/game.svelte.js';
  import { RM, de, MONF, fp } from '../lib/util.js';

  const { days, hTot, stepsRunDays, topDay, M, total, R, last, first } = getContext('D');
  const runShare = Math.round((stepsRunDays / hTot.steps) * 100);
  const d10 = days.filter((d) => d.s >= 10000).length, d20 = days.filter((d) => d.s >= 20000).length;
  const topM = M.reduce((a, b) => (b.steps > a.steps ? b : a));
  let on = $state(false);

  const HEAD = ['Der erste Schritt', 'Trotzdem in Bewegung', 'Zurück auf Kurs', 'Zweistellig', 'Möge das Tempo mit mir sein', 'Der Gipfel der Menge',
    'Ein Sommer voller Schritte', 'Auf Distanz', 'Der große Moment', 'Eine andere Art von Bewegung', 'Die leisen Kilometer', 'Das Comeback'];
  let sel = $state(0);
  const m = $derived(M[sel]);
  const diff = $derived(Math.abs(game.guess - total));
  const pctOff = $derived(Math.round((diff / total) * 100));
  const up = () => scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' });
</script>

<Screen n={20} act="Finale · Das ganze Jahr" asof="2026-12-08" id="finale">
  <p class="mono hl rv" use:rv style="margin:0">Die größte Zahl des Jahres</p>
  <p class="big rv" use:rv style="font-size:clamp(3.6rem,17vw,11rem)"><Count to={hTot.steps} dur={2400} /></p>
  <p class="hd m rv" use:rv>Schritte. Einer nach dem anderen.</p>
  <div use:seen={() => (on = true)} class="rv" use:rv>
    <div class="split2" role="img" aria-label="{runShare} Prozent der Schritte an Lauftagen, {100 - runShare} Prozent an anderen Tagen">
      <i style="width:{on ? runShare : 0}%"></i><b style="width:{on ? 100 - runShare : 0}%"></b>
    </div>
    <div class="row mono" style="justify-content:space-between;font-size:.8rem"><span class="hl">{runShare} % an Lauftagen</span><span>{100 - runShare} % an anderen Tagen</span></div>
  </div>
  <p class="rv" use:rv>Rund {100 - runShare} % aller Schritte entstanden an Tagen ohne aufgezeichneten Strava-Lauf. Die Laufreise ist nur ein Teil meiner Bewegungsgeschichte.</p>
  <div class="kv rv" use:rv>
    <div><strong>{de(hTot.avgSteps, 0)}</strong><small>Ø Schritte pro Tag</small></div>
    <div><strong>{d10}</strong><small>Tage mit mindestens 10.000 Schritten</small></div>
    <div><strong>{d20}</strong><small>Tage mit mindestens 20.000</small></div>
    <div><strong>{de(topDay.s, 0)}</strong><small>Tageshöchstwert</small></div>
    <div><strong>{MONF[topM.m]}</strong><small>stärkster Monat · {de(topM.steps, 0)}</small></div>
  </div>

  <hr class="hr">
  <div class="guess card rv" use:rv>
    {#if game.touched}
      Du hattest <b>{game.guess} km</b> getippt. Tatsächlich waren es <b class="hl">{de(total, 2)} km</b>, das ist {pctOff <= 3 ? 'fast eine Punktlandung' : 'eine Abweichung von ' + pctOff + ' %'}.
    {:else}
      Tatsächlich bin ich 2026 <b class="hl">{de(total, 2)} km</b> gelaufen. Hättest du getippt?
    {/if}
  </div>

  <div class="outro">
    <svg viewBox="0 0 800 60" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M-10 40 C 150 40, 200 10, 330 20 S 560 50, 810 14" fill="none" stroke="#FC5200" stroke-width="6" stroke-linecap="round" /></svg>
    <h2 class="hd rv" use:rv>{R.length} Läufe.<br>{de(total, 0)} Kilometer.<br>Eine Reise.</h2>
    <p class="sub rv" use:rv>Die Ziellinie ist nur eine weitere Startlinie. Fortsetzung folgt · 2027</p>
  </div>

  <hr class="hr" id="explore">
  <h3 class="hd m rv" use:rv>Entdecke<br>mein Jahr.</h3>
  <p class="rv" use:rv>Zwölf Monate, zwölf Geschichten. Wähle einen Monat.</p>
  <div class="chips rv" use:rv role="tablist">
    {#each MONF as mf, i}<button class="chip" role="tab" aria-selected={sel === i} class:on={sel === i} onclick={() => (sel = i)}>{mf.slice(0, 3)}</button>{/each}
  </div>
  {#key sel}
    <div class="card month">
      <p class="mono hl" style="margin:0">{MONF[sel].toUpperCase()}{sel === 11 ? ' · BIS 8.12.' : ''}</p>
      <h4 class="hd m" style="margin:.1em 0 .3em">{HEAD[sel]}</h4>
      <div class="kv">
        <div><strong>{m.n}</strong><small>{m.n === 1 ? "Lauf" : "Läufe"}</small></div>
        <div><strong>{de(m.km, 2)} km</strong><small>Laufdistanz</small></div>
        <div><strong>{m.pace && m.n >= 2 ? fp(m.pace) : '–'}</strong><small>Ø Pace (min/km){m.n === 1 ? ', bei einem Lauf nicht aussagekräftig' : ''}</small></div>
        <div><strong>{de(m.steps, 0)}</strong><small>Schritte</small></div>
        <div><strong>{de(m.walk, 2)} km</strong><small>Gehen und Laufen</small></div>
        <div><strong>{de(m.stepsPerDay, 0)}</strong><small>Ø Schritte pro Tag</small></div>
        <div><strong>{de(m.bike, 2)} km</strong><small>Radfahren</small></div>
        <div><strong>{de(m.floors, 0)}</strong><small>Etagen</small></div>
        <div><strong>{de(m.train, 0)}</strong><small>Trainingsminuten</small></div>
        <div><strong>{de(m.kcal, 0)}</strong><small>aktive Energie (kcal)</small></div>
        <div><strong>{de(m.stand, 0)}</strong><small>Stehminuten</small></div>
        <div><strong>{de(m.daylight, 0)}</strong><small>Minuten Tageslicht</small></div>
        <div><strong>{de(m.laps, 0)}</strong><small>Stadionrunden zu Fuß</small></div>
      </div>
      <div class="row" style="justify-content:space-between;margin-top:12px">
        <button class="chip" disabled={sel === 0} onclick={() => (sel = Math.max(0, sel - 1))}>← Zurück</button>
        <button class="chip" disabled={sel === 11} onclick={() => (sel = Math.min(11, sel + 1))}>Weiter →</button>
      </div>
    </div>
  {/key}
  <hr class="hr">
  <h3 class="hd m rv" use:rv>Vier Paar.<br>Vier Farben.</h3>
  <p class="rv" use:rv>Dein Laufjahr hatte vier Farbwelten. Wähle ein Paar.</p>
  <Shelf />
  <hr class="hr">
  <h3 class="hd m rv" use:rv>Dein<br>Poster.</h3>
  <p class="rv" use:rv>Aus 100 Läufen wird ein Poster. Gib ihm einen Titel, wähle ein Paar und speichere es.</p>
  <Cover />
  <div class="row" style="margin-top:24px"><button onclick={up}>Nochmal von vorn ↑</button></div>
  <p class="note" style="margin-top:26px">
    Daten: Strava-Export ({R.length} Läufe vom 3. Januar bis {last.da}. Dezember, aus FIT-Dateien und Aktivitätsliste) und Apple Health (Tageswerte, Workouts, Mittelwerte aus Einzelmessungen), Stand {days.length} abgeschlossene Tage bis zum 8. Dezember 2026. Uhrzeiten in deutscher Ortszeit.
    Schritt- und Distanzsummen stammen aus Apple-Health-Tageswerten, mehrere Quellen (iPhone, Apple Watch) können sich überschneiden. Fehlende Messwerte sind nicht null. Von den Routen sind Start und Ende (je 500 m) entfernt.
    Strava-Laufzeit ist Bewegungszeit ohne Pausen. Das Jahr ist noch nicht vorbei, der Dezember ist ein Teilmonat.
  </p>
</Screen>

<style>
  .split2{display:flex;height:14px;border-radius:99px;overflow:hidden;background:var(--line);margin-top:8px}
  .split2 i{background:var(--acc);display:block;transition:width 1.6s cubic-bezier(.2,.8,.2,1)}
  .split2 b{background:var(--fg);display:block;opacity:.8;transition:width 1.6s cubic-bezier(.2,.8,.2,1)}
  .outro{margin:2.5rem 0 1rem;position:relative}
  .outro svg{width:100%;height:60px;margin-bottom:1rem}
  .outro svg path{stroke-dasharray:1;stroke-dashoffset:1;animation:dr 3s .2s ease-out forwards}
  @keyframes dr{to{stroke-dashoffset:0}}
  .month{animation:up .4s both}
  @keyframes up{from{opacity:0;transform:translateY(12px)}}
  .chip:disabled{opacity:.35;cursor:default}
  @media (prefers-reduced-motion:reduce){.split2 i,.split2 b{transition:none}.outro svg path{animation:none;stroke-dashoffset:0}.month{animation:none}}
</style>
