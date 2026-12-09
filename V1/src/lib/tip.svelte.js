// Gemeinsamer Tooltip: ein Zustand, eine Svelte-Action (use:hov).
export const tip = $state({ t: '', x: 0, y: 0, on: false });

const show = (e, t) => {
  tip.t = t;
  tip.on = true;
  tip.x = Math.min(e.clientX + 12, innerWidth - 240);
  tip.y = e.clientY + 14;
};

/** use:hov={() => 'Text'} zeigt beim Überfahren/Antippen einen Tooltip. */
export function hov(node, fn) {
  const move = (e) => show(e, fn());
  const hide = () => { tip.on = false; };
  node.addEventListener('pointermove', move);
  node.addEventListener('pointerdown', move);
  node.addEventListener('pointerleave', hide);
  return {
    update(next) { fn = next; },
    destroy() {
      node.removeEventListener('pointermove', move);
      node.removeEventListener('pointerdown', move);
      node.removeEventListener('pointerleave', hide);
    }
  };
}
