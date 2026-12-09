import pandas as pd, gzip, fitparse, json, math, bisect, re, sys
from zoneinfo import ZoneInfo

# Aufruf: python3 scripts/extract.py
# Erwartet den entpackten Strava-Export in scripts/data/ (activities.csv + activities/*.fit.gz)
# und schreibt public/data.json, die einzige Datenquelle der Web-App.
import os
B = os.path.dirname(os.path.abspath(__file__)) + os.sep
D = B + 'data/'
Z = ZoneInfo('Europe/Berlin')
TRIM = 500          # Meter am Anfang/Ende jeder Route werden entfernt (Privatsphaere)
SC = 180 / 2**31    # Semicircles -> Grad

df = pd.read_csv(D + 'activities.csv')
df['utc'] = pd.to_datetime(df['Aktivitätsdatum'], format='%d.%m.%Y, %H:%M:%S')
df = df[df['Aktivitätsart'] == 'Lauf']  # nur Läufe (der Export enthält auch Krafttraining)
df = df.sort_values('utc').reset_index(drop=True)
df['loc'] = df['utc'].dt.tz_localize('UTC').dt.tz_convert(Z)


def load(path):
    t, d, a, s, c, la, lo = [], [], [], [], [], [], []
    t0 = None
    for m in fitparse.FitFile(gzip.open(D + path)).get_messages('record'):
        v = m.get_values()
        ts = v['timestamp']
        t0 = t0 or ts
        t.append((ts - t0).total_seconds())
        d.append(v.get('distance') or 0.0)
        a.append(v.get('enhanced_altitude', v.get('altitude')))
        s.append(v.get('enhanced_speed', v.get('speed')) or 0.0)
        c.append(v.get('cadence') or 0)
        la.append(v.get('position_lat'))
        lo.append(v.get('position_long'))
    return t, d, a, s, c, la, lo


def classify(n):
    n = n.lower()
    if 'langer lauf' in n: return 'Langer Lauf'
    if 'dauerlauf' in n or 'nachmittag laufen' in n: return 'Dauerlauf'
    if re.search(r'wiederholung|intervall|400er|300er|8-4-2|gestückelte|fortlaufende', n): return 'Intervalle'
    return 'Tempo'


def plan_of(desc):
    f = str(desc).split('\r\n')[0]
    if 'Sport Schuster' in f: return 'Schuster'
    if f.startswith('Half Marathon'): return 'Half'
    if f.startswith('10k'): return '10k'
    return 'Plan'


runs, raw_routes = [], {}
for i, r in df.iterrows():
    t, d, a, s, c, la, lo = load(r['Dateiname'])
    n = len(t)
    # Bewegungszeit: Luecken > 3 s sind Pausen
    mt = [0.0]
    for k in range(1, n):
        mt.append(mt[-1] + min(t[k] - t[k - 1], 3))
    dm = []
    mx = 0
    for x in d:
        mx = max(mx, x); dm.append(mx)
    dtot = dm[-1]
    # Splits
    sp = []
    prev = 0.0
    for k in range(1, int(dtot // 1000) + 1):
        j = bisect.bisect_left(dm, k * 1000)
        if j == 0 or j >= n: break
        f = (k * 1000 - dm[j - 1]) / max(dm[j] - dm[j - 1], 1e-9)
        tk = mt[j - 1] + f * (mt[j] - mt[j - 1])
        sp.append(round((tk - prev) / 60, 2)); prev = tk
    # Ausreisser: Kilometer, die > 28 % schneller sind als der Median des Laufs, sind GPS-Spruenge
    nout = 0
    if len(sp) >= 4:
        med = sorted(sp)[len(sp) // 2]
        for k in range(len(sp)):
            if sp[k] < 0.78 * med or sp[k] < 3.5:
                sp[k] = None; nout += 1
    # Kadenz (Schritte/min = 2 x Zyklen)
    cc = [c[k] for k in range(n) if s[k] > 2.0 and c[k] > 0]
    cad = round(2 * sum(cc) / len(cc)) if len(cc) > 100 else None
    # Hoehenprofil
    av = [x for x in a if x is not None]
    prof = None
    if av and (max(av) - min(av)) > 0.5:
        last = av[0]; af = []
        for x in a:
            last = x if x is not None else last; af.append(last)
        prof = []
        for q in range(40):
            j = min(n - 1, bisect.bisect_left(dm, dtot * q / 39))
            w = af[max(0, j - 8): j + 9]
            prof.append(round(sum(w) / len(w), 1))
    # Route (GPS-Spruenge > 7 m/s werden verworfen, danach leicht geglaettet)
    gi0 = [k for k in range(n) if la[k] is not None and lo[k] is not None]
    indoor = len(gi0) < n * 0.5
    start = None
    jumps = 0
    gi = []
    if not indoor:
        lastk = None; rej = 0
        for k in gi0:
            if lastk is None:
                gi.append(k); lastk = k; continue
            dt_ = max(t[k] - t[lastk], 1)
            step = math.hypot((lo[k] - lo[lastk]) * SC * math.cos(math.radians(la[k] * SC)) * 111320, (la[k] - la[lastk]) * SC * 110540)
            if step / dt_ > 7 and rej < 10:
                jumps += 1; rej += 1; continue
            rej = 0; gi.append(k); lastk = k
        # gleitender Mittelwert ueber 5 akzeptierte Punkte
        sm = {}
        for q, k in enumerate(gi):
            w = gi[max(0, q - 2): q + 3]
            sm[k] = (sum(la[z] for z in w) / len(w), sum(lo[z] for z in w) / len(w))
        for k in gi:
            la[k], lo[k] = sm[k]
    if not indoor:
        start = (la[gi[0]] * SC, lo[gi[0]] * SC)
        keep = [k for k in gi if TRIM <= dm[k] <= dtot - TRIM]
        if len(keep) > 30 and dtot - 2 * TRIM >= 1500:
            sel = []; lastd = -1e9; step = (dtot - 2 * TRIM) / 150
            for k in keep:
                if dm[k] - lastd >= step:
                    sel.append(k); lastd = dm[k]
            pts = []
            for k in sel:
                w = [s[q] for q in range(max(0, k - 10), min(n, k + 11))]
                pts.append((la[k] * SC, lo[k] * SC, round(mt[k]), round(dm[k]), round(10 * sum(w) / len(w)), round(a[k]) if a[k] is not None else 0))
            raw_routes[i] = pts
    nm = r['Name der Aktivität'].replace(' with Runna ✅', '').strip()
    def g(k, sc=1.0):
        v = r[k]
        return None if pd.isna(v) else round(float(v) * sc, 2)
    srs = None if pd.isna(r['Sonnenaufgangszeit']) else pd.Timestamp(int(r['Sonnenaufgangszeit']), unit='s', tz='UTC').tz_convert(Z)
    sst = None if pd.isna(r['Sonnenuntergangszeit']) else pd.Timestamp(int(r['Sonnenuntergangszeit']), unit='s', tz='UTC').tz_convert(Z)
    runs.append(dict(
        i=i, d=r['loc'].strftime('%Y-%m-%dT%H:%M'), n=nm, ty=classify(nm), pl=plan_of(r['Aktivitätsbeschreibung']),
        km=round(r['Distanz.1'] / 1000, 4), mv=round(r['Bewegungszeit'] / 60, 3), el=round(r['Verstrichene Zeit.1'] / 60, 2),
        asc=round(float(r['Höhenzunahme'] or 0), 1), kcal=g('Kalorien'), t=g('Wetter: Temperatur'),
        hum=g('Luftfeuchtigkeit', 100), wind=g('Windgeschwindigkeit', 3.6), cloud=g('Wolkendecke', 100), uv=g('UV-Index'),
        moon=g('Mondphase'), sr=None if srs is None else round(srs.hour + srs.minute / 60, 2),
        ss=None if sst is None else round(sst.hour + sst.minute / 60, 2),
        indoor=bool(indoor), cad=cad, sp=sp, nout=nout, jmp=jumps, prof=prof, start=start))

# --- Auswaertslaeufe erkennen: Routen-Schwerpunkt > 8 km vom Median aller Schwerpunkte ---
def hav(a, b):
    p1, p2 = math.radians(a[0]), math.radians(b[0]); dl = math.radians(b[1] - a[1]); dp = p2 - p1
    h = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * 6371 * math.asin(math.sqrt(h))
cen = {i: (sum(p[0] for p in v) / len(v), sum(p[1] for p in v) / len(v)) for i, v in raw_routes.items()}
mla = sorted(c[0] for c in cen.values())[len(cen) // 2]; mlo = sorted(c[1] for c in cen.values())[len(cen) // 2]
away = {i for i, c in cen.items() if hav((mla, mlo), c) > 8}
for x in runs: x['away'] = x['i'] in away
homep = [p for i, v in raw_routes.items() if i not in away for p in v]
# --- globale Projektion (Meter relativ zum Schwerpunkt der Heimat-Routen; keine Koordinaten werden gespeichert) ---
la0 = sum(p[0] for p in homep) / len(homep); lo0 = sum(p[1] for p in homep) / len(homep)
cl = math.cos(math.radians(la0))
def proj(p): return ((p[1] - lo0) * cl * 111320, -(p[0] - la0) * 110540)
starts = [x['start'] for x in runs if x['start'] and not x['away']]
hs = (sum(s[0] for s in starts) / len(starts), sum(s[1] for s in starts) / len(starts))
for x in runs:
    rt = raw_routes.get(x['i'])
    if rt:
        xy = [proj(p) for p in rt]
        x['route'] = dict(x=[round(q[0]) for q in xy], y=[round(q[1]) for q in xy], t=[p[2] for p in rt], d=[p[3] for p in rt], v=[p[4] for p in rt], e=[p[5] for p in rt])
    else:
        x['route'] = None
    # Abstand der weitesten Stelle vom mittleren Startpunkt (nur Zahl wird gespeichert)
    if rt:
        x['far'] = round(max(math.hypot((p[1] - hs[1]) * cl * 111320, (p[0] - hs[0]) * 110540) for p in rt) / 1000, 2)
    x.pop('start', None)

# --- Raster-Analyse (100 m Zellen) ---
CELL = 100
seen = {}; nov = {}
order = [x for x in runs if x['route'] and not x['away']]
for x in order:
    R = x['route']; cells = set()
    for k in range(len(R['x']) - 1):
        x0, y0, x1, y1 = R['x'][k], R['y'][k], R['x'][k + 1], R['y'][k + 1]
        L = math.hypot(x1 - x0, y1 - y0)
        if L > 400: continue  # Luecken nicht verbinden
        m = max(1, int(L / 20))
        for q in range(m + 1):
            cells.add((math.floor((x0 + (x1 - x0) * q / m) / CELL), math.floor((y0 + (y1 - y0) * q / m) / CELL)))
    new = [c for c in cells if c not in seen]
    nov[x['i']] = round(100 * len(new) / max(1, len(cells)))
    x['new'] = nov[x['i']]
    for c in cells: seen[c] = seen.get(c, 0) + 1
cnt = [[c[0], c[1], v] for c, v in seen.items()]

# Luftlinie Muenchen-Berlin
mb = round(hav((48.1371, 11.5754), (52.52, 13.405)))

out = dict(runs=runs, cells=cnt, cell=CELL, mb=mb)
json.dump(out, open(B + '../public/data.json', 'w'), ensure_ascii=False, separators=(',', ':'))

# --- Zusammenfassung zum Lesen ---
import statistics as st
print('runs', len(runs), 'outdoor', sum(not x['indoor'] for x in runs), 'with route', len(order), 'indoor', sum(x['indoor'] for x in runs))
print('cells', len(cnt), 'area km2', len(cnt) * CELL * CELL / 1e6, 'maxcount', max(c[2] for c in cnt))
print('json bytes', len(json.dumps(out)))
print('mb', mb)
print('cad', [x['cad'] for x in runs if x['cad']][:20])
tot = {}
for x in runs:
    a = tot.setdefault(x['ty'], [0, 0, 0]); a[0] += 1; a[1] += x['km']; a[2] += x['mv']
for k, v in tot.items(): print(k, v[0], round(v[1]), 'pace', round(v[2] / v[1], 2))
print('novelty', [x['new'] for x in order])
print('far', sorted(x['far'] for x in order)[-3:])
print('away', [x['d'][:10] for x in runs if x['away']], 'jump runs', sum(1 for x in runs if x['jmp'] > 5), 'outlier km', sum(x['nout'] for x in runs), 'in runs', sum(1 for x in runs if x['nout']))
print('splits fastest', min((v, x['d']) for x in runs for v in x['sp'] if v))
def halves(sp):
    v = [q for q in sp if q]
    h = len(v) // 2
    return st.mean(v[:h]), st.mean(v[h:])
ok = [x for x in runs if len([q for q in x['sp'] if q]) >= 4]
neg = [x for x in ok if halves(x['sp'])[1] < halves(x['sp'])[0]]
print('negative splits', len(neg), 'of', len(ok))
print('far', sorted(x['far'] for x in order)[-3:], 'area km2', len(cnt) * CELL * CELL / 1e6)
print('indoor by month', {m: sum(1 for x in runs if x['indoor'] and x['d'][5:7] == m) for m in ['03','04','05','06','07','08','09','10','11']})
print('hours', round(sum(x['mv'] for x in runs) / 60, 1), 'elapsed', round(sum(x['el'] for x in runs) / 60, 1), 'kcal', sum(x['kcal'] or 0 for x in runs), 'asc', sum(x['asc'] for x in runs))
print('times', sorted(int(x['d'][11:13]) for x in runs))
