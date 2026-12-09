<script>
  import { tip } from './tip.svelte.js';
</script>

<div id="tip" style:opacity={tip.on ? 1 : 0} style:left="{tip.x}px" style:top="{tip.y}px">{tip.t}</div>
