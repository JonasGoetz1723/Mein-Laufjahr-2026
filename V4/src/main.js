import '@fontsource/bangers/latin-400.css';
import '@fontsource/comic-neue/latin-400.css';
import '@fontsource/comic-neue/latin-700.css';
import '@fontsource/space-mono/latin-700.css';
import './app.css';
import { mount } from 'svelte';
import App from './App.svelte';

document.documentElement.lang = 'de';
const target = document.getElementById('app');
const base = import.meta.env.BASE_URL;
const load = (f) => fetch(base + f).then((r) => { if (!r.ok) throw new Error(f + ' ' + r.status); return r.json(); });

// Beide Datenquellen werden zur Laufzeit geladen, die Seite selbst enthält keine Zahlen.
Promise.all([load('data.json'), load('health.json')])
  .then(([J, H]) => {
    document.documentElement.classList.add('js');
    mount(App, { target, props: { J, H } });
  })
  .catch(() => {
    target.innerHTML = '<p style="padding:24px;color:#fff">Die Daten konnten nicht geladen werden.</p>';
  });
