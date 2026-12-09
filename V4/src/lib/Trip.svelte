<script>
  import { seen } from './actions.js';
  import { de } from './util.js';

  // Reise-Leiste: wie weit ist eine Strecke im Vergleich zur Luftlinie ab München?
  // legs = 2 bedeutet "hin und zurück".
  let { km, to, ref, legs = 1, verb = 'zu Fuß' } = $props();
  let on = $state(false);
  const total = $derived(ref * legs);
  const pct = $derived(Math.min(100, (km / total) * 100));
</script>

<div class="trip" use:seen={() => (on = true)}>
  <div class="trip-ends mono"><span>München</span><span>{to}{legs === 2 ? ' und zurück' : ''}</span></div>
  <div class="trip-track">
    <i style="width:{on ? pct : 0}%"></i>
    {#if legs === 2}<b style="left:50%"></b>{/if}
  </div>
  <p class="note">{de(km)} km {verb} · Luftlinie München–{to}: {de(ref, 0)} km{legs === 2 ? ' (hin und zurück ' + de(total, 0) + ' km)' : ''}</p>
</div>
