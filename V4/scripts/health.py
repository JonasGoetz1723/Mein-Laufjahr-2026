"""Apple-Health-Export (drei CSV-Dateien) -> public/health.json

Aufruf:  python3 scripts/health.py <ordner-mit-den-csv-dateien>
Veröffentlicht werden nur Tageswerte und Aggregate. Einzelmessungen (Puls-Zeitreihen usw.),
Gewicht und BMI bleiben bewusst draußen.
"""
import sys, os, json
import pandas as pd

SRC = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), 'health')
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'health.json')
CUTOFF = pd.Timestamp('2026-12-08')  # letzter abgeschlossener Tag

def rd(name, **kw):
    return pd.read_csv(os.path.join(SRC, name), sep=';', encoding='utf-8-sig', **kw)

# ---- Tageswerte ------------------------------------------------------------
t = rd('tageswerte_2026.csv', decimal=',')
t['Datum'] = pd.to_datetime(t['Datum'])
t = t[t['Datum'] <= CUTOFF].reset_index(drop=True)
cols = {
    'Schritte': 's', 'Distanz Gehen/Laufen (km)': 'w', 'Distanz Radfahren (km)': 'b', 'Etagen': 'f',
    'Aktive Energie (kcal)': 'e', 'Trainingsminuten': 't', 'Stehminuten': 'st', 'Tageslicht (min)': 'dl',
    'Puls Ø (bpm)': 'hr', 'Ruhepuls (bpm)': 'rhr', 'Gehpuls Ø (bpm)': 'whr', 'HRV SDNN Ø (ms)': 'hrv',
    'VO2max (ml/kg·min)': 'vo2', 'Gehgeschwindigkeit Ø (km/h)': 'ws', 'Schrittlänge Gehen Ø (cm)': 'sl',
}
days = []
for _, r in t.iterrows():
    d = {'d': r['Datum'].strftime('%Y-%m-%d')}
    for k, v in cols.items():
        x = r[k]
        d[v] = None if pd.isna(x) else (int(x) if float(x).is_integer() else round(float(x), 2))
    days.append(d)

# ---- Workouts --------------------------------------------------------------
w = rd('workouts_2026.csv', decimal=',')
w['Start'] = pd.to_datetime(w['Start'])
w = w[w['Start'] <= CUTOFF + pd.Timedelta(days=1)]
workouts = [
    {'t': r['Typ'], 'd': r['Start'].strftime('%Y-%m-%d'), 'min': round(float(r['Dauer (min)']), 1),
     'km': None if pd.isna(r['Distanz (km)']) else round(float(r['Distanz (km)']), 2)}
    for _, r in w.iterrows()
]
run_hr = w[(w['Typ'] == 'Laufen')]['Puls Ø (bpm)'].dropna()

# ---- Einzelmessungen: nur Mittelwerte ---------------------------------------
e = rd('einzelmessungen_2026.csv', usecols=['Messgröße', 'Start', 'Wert'])
e['Start'] = pd.to_datetime(e['Start'])
e = e[e['Start'] <= CUTOFF + pd.Timedelta(days=1)]
e['Wert'] = pd.to_numeric(e['Wert'], errors='coerce')
def mean_of(name):
    s = e[e['Messgröße'] == name]['Wert'].dropna()
    return {'mean': round(float(s.mean()), 2), 'n': int(len(s))} if len(s) else None
mech = {k: mean_of(k) for k in ['Schrittlänge Laufen', 'Bodenkontaktzeit', 'Vertikale Bewegung', 'Laufleistung',
                                'Laufgeschwindigkeit', 'Herzfrequenzerholung 1 Min']}
mech['Trainingspuls Läufe'] = {'mean': round(float(run_hr.mean()), 1), 'n': int(len(run_hr))}

out = {'cutoff': CUTOFF.strftime('%Y-%m-%d'), 'days': days, 'workouts': workouts, 'mech': mech}
json.dump(out, open(OUT, 'w'), ensure_ascii=False, separators=(',', ':'))
print('Tage', len(days), 'Workouts', len(workouts), 'Bytes', os.path.getsize(OUT))
print(json.dumps(mech, ensure_ascii=False))
