<script>
  import { rv } from './actions.js';
  import { THEME } from './era.js';

  // Ein Bildschirm der Geschichte: Farbwelt folgt der Schuh-Phase (era.js), dazu Kapitelname und Nummer.
  let { n, theme, act = '', asof, id, children } = $props();
  const th = $derived(theme ?? THEME[n - 1]);
</script>

<section class="scr th-{th}" {id} data-asof={asof}>
  <div class="top">
    <div class="k rv" use:rv>{act}</div>
    <div class="sn" aria-hidden="true">{String(n).padStart(2, '0')} / 20</div>
  </div>
  {@render children()}
</section>
