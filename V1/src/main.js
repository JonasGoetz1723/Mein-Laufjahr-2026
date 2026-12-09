import './app.css';
import { mount } from 'svelte';
import App from './App.svelte';

document.documentElement.lang = 'de';
const target = document.getElementById('app');

fetch(import.meta.env.BASE_URL + 'data.json')
  .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
  .then((J) => {
    document.documentElement.classList.add('js');
    mount(App, { target, props: { J } });
  })
  .catch(() => {
    target.innerHTML = '<p style="padding:24px;color:#fff">Die Daten konnten nicht geladen werden.</p>';
  });
