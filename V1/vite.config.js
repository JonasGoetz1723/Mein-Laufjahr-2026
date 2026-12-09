import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';

// base './' lässt das Build-Ergebnis unter jedem Pfad laufen
// (GitHub Pages unter /repo-name/, lokal, Netlify usw.).
export default defineConfig({
  base: './',
  plugins: [svelte()]
});
