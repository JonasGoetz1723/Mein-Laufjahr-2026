<script>
  import { rv } from './actions.js';

  // Ein Bildschirm der Geschichte: Farbwelt, Aktname, laufende Nummer und das Datum,
  // bis zu dem der Kilometerzähler am Rand mitzählt (data-asof).
  let { n, theme = 'dark', act = '', asof, id, children } = $props();
</script>

<section class="scr th-{theme}" {id} data-asof={asof}>
  <div class="top">
    <div class="k rv" use:rv>{act}</div>
    <div class="sn mono" aria-hidden="true">{String(n).padStart(2, '0')} / 20</div>
  </div>
  {@render children()}
</section>
