"use strict";

const MIN_SPIELER = 2;
const MAX_SPIELER = 10;
const SPEICHER = "schaetzmal-2"; // Nummer erhöhen, wenn alte Spielstände nicht mehr passen
const app = document.getElementById("app");

// Die sechs Kategorien der Fragen, zusammengefasst zu vier Knöpfen
const GRUPPEN = {
  "Alltag & Geld": ["Alltag & Kurioses", "Geld & Konsum"],
  "Welt & Körper": ["Welt & Wissen", "Mensch & Körper"],
  "Rekorde": ["Verrückte Rekorde"],
  "Party": ["Party & Erwachsene"],
};

// ---------- Spielstand ----------
// "phase" sagt, welcher Bildschirm gerade zu sehen ist.
let stand = {
  phase: "start",
  namen: ["", "", ""],
  runden: 10,
  trinken: true,
  stimme: "", // gewählte Vorlesestimme, leer = automatisch
  aus: [], // abgewählte Gruppen, leer = alle Fragen
  gespielt: [], // Fragen, die auf diesem Handy schon dran waren
  spiel: null,
};
let eingabe = "";      // was gerade getippt wird
let fehler = "";       // Hinweis auf der Startseite
let gesperrtBis = 0;   // schützt vor versehentlichem Doppeltippen

try {
  const alt = JSON.parse(localStorage.getItem(SPEICHER));
  if (alt) stand = { ...stand, ...alt };
} catch { /* ohne Speicher geht es auch */ }
// Nach dem Neuladen nie direkt in die geheime Eingabe springen
if (stand.phase === "eingabe") stand.phase = "uebergabe";

function speichern() {
  try { localStorage.setItem(SPEICHER, JSON.stringify(stand)); } catch { /* egal */ }
}

// ---------- Spielregeln ----------
function abstand(tipp, antwort) {
  // Runden, damit z. B. 2,9 und 3,1 wirklich gleich weit von 3 weg sind
  return Number(Math.abs(tipp - antwort).toPrecision(12));
}

// Liefert, wer die Runde gewinnt und wer trinkt (als Spielernummern)
function auswerten(tipps, antwort) {
  const abstaende = tipps.map((t) => abstand(t, antwort));
  const bester = Math.min(...abstaende);
  const anzahl = tipps.length === 2 ? 1 : 2;
  const grenze = [...abstaende].sort((a, b) => b - a)[anzahl - 1];
  const nummern = tipps.map((_, i) => i);
  return {
    abstaende,
    sieger: nummern.filter((i) => abstaende[i] === bester),
    trinker: nummern.filter((i) => abstaende[i] >= grenze && abstaende[i] !== bester),
  };
}

function mischen(liste) {
  const l = [...liste];
  for (let i = l.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [l[i], l[j]] = [l[j], l[i]];
  }
  return l;
}

// Nummern aller Fragen aus den gewählten Kategorien
function auswahl() {
  const erlaubt = Object.keys(GRUPPEN).filter((g) => !stand.aus.includes(g)).flatMap((g) => GRUPPEN[g]);
  return FRAGEN.map((_, i) => i).filter((i) => erlaubt.includes(FRAGEN[i].kategorie));
}

// Neue Fragen zuerst, bereits gespielte nur zum Auffüllen
function fragenZiehen(anzahl) {
  const alle = auswahl();
  const neu = alle.filter((i) => !stand.gespielt.includes(i));
  const alt = alle.filter((i) => stand.gespielt.includes(i));
  if (neu.length < anzahl) stand.gespielt = stand.gespielt.filter((i) => !alle.includes(i));
  return [...mischen(neu), ...mischen(alt)].slice(0, anzahl);
}

// Nach dem Aufdecken kennt jeder die Antwort, dann braucht es eine neue Frage
const istAufgedeckt = () => ["aufloesung", "rangliste"].includes(stand.phase);

function ersatzfrage() {
  const frei = auswahl().filter((i) => !stand.spiel.fragen.includes(i));
  const neu = frei.filter((i) => !stand.gespielt.includes(i));
  return mischen(neu.length ? neu : frei)[0]; // undefined, wenn keine mehr übrig ist
}

function punkteVergeben(richtung) { // 1 = gutschreiben, -1 = zurücknehmen
  const s = stand.spiel;
  const e = auswerten(s.tipps, frageJetzt().antwort);
  e.sieger.forEach((i) => { s.spieler[i].punkte += richtung; });
  if (stand.trinken) e.trinker.forEach((i) => { s.spieler[i].schlucke += richtung; });
}

const frageJetzt = () => FRAGEN[stand.spiel.fragen[stand.spiel.runde]];
// Immer in Sitzreihenfolge: der Erste auf der Liste, der noch nicht geschätzt hat
const werIstDran = () => stand.spiel.spieler.findIndex((_, i) => stand.spiel.tipps[i] == null);

// ---------- Hilfen für die Anzeige ----------
const sicher = (text) => String(text).replace(/[&<>"']/g, (z) => `&#${z.charCodeAt(0)};`);
const zahl = (n) => n.toLocaleString("de-DE", { maximumFractionDigits: 6 });
const mitEinheit = (n, e) => zahl(n) + (e ? " " + e : "");

function aufzaehlen(namen) {
  if (namen.length < 2) return namen.join("");
  return namen.slice(0, -1).join(", ") + " und " + namen[namen.length - 1];
}

function eingabeFormatiert() {
  if (!eingabe) return "0";
  const [vorne, hinten] = eingabe.split(",");
  return Number(vorne).toLocaleString("de-DE") + (hinten === undefined ? "" : "," + hinten);
}

const knopf = (aktion, text, klasse = "haupt") =>
  `<button type="button" class="${klasse}" data-aktion="${aktion}">${text}</button>`;

function kopfzeile() {
  const s = stand.spiel;
  return `<div class="kopf"><p>Runde ${s.runde + 1} von ${s.fragen.length}<br>${sicher(frageJetzt().kategorie)}</p>
    <button type="button" class="mehr" data-aktion="menue" >Menü</button></div>`;
}

function rangliste() {
  const s = [...stand.spiel.spieler].sort((a, b) => b.punkte - a.punkte);
  return `<ol class="liste">${s.map((p) => {
    const platz = 1 + s.filter((q) => q.punkte > p.punkte).length;
    const schlucke = stand.trinken ? `<small>${p.schlucke}× getrunken</small>` : "";
    return `<li class="${platz === 1 && p.punkte > 0 ? "sieger" : ""}">
      <b class="platz">${platz}</b><span class="name">${sicher(p.name)}${schlucke}</span>
      <b class="wert">${p.punkte} ${p.punkte === 1 ? "Punkt" : "Punkte"}</b></li>`;
  }).join("")}</ol>`;
}

// ---------- Vorlesen ----------
// Nutzt die Stimme, die im Handy eingebaut ist
const kannVorlesen = "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
const STIMMPROBE = "Null Ahnung. Wie viel wiegt ein Elefant?";
let ansage = null; // was gerade vorgelesen wird

const deutscheStimmen = () => kannVorlesen ? speechSynthesis.getVoices().filter((s) => /^de/i.test(s.lang)) : [];

function stimmeJetzt() {
  const alle = deutscheStimmen();
  return alle.find((s) => s.voiceURI === stand.stimme)
    || alle.find((s) => s.localService && /premium|enhanced/i.test(s.voiceURI)) // klingt besser
    || alle.find((s) => s.localService) // läuft auch offline
    || alle[0];
}

function stimmenName(s) {
  const zusatz = [];
  if (/premium/i.test(s.voiceURI) && !/premium/i.test(s.name)) zusatz.push("Premium");
  if (/enhanced/i.test(s.voiceURI) && !/enhanced|erweitert/i.test(s.name)) zusatz.push("Erweitert");
  if (/^de.(at|ch)/i.test(s.lang)) zusatz.push(/at$/i.test(s.lang) ? "Österreich" : "Schweiz");
  if (!s.localService) zusatz.push("nur mit Internet");
  return s.name + (zusatz.length ? ` (${zusatz.join(", ")})` : "");
}

function stimmenAuswahl() {
  const alle = deutscheStimmen(), jetzt = stimmeJetzt();
  if (!alle.length) return "";
  return `<h2>Vorlesestimme</h2><div class="stimme">
    <select data-stimme aria-label="Vorlesestimme">${alle.map((s) =>
      `<option value="${sicher(s.voiceURI)}"${s === jetzt ? " selected" : ""}>${sicher(stimmenName(s))}</option>`).join("")}</select>
    <button type="button" class="vorlesen" data-aktion="vorlesen">${vorleseText()}</button></div>`;
}

// Handys liefern die Liste der Stimmen oft erst kurz nach dem Start
function stimmenNachladen() {
  const bereich = document.getElementById("stimmen");
  if (bereich && bereich.querySelectorAll("option").length !== deutscheStimmen().length) bereich.innerHTML = stimmenAuswahl();
}
if (kannVorlesen) {
  if (speechSynthesis.addEventListener) speechSynthesis.addEventListener("voiceschanged", stimmenNachladen);
  [300, 1500, 4000].forEach((ms) => setTimeout(stimmenNachladen, ms));
}

const vorleseText = () => `<svg viewBox="0 0 24 24" aria-hidden="true">${ansage
  ? '<path d="M6 6h12v12H6z"/>'
  : '<path d="M3 9v6h4l5 5V4L7 9z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'
}</svg>${ansage ? "Stopp" : stand.phase === "start" ? "Anhören" : "Vorlesen"}`;

function vorleseKnopf() {
  const k = app.querySelector(".vorlesen");
  if (k) k.innerHTML = vorleseText();
}

function vorlesenStoppen() {
  if (!ansage) return;
  ansage = null;
  speechSynthesis.cancel();
  vorleseKnopf();
}

function vorlesen(text) {
  const a = new SpeechSynthesisUtterance(text);
  const stimme = stimmeJetzt();
  a.lang = "de-DE";
  if (stimme) a.voice = stimme;
  a.onend = a.onerror = () => { if (ansage === a) { ansage = null; vorleseKnopf(); } };
  ansage = a;
  speechSynthesis.cancel();
  speechSynthesis.speak(a);
  vorleseKnopf();
}

// ---------- Die Bildschirme ----------
const bildschirme = {
  start: () => `
    <header class="titel"><h1>NULL<br>AHNUNG</h1><p>Du hast keine Ahnung.<br>Aber eine Meinung.</p></header>
    <section><h2>Wer spielt mit?<small>Tragt euch so ein, wie ihr am Tisch sitzt. In dieser Reihenfolge geht das Handy herum.</small></h2>
      ${stand.namen.map((n, i) => `<div class="person">
        <input data-name="${i}" value="${sicher(n)}" maxlength="14" placeholder="Name ${i + 1}" aria-label="Name ${i + 1}" autocomplete="off" autocapitalize="words" spellcheck="false">
        ${stand.namen.length > MIN_SPIELER ? `<button type="button" class="weg" data-aktion="personWeg" data-wert="${i}" aria-label="Person ${i + 1} entfernen">×</button>` : ""}
      </div>`).join("")}
      ${stand.namen.length < MAX_SPIELER ? knopf("personDazu", "+ Person", "neben") : ""}
    </section>
    <section><h2>Welche Fragen?<small>Tippt an, was ihr nicht spielen wollt.</small></h2><div class="wahl zwei">
      ${Object.keys(GRUPPEN).map((g) => `<button type="button" data-aktion="gruppe" data-wert="${sicher(g)}" aria-pressed="${!stand.aus.includes(g)}">${sicher(g)}</button>`).join("")}
    </div></section>
    <section><h2>Wie viele Runden?</h2><div class="wahl">
      ${[5, 10, 15].map((r) => `<button type="button" data-aktion="runden" data-wert="${r}" aria-pressed="${stand.runden === r}">${r}</button>`).join("")}
    </div></section>
    <section><button type="button" class="schalter" role="switch" aria-checked="${stand.trinken}" data-aktion="trinken">
      <span><b>Trinkregel</b><small>Die beiden Schlechtesten jeder Runde trinken. Geht auch alkoholfrei.</small></span><i></i></button></section>
    <section id="stimmen">${stimmenAuswahl()}</section>
    <p><a class="rechtslink" href="impressum.html">Impressum &amp; Datenschutz</a></p>
    <footer><p class="fehler" role="alert">${sicher(fehler)}</p>${knopf("los", "Los geht’s")}</footer>`,

  frage: () => `${kopfzeile()}
    <div class="mitte"><h1 class="fragetext">${sicher(frageJetzt().frage)}</h1><p>Lest die Frage gemeinsam. Danach schätzt jeder geheim.</p>
      ${kannVorlesen ? `<button type="button" class="vorlesen" data-aktion="vorlesen">${vorleseText()}</button>` : ""}</div>
    <footer>${knopf("schaetzen", "Schätzen")}</footer>`,

  uebergabe: () => {
    const name = sicher(stand.spiel.spieler[werIstDran()].name);
    return `${kopfzeile()}
    <div class="mitte"><p>Handy weitergeben an</p><h1 class="gross">${name}</h1><p>Alle anderen schauen weg.</p></div>
    <footer>${knopf("bereit", `Ich bin ${name}`)}</footer>`;
  },

  eingabe: () => `${kopfzeile()}
    <h1 class="fragetext klein">${sicher(frageJetzt().frage)}</h1>
    <div class="anzeige"><output id="zahl"></output><span>${sicher(frageJetzt().einheit)}</span></div>
    <div class="tasten">${["1", "2", "3", "4", "5", "6", "7", "8", "9", ",", "0", "weg"].map((t) =>
      `<button type="button" data-aktion="taste" data-wert="${t}"${t === "weg" ? ' aria-label="Löschen"' : t === "," ? ' aria-label="Komma"' : ""}>${t === "weg" ? "⌫" : t}</button>`).join("")}</div>
    <footer>${knopf("abgeben", "Geheim abgeben")}</footer>`,

  fertig: () => `${kopfzeile()}
    <div class="mitte"><h1 class="gross">Alle haben geschätzt</h1><p>Legt das Handy in die Mitte.</p></div>
    <footer>${knopf("aufdecken", "Aufdecken")}</footer>`,

  aufloesung: () => {
    const s = stand.spiel, f = frageJetzt();
    const e = auswerten(s.tipps, f.antwort);
    const namen = (nummern) => sicher(aufzaehlen(nummern.map((i) => s.spieler[i].name)));
    const folge = s.tipps.map((_, i) => i).sort((a, b) => e.abstaende[a] - e.abstaende[b]);
    let trinkText = "";
    if (stand.trinken) {
      trinkText = e.trinker.length
        ? `<p class="trinken">${namen(e.trinker)} ${e.trinker.length === 1 ? "trinkt" : "trinken"}!</p>`
        : `<p class="trinken">Alle gleich gut. Niemand trinkt.</p>`;
    }
    return `${kopfzeile()}
    <p class="frageklein">${sicher(f.frage)}</p>
    <h1 class="antwort">${zahl(f.antwort)}<small>${sicher(f.einheit)}</small></h1>
    <p class="erklaerung">${sicher(f.erklaerung)}<small>Quelle: ${sicher(f.quelle)}, Stand ${sicher(f.stand)}</small></p>
    <p class="gewonnen">${namen(e.sieger)} ${e.sieger.length === 1 ? "gewinnt" : "gewinnen"} die Runde</p>
    ${trinkText}
    <ul class="liste">${folge.map((i) => `<li class="${e.sieger.includes(i) ? "sieger" : stand.trinken && e.trinker.includes(i) ? "trinker" : ""}">
      <span class="name">${sicher(s.spieler[i].name)}<small>${e.abstaende[i] === 0 ? "Volltreffer" : zahl(e.abstaende[i]) + " daneben"}</small></span>
      <b class="wert">${zahl(s.tipps[i])}</b></li>`).join("")}</ul>
    <footer>${knopf("weiter", s.runde + 1 < s.fragen.length ? "Zur Rangliste" : "Zum Endstand")}</footer>`;
  },

  rangliste: () => `${kopfzeile()}<h1>Rangliste</h1>${rangliste()}
    <footer>${knopf("naechste", "Nächste Frage")}${knopf("menue", "Neu starten oder beenden", "neben")}</footer>`,

  ende: () => {
    const sp = stand.spiel.spieler, max = Math.max(...sp.map((p) => p.punkte));
    const beste = sp.filter((p) => p.punkte === max && max > 0).map((p) => p.name);
    const text = beste.length ? `${sicher(aufzaehlen(beste))} ${beste.length === 1 ? "gewinnt" : "gewinnen"}!` : "Endstand";
    return `<div class="titel"><h1 class="gross">${text}</h1><p>Keine Ahnung, aber die beste Meinung.</p></div>${rangliste()}
    <footer>${knopf("nochmal", "Nochmal spielen")}${knopf("zumStart", "Spieler ändern", "neben")}</footer>`;
  },
};

function menue() {
  const punkt = (aktion, titel, text) =>
    `<button type="button" class="punkt" data-aktion="${aktion}"><b>${titel}</b><small>${text}</small></button>`;
  const offen = istAufgedeckt();
  return `<dialog class="menue" aria-label="Menü">
    ${!offen || ersatzfrage() !== undefined ? punkt("rundeNeu", "Runde neu starten",
      offen ? "Neue Frage. Die Punkte dieser Runde werden zurückgenommen." : "Gleiche Frage, alle schätzen noch einmal.") : ""}
    ${punkt("spielNeu", "Spiel neu starten", "Zurück zum Start. Dort könnt ihr Spieler ändern.")}
    ${punkt("abbrechen", "Spiel beenden", "Direkt zum Endstand.")}
    ${knopf("menueZu", "Weiterspielen")}
  </dialog>`;
}

// Ist eine neue Version da, wird die Seite neu geladen. Der Spielstand bleibt
// erhalten. Während der geheimen Eingabe und bei offenem Menü wird gewartet.
let neueVersion = false;
function neueVersionLaden() {
  if (!neueVersion || ansage || stand.phase === "eingabe" || app.querySelector("dialog")) return;
  neueVersion = false;
  speichern();
  location.reload();
}

function zeichnen() {
  document.body.dataset.phase = stand.phase;
  app.innerHTML = bildschirme[stand.phase]();
  if (stand.phase === "eingabe") zahlZeigen();
  speichern();
}

function wechseln(phase) {
  vorlesenStoppen();
  stand.phase = phase;
  gesperrtBis = Date.now() + 350;
  zeichnen();
  neueVersionLaden();
  window.scrollTo(0, 0);
}

function zahlZeigen() {
  const feld = document.getElementById("zahl");
  feld.textContent = eingabeFormatiert();
  feld.classList.toggle("leer", !eingabe);
  document.querySelector('[data-aktion="abgeben"]').disabled = !eingabe;
}

function spielStarten(namen) {
  stand.spiel = {
    spieler: namen.map((name) => ({ name, punkte: 0, schlucke: 0 })),
    fragen: fragenZiehen(stand.runden),
    runde: 0, dran: 0, tipps: [],
  };
  wechseln("frage");
}

// ---------- Was passiert beim Tippen auf Knöpfe ----------
const aktionen = {
  personDazu() {
    stand.namen.push("");
    zeichnen();
    app.querySelector(`[data-name="${stand.namen.length - 1}"]`).focus();
  },
  personWeg(i) { stand.namen.splice(Number(i), 1); zeichnen(); },
  gruppe(g) {
    const an = stand.aus.includes(g);
    fehler = "";
    if (an) stand.aus = stand.aus.filter((x) => x !== g);
    else if (stand.aus.length < Object.keys(GRUPPEN).length - 1) stand.aus.push(g);
    else fehler = "Mindestens eine Sorte Fragen muss an bleiben.";
    zeichnen();
  },
  runden(r) { stand.runden = Number(r); zeichnen(); },
  trinken() { stand.trinken = !stand.trinken; zeichnen(); },
  los() {
    const namen = stand.namen.map((n) => n.trim()).filter(Boolean);
    const verschieden = new Set(namen.map((n) => n.toLowerCase())).size;
    if (namen.length < MIN_SPIELER) fehler = "Tragt mindestens zwei Namen ein.";
    else if (verschieden < namen.length) fehler = "Zwei Namen sind gleich. Bitte ändert einen davon.";
    else fehler = "";
    if (fehler) return zeichnen();
    stand.namen = namen;
    spielStarten(namen);
  },
  vorlesen() {
    if (ansage) vorlesenStoppen();
    else vorlesen(stand.phase === "start" ? STIMMPROBE : frageJetzt().frage);
  },
  schaetzen() { wechseln("uebergabe"); },
  bereit() { eingabe = ""; wechseln("eingabe"); },
  taste(t) {
    if (t === "weg") eingabe = eingabe.slice(0, -1);
    else if (t === ",") { if (!eingabe.includes(",")) eingabe = (eingabe || "0") + ","; }
    else if (eingabe.replace(",", "").length < 12) eingabe = eingabe === "0" ? t : eingabe + t;
    zahlZeigen();
  },
  abgeben() {
    if (!eingabe) return;
    const s = stand.spiel;
    s.tipps[werIstDran()] = Number(eingabe.replace(",", "."));
    eingabe = "";
    s.dran++;
    wechseln(s.dran < s.spieler.length ? "uebergabe" : "fertig");
  },
  aufdecken() {
    const s = stand.spiel;
    punkteVergeben(1);
    stand.gespielt.push(s.fragen[s.runde]);
    wechseln("aufloesung");
  },
  weiter() { wechseln(stand.spiel.runde + 1 < stand.spiel.fragen.length ? "rangliste" : "ende"); },
  naechste() {
    const s = stand.spiel;
    s.runde++; s.dran = 0; s.tipps = [];
    wechseln("frage");
  },
  menue() {
    app.insertAdjacentHTML("beforeend", menue());
    const d = app.querySelector("dialog");
    d.addEventListener("close", () => d.remove());
    d.addEventListener("click", (e) => { if (e.target === d) d.close(); }); // daneben getippt
    d.showModal();
  },
  menueZu() { app.querySelector("dialog").close(); },
  rundeNeu() {
    const s = stand.spiel;
    if (istAufgedeckt()) {
      const neu = ersatzfrage();
      if (neu === undefined) return;
      punkteVergeben(-1);
      s.fragen[s.runde] = neu;
    }
    s.dran = 0; s.tipps = []; eingabe = "";
    wechseln("frage");
  },
  spielNeu() {
    if (confirm("Spiel neu starten? Alle Punkte gehen verloren.")) { eingabe = ""; aktionen.zumStart(); }
  },
  abbrechen() { if (confirm("Spiel wirklich beenden?")) wechseln("ende"); },
  nochmal() { spielStarten(stand.namen); },
  zumStart() { stand.spiel = null; wechseln("start"); },
};

app.addEventListener("click", (ereignis) => {
  const k = ereignis.target.closest("[data-aktion]");
  if (!k || k.disabled || Date.now() < gesperrtBis) return;
  aktionen[k.dataset.aktion](k.dataset.wert);
});

app.addEventListener("input", (ereignis) => {
  const i = ereignis.target.dataset.name;
  if (i !== undefined) { stand.namen[Number(i)] = ereignis.target.value; speichern(); }
});

document.addEventListener("visibilitychange", () => { if (document.hidden) vorlesenStoppen(); });

// Neue Stimme gewählt: merken und gleich vorspielen
app.addEventListener("change", (e) => {
  if (!e.target.matches("[data-stimme]")) return;
  stand.stimme = e.target.value;
  speichern();
  vorlesen(STIMMPROBE);
});

// Am Computer kann man die Zahl auch mit der Tastatur tippen
document.addEventListener("keydown", (e) => {
  if (stand.phase !== "eingabe" || app.querySelector("dialog") || e.ctrlKey || e.metaKey || e.altKey) return;
  if (/^[0-9,]$/.test(e.key)) aktionen.taste(e.key);
  else if (e.key === "Backspace") aktionen.taste("weg");
});

zeichnen();

// Offline-Funktion einschalten (geht nur im Internet, nicht per Doppelklick)
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  const warSchonDa = Boolean(navigator.serviceWorker.controller);
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (!warSchonDa) return; // allererster Besuch, da ist schon alles aktuell
    neueVersion = true;
    neueVersionLaden();
  });
  navigator.serviceWorker.register("sw.js").then((r) => {
    // Auch nachsehen, wenn das Spiel aus dem Hintergrund zurückkommt
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) r.update().catch(() => { /* gerade offline */ });
    });
  }).catch(() => { /* Spiel läuft trotzdem */ });
}
