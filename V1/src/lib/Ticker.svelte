<script>
  let { items, bg, fg, reverse = false } = $props();
  const t = $derived(items.join('  ★  ').toUpperCase() + '  ★  ');
</script>

<div class="mqw" class:rev={reverse} style="--mb:{bg};--mf:{fg}" aria-hidden="true">
  <div class="mq"><div>{t}{t}</div></div>
</div>
