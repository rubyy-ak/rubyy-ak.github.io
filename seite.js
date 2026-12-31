{
const $ = id => document.getElementById(id);
const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
const euro = n => sprache === 'en' ? '€' + n.toLocaleString('en-GB') : n.toLocaleString('de-DE') + ' €';
const klemme = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

// Bildschirm im Einstieg: Lieferant, Rechnungsbetrag, zu viel berechnet, Ergebnis (Beispieldaten)
const RECHNUNGEN = [
  ['Nordlicht Büro', 3735, 100, 'Preis weicht ab'],
  ['Kabelwerk Süd', 540, 0, 'In Ordnung'],
  ['Kabelwerk Süd', 450, 90, 'Menge zu hoch'],
  ['Papier Krause', 798, 399, 'Doppelt berechnet'],
  ['Technik Plus', 9992, 2498, 'Nicht geliefert'],
  ['Technik Plus', 636, 636, 'Bestellung fehlt'],
];
let gezeigt = 0;
const rechnungen = n => {
  gezeigt = n;
  $('zeilen').innerHTML = RECHNUNGEN.map(([wer, betrag, zuviel, text], i) => {
    const art = i < n ? (zuviel ? 'falsch' : 'gut') : i === n ? 'jetzt' : 'offen';
    return `<div class="zeile ${art}"><b>${wer}</b><span>${T(i < n ? text : i === n ? 'wird geprüft' : 'offen')}</span><span>${euro(i < n && zuviel ? zuviel : betrag)}</span></div>`;
  }).join('');
  $('summe').textContent = euro(RECHNUNGEN.slice(0, n).reduce((s, r) => s + r[2], 0));
  $('fort').textContent = sprache === 'en' ? `${n} of 6 checked` : `${n} von 6 geprüft`;
};

// Scrum-Board: Aufgaben wandern von Offen über In Arbeit nach Erledigt
const AUFGABEN = ['Kriterien festlegen', 'Systeme vergleichen', 'Nutzwertanalyse', 'Wirtschaftlichkeit', 'Empfehlung'];
const spalten = [...document.querySelectorAll('.spalten > div > div')];
const karten = AUFGABEN.map(t => Object.assign(document.createElement('div'), { className: 'karte', textContent: T(t) }));
const board = n => karten.forEach((k, i) => {
  const ziel = spalten[i < n ? 2 : i === n ? 1 : 0];
  if (k.parentNode !== ziel) ziel.append(k);
});

// Reise des MacBooks: x in vw, s Größe, d Drehung, je Szene
const ZIEL = [
  { x: 20.5, s: 1.04, d: -15 },
  { x: 20.5, s: .74, d: -11 },
  { x: -21, s: .74, d: 11 },
  { x: 21, s: .83, d: -12 },
  { x: -21, s: .83, d: 12 },
  { x: 21, s: .83, d: -12 },
];
const szenen = [...document.querySelectorAll('.szene')], schirme = [...$('schirm').children];
let blickX = 0, blickY = 0, zielX = 0, zielY = 0;
let aktiv = -1, takt = 0, auf = ruhig ? 1 : 0;
const wechsle = i => {
  if (i === aktiv) return;
  aktiv = i; takt = 0;
  $('reise').dataset.s = i;
  schirme.forEach((s, k) => s.classList.toggle('an', k === i));
  document.querySelectorAll('.handy').forEach(h => h.classList.toggle('an', Number(h.dataset.i) === i));
  rechnungen(ruhig ? 6 : 0); board(ruhig ? 5 : 0);
};
// Menü: Taste unter dem Bereich, der gerade im Bild ist
const links = [...document.querySelectorAll('.top nav a')], ziele = links.map(l => document.querySelector(l.hash));
let hier = -2;
const menue = neu => {
  const ende = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
  const i = ende ? links.length - 1 : ziele.findLastIndex(z => z.getBoundingClientRect().top < innerHeight * .45);
  if (i === hier && !neu) return;
  hier = i;
  links.forEach((l, k) => k === i ? l.setAttribute('aria-current', 'true') : l.removeAttribute('aria-current'));
  $('marke').classList.toggle('an', i >= 0);
  if (i < 0) return;
  $('marke').style.setProperty('--mx', links[i].offsetLeft + 'px');
  $('marke').style.setProperty('--mw', links[i].offsetWidth + 'px');
};
const stelle = () => {
  const schmal = innerWidth <= 860, linie = innerHeight * (schmal ? .62 : .5);
  const mitten = szenen.map(s => { const r = s.getBoundingClientRect(); return r.top + r.height / 2; });
  // Position zwischen zwei Szenen, mit Ruhephase um jede Szene
  let i = 0;
  while (i < mitten.length - 1 && mitten[i + 1] < linie) i++;
  const roh = i < mitten.length - 1 ? klemme((linie - mitten[i]) / (mitten[i + 1] - mitten[i])) : 0;
  const k = klemme((roh - .22) / .56), t = k * k * (3 - 2 * k);
  const a = ZIEL[i], b = ZIEL[Math.min(i + 1, ZIEL.length - 1)], m = n => a[n] + (b[n] - a[n]) * t;
  wechsle(t > .5 ? i + 1 : i);
  // Deckel: am Anfang auf, am Ende der Reise zu
  const rest = $('reise').getBoundingClientRect().bottom - (schmal ? $('mac').offsetHeight + 40 : innerHeight);
  const zu = ruhig ? 0 : 1 - klemme(rest / (innerHeight * (schmal ? .2 : .5)));
  const klapp = Math.max(zu, 1 - auf), neig = -13 - 17 * klapp - blickY * 4;
  $('deckel').style.transform = `rotateX(${9 - 98 * klapp}deg)`;
  $('mac').style.transform = schmal
    ? `rotateX(${neig}deg) rotateY(${m('d') * .5}deg)`
    : `translateX(${m('x')}vw) rotateX(${neig}deg) rotateY(${m('d') + blickX * 7}deg) scale(${m('s')})`;
  $('mac').parentNode.style.setProperty('--lx', schmal ? '50%' : `${50 + m('x')}%`);
  menue();
  // Treppe im Werdegang baut sich auf
  const w = $('weg').getBoundingClientRect();
  $('weg').style.setProperty('--p', ruhig ? 1 : klemme((innerHeight * .92 - w.top) / (innerHeight * .5 + (schmal ? w.height * .6 : 0))));
};
let geplant = false;
const plane = () => { if (!geplant) { geplant = true; requestAnimationFrame(() => { geplant = false; stelle(); }); } };
addEventListener('scroll', plane, { passive: true });
addEventListener('resize', () => { plane(); menue(true); });
stelle();
document.fonts.ready.then(() => menue(true));

if (!ruhig) {
  // MacBook und Tastatur neigen sich weich zum Mauszeiger
  let folgt = false;
  const folge = () => {
    blickX += (zielX - blickX) * .09; blickY += (zielY - blickY) * .09;
    $('tastatur').style.setProperty('--bx', blickX); $('tastatur').style.setProperty('--by', blickY);
    stelle();
    folgt = Math.abs(zielX - blickX) + Math.abs(zielY - blickY) > .004;
    if (folgt) requestAnimationFrame(folge);
  };
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    zielX = e.clientX / innerWidth * 2 - 1; zielY = e.clientY / innerHeight * 2 - 1;
    if (!folgt) { folgt = true; requestAnimationFrame(folge); }
  }, { passive: true });
  const start = performance.now();
  const oeffne = t => { const x = klemme((t - start - 250) / 1300); auf = 1 - (1 - x) ** 3; stelle(); if (x < 1) requestAnimationFrame(oeffne); };
  requestAnimationFrame(oeffne);
  setInterval(() => {
    takt = takt >= 11 ? 0 : takt + 1;
    if (aktiv === 0 && takt <= 6) rechnungen(takt);
    if (aktiv === 5 && takt <= 5) board(takt);
  }, 1100);
}

// Kenntnisse: Taste -> Projekt (a Aurea, r Rechnungsprüfer, s Stundenzettel, n NGO-Shield, m Scrum-Projekt, b Bürojob)
const WO = {
  a: ['Java', 'JavaScript', 'HTML', 'CSS', 'OOP', 'SQL', 'Spring Boot', 'Vue.js', 'PostgreSQL', 'JUnit', 'Vitest', 'Git', 'GitHub', 'GitHub Actions', 'Docker', 'Render'],
  r: ['Java', 'TypeScript', 'HTML', 'CSS', 'OOP', 'Spring Boot', 'Vue.js', 'JavaFX', 'JUnit', 'Vitest', 'Git', 'GitHub', 'GitHub Actions', 'Claude Code'],
  s: ['Java', 'JavaScript', 'HTML', 'CSS', 'OOP', 'SQL', 'Spring Boot', 'JavaFX', 'JUnit', 'Git', 'GitHub', 'GitHub Actions', 'Claude Code'],
  n: ['HTML', 'Bedrohungsanalyse'],
  m: ['Scrum', 'Jira', 'Nutzwertanalyse', 'Wirtschaftlichkeitsrechnung'],
  b: ['Excel', 'Word', 'Buchführung'],
};
const NAME = { a: 'Aurea', r: 'Rechnungsprüfer', s: 'Stundenzettel', n: 'NGO-Shield', m: 'Scrum-Projekt', b: 'Bürojob' };
const START = $('anzeige').textContent;
let letzte = null;
const filter = [...document.querySelectorAll('.filter button')], tasten = [...document.querySelectorAll('.reihe button')];
const liste = w => new Intl.ListFormat(sprache === 'en' ? 'en-GB' : 'de').format(w.map(T));
const zeige = (text, an, f) => {
  $('anzeige').textContent = text;
  filter.forEach(k => k.setAttribute('aria-pressed', k.dataset.f === f));
  $('tastatur').classList.toggle('wahl', an.length > 0);
  tasten.forEach(t => t.classList.toggle('ja', an.includes(t.dataset.k)));
};
filter.forEach(k => k.addEventListener('click', () => {
  const f = k.dataset.f;
  letzte = () => zeige(f ? `${T(NAME[f])}: ${liste(WO[f])}` : T(START), f ? WO[f] : [], f);
  letzte();
}));
tasten.forEach(t => t.addEventListener('click', () => {
  const k = t.dataset.k, wo = Object.keys(WO).filter(f => WO[f].includes(k)).map(f => NAME[f]);
  letzte = () => {
    const stufe = t.querySelector('small')?.textContent, bereich = t.closest('.reihe').querySelector('h3').textContent, en = sprache === 'en';
    zeige(`${T(k)}: ${wo.length ? (en ? 'used in ' : 'eingesetzt in ') + liste(wo) : stufe || (en ? 'part of ' : 'Bereich ') + bereich}`, [k], null);
  };
  letzte();
}));
if (sprache === 'en') $('anzeige').textContent = T(START);
addEventListener('sprache', () => {
  rechnungen(gezeigt);
  karten.forEach((k, i) => { k.textContent = T(AUFGABEN[i]); });
  letzte ? letzte() : $('anzeige').textContent = T(START);
  menue(true); plane();
});
}
