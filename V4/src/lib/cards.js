import { de, fd, dlong } from './util.js';

/** Heldenkarten: je Screen eine Karte mit einer Zahl aus den echten Daten. */
export function CARDS(D) {
  const { R, first, total, peak, topDay, M, vMax, hottest, best, mech, milestones } = D;
  let gap = 0;
  for (let i = 1; i < R.length; i++) gap = Math.max(gap, R[i].day - R[i - 1].day);
  const m100 = milestones[0].run;
  return [
    { id: 'c1', screen: 1, rank: 'Origin', title: 'Der erste Schritt', big: de(first.km, 1) + ' km', txt: `Lauf Nr. 1 am ${fd(first)}. Hier fing alles an.` },
    { id: 'c2', screen: 2, rank: 'Prüfung', title: 'Der Stillstand', big: gap + ' Tage', txt: 'Die längste Pause zwischen zwei Läufen. Auch das gehört zur Reise.' },
    { id: 'c3', screen: 3, rank: 'Comeback', title: 'Die Rückkehr', big: de(M[2].km, 0) + ' km', txt: `Im März liefen ${M[2].n} Läufe die Reise wieder an.` },
    { id: 'c4', screen: 4, rank: 'Meilenstein', title: 'Die ersten 100', big: fd(m100), txt: 'Am Tag der ersten 100 Kilometer ging es richtig los.' },
    { id: 'c5', screen: 5, rank: 'Nebenheld', title: 'Schrittmeister', big: de(topDay.s, 0), txt: `Schritte an einem einzigen Tag (${fd({ da: +topDay.d.slice(8), mo: +topDay.d.slice(5, 7) - 1 })}).` },
    { id: 'c6', screen: 7, rank: 'Kraft', title: 'Kraftmonat Juni', big: de(M[5].km, 0) + ' km', txt: 'Der stärkste Monat des Jahres bei der Distanz.' },
    { id: 'c7', screen: 8, rank: 'Motor', title: 'Herzkraft', big: de(vMax.v, 1), txt: 'Höchster VO2max-Wert des Jahres (ml/kg/min), laut Apple Watch geschätzt.' },
    { id: 'c8', screen: 9, rank: 'Feuer', title: 'Hitzeschild', big: de(hottest.t, 1) + ' °C', txt: `Der heißeste Lauf, ${de(hottest.km, 1)} km, am ${fd(hottest)}.` },
    { id: 'c9', screen: 11, rank: 'Boss', title: 'Der Endgegner', big: de(peak.km, 2) + ' km', txt: `Halbmarathon-Distanz am ${fd(peak)}. Der längste Lauf des Jahres.` },
    { id: 'c10', screen: 13, rank: 'Ausdauer', title: 'Der stille Monat', big: M[10].n + ' Läufe', txt: 'Im November lief es leiser. Fortschritt ist keine Gerade.' },
    { id: 'c11', screen: 14, rank: 'Serie', title: 'Serienheld', big: best.n + ' Tage', txt: 'Acht Tage in Folge, ohne einen Tag Pause.' },
    { id: 'c12', screen: 15, rank: 'Legende', title: 'Die Hundert', big: R.length + ' Läufe', txt: 'Aus einem Lauf wurden hundert.' },
    { id: 'c13', screen: 18, rank: 'Labor', title: 'Bodenhaftung', big: de(mech['Bodenkontaktzeit'].mean, 0) + ' ms', txt: 'Mittlere Bodenkontaktzeit pro Schritt, gemessen von der Uhr.' },
    { id: 'c14', screen: 19, rank: 'Finale', title: 'Kilometer-Legende', big: de(total, 0) + ' km', txt: 'Die große Zahl des Jahres 2026.' }
  ];
}
