<script>
  import RouteMini from './RouteMini.svelte';
  import Splits from './Splits.svelte';
  import { de, fd, fp, hm, pace } from './util.js';
  let { r } = $props();
</script>

<RouteMini {r} size={110} />
<b>{r.n}</b><br>
<span class="mut">{fd(r)}, {hm(r.hh)} Uhr · {r.indoor ? 'Laufband' : 'draußen'}</span><br>
{de(r.km)} km · {fp(pace(r))} min/km · {r.asc} Hm{r.t != null ? ' · ' + de(r.t, 0) + ' °C' : ''}{r.cad ? ' · ' + r.cad + ' Schritte/min' : ''}
<Splits {r} />
