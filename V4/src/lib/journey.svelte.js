// Gemeinsamer Zustand der Heldenreise: aktueller Screen, gesammelte Karten, Sprechblase des Helden, Hinweis-Banner.
export const jr = $state({ active: 0, tusche: false, got: {}, say: null, toast: null });

let tSay, tToast;
export function say(text, ms = 4300) {
  jr.say = text;
  clearTimeout(tSay);
  tSay = setTimeout(() => (jr.say = null), ms);
}
export function pop(title, text, kind = 'card') {
  jr.toast = { title, text, kind, k: Math.random() };
  clearTimeout(tToast);
  tToast = setTimeout(() => (jr.toast = null), 3600);
}

export const QUIPS = [
  'Ich bin Käpt’n Kilometer! Komm mit auf meine Reise durch 2026.',
  'Jeder Held hat eine Origin-Story. Meine hat fünf Kilometer.',
  'Hier verschwindet der Held kurz aus dem Bild. Das gehört zur Reise.',
  'Und zurück bin ich! Mit Rückenwind.',
  'Zweistellig! Das nächste Level ist nah.',
  'Nicht nur Läufe zählen. Jeder Schritt zählt.',
  'Mai: Mein Mentor heißt Tempo.',
  'Juni! Meine Superkraft erwacht.',
  'Das Herz ist der Motor. Schau dir die Kurve an.',
  'Hitze? Kein Problem. Naja, fast.',
  'Neue Distanz, neue Kräfte. Freigeschaltet!',
  'Der Endgegner-Lauf. Über 21 Kilometer am Stück!',
  'Weißt du noch, wo ich angefangen habe?',
  'Auch Helden brauchen ruhigere Kapitel.',
  'Acht Tage am Stück. Das ist das Comeback!',
  'Scrolle weiter: Gleich ziehen alle 100 Läufe vorbei.',
  'Wie weit ist das eigentlich? Klick dich durch die Tabs!',
  'Das bin ich als Läufer: mein Heldenprofil.',
  'Mein Geheimlabor: Apple Health. Kannst du meinen Schritt halten?',
  'Das war’s! Zeig deinen Tipp, sammle Karten, bau dein Cover.'
];
export const CLICK_QUIPS = [
  'Au! Nicht kitzeln, ich bin im Training.',
  'Wusstest du? Ich laufe im Schnitt 6:31 pro Kilometer.',
  'Mein Umhang ist aerodynamisch. Angeblich.',
  'Klick irgendwo anders hin. Das macht Krach!',
  'Noch 100 Meter. Immer noch 100 Meter. Immer.',
  'Ich brauche keine Energie-Riegel. Nur Rückenwind.'
];
