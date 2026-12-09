// Die vier Schuh-Phasen des Jahres bestimmen Farben und Stimmung der Geschichte.
// a = Adidas schwarz-weiß (Jan–Mär), v = Nike neongelb-weiß (Apr–Jun), p = Nike pink (Jul–Sep), w = Nike weiß (Okt–Dez)
export const ERAS = {
  a: { id: 'a', name: 'Schwarz-Weiß', brand: 'Adidas', months: [0, 1, 2], span: 'Januar bis März', bg: '#0B0B0B', fg: '#F4F4F1', acc: '#FFFFFF', shoe: { su: '#F4F4F1', ss: '#FFFFFF', sa: '#0B0B0B' } },
  v: { id: 'v', name: 'Neongelb', brand: 'Nike', months: [3, 4, 5], span: 'April bis Juni', bg: '#D7FF1F', fg: '#0B0B0B', acc: '#FF5A2E', shoe: { su: '#FFFFFF', ss: '#D7FF1F', sa: '#FF5A2E' } },
  p: { id: 'p', name: 'Pink', brand: 'Nike', months: [6, 7, 8], span: 'Juli bis September', bg: '#FF3D81', fg: '#0B0B0B', acc: '#FFFFFF', shoe: { su: '#FF3D81', ss: '#FFB3CD', sa: '#0B0B0B' } },
  w: { id: 'w', name: 'Weiß', brand: 'Nike', months: [9, 10, 11], span: 'Oktober bis Dezember', bg: '#3B2A6B', fg: '#F6F3EC', acc: '#F7C48C', shoe: { su: '#F6F3EC', ss: '#D9B8A0', sa: '#3B2A6B' } }
};
// Screen-Index (0 = S01) -> Phase
const E = 'aaaa' + 'vvvvv' + 'pppp' + 'ww' + 'wwwww';
export const eraOf = (i) => ERAS[E[Math.max(0, Math.min(19, i))]];
// Farbthema je Screen (Wechsel hell/dunkel für den Wrapped-Rhythmus)
export const THEME = ['a2', 'a1', 'a2', 'a1', 'v1', 'v2', 'v1', 'v2', 'v1', 'p1', 'p2', 'p1', 'p3', 'w1', 'w2', 'a2', 'w1', 'v1', 'a2', 'w2'];
export const eraOfMonth = (m) => Object.values(ERAS).find((e) => e.months.includes(m));

/** Schuh als SVG-Zeichnung (eigene Illustration, kein Markenlogo). vars=true: Farben per CSS-Variable (animierbar). */
export function shoeSvg(c, vars = false, cls = '') {
  const f = (k, hex) => (vars ? `style="fill:var(--${k})"` : `fill="${hex}"`);
  const s = (k, hex) => (vars ? `style="stroke:var(--${k})"` : `stroke="${hex}"`);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 110" class="${cls}" aria-hidden="true">
  <g stroke="#0B0B0B" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">
    <path d="M10 78 C8 66 18 60 34 58 L150 50 C176 48 194 58 192 76 C191 88 180 94 164 94 L38 96 C20 97 11 90 10 78Z" ${f('ss', c.ss)}/>
    <path d="M30 60 C24 44 28 24 48 16 C58 12 70 12 76 14 C84 26 100 30 118 36 C146 44 172 50 188 62 C172 56 160 52 150 52 L34 60Z" ${f('su', c.su)}/>
    <path d="M40 54 C80 52 120 46 154 52" fill="none" stroke-width="6" ${s('sa', c.sa)}/>
    <path d="M84 24 l8 8 M96 28 l8 8 M108 32 l8 8" fill="none" stroke-width="3"/>
    <path d="M24 84 C60 88 130 86 184 80" fill="none" stroke-width="2.5" opacity=".35"/>
  </g></svg>`;
}
