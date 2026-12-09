# Mein Laufjahr 2026

Interaktive Scroll-Story (Svelte 5 + Vite) über 100 Läufe, 715 Kilometer und ein Jahr Bewegung – auf Basis eines Strava-Exports und von Apple-Health-Daten. 20 Screens, nur Deutsch.

## Starten

```bash
npm install
npm run dev      # Entwicklung
npm run build    # Produktion -> dist/
```

## Aufbau

- `src/screens/S01…S20` – ein Screen pro Story-Kapitel
- `src/lib/story.js` – alle Kennzahlen werden hier im Browser aus den Rohdaten berechnet
- `src/app.css` – Design-System (Themes, Typografie, Animationen)
- `public/data.json` – 100 Läufe inkl. gekürzter Routen (Strava)
- `public/health.json` – aggregierte Apple-Health-Werte (Tageswerte, Workouts, Laufmechanik)

## Daten neu erzeugen

```bash
pip install -r scripts/requirements.txt
# Strava-Export entpacken nach scripts/data/ (activities.csv + activities/*.fit.gz)
python3 scripts/extract.py
# Apple-Health-CSVs in einen Ordner entpacken
python3 scripts/health.py <ordner-mit-csvs>
```

## Online stellen (GitHub Pages)

Repository auf GitHub pushen, unter *Settings → Pages* die Quelle „GitHub Actions" wählen. Der Workflow `.github/workflows/deploy.yml` baut und veröffentlicht bei jedem Push auf `main`.

## Datenschutz

- Routen werden an Start und Ende um 500 m gekürzt (kein Wohnort erkennbar), trotzdem zeigen die Formen Laufstrecken – vor dem Veröffentlichen prüfen.
- Apple Health: nur aggregierte Werte; Gewicht/BMI sind bewusst nicht enthalten.
- Rohdaten-Exporte sind in `.gitignore` und werden nicht committet.
- Datenstand: 8. Dezember 2026.
