# Projekt: SCHÄTZ MAL! (Arbeitstitel)

„Du hast keine Ahnung. Aber eine Meinung.“

## Über mich
Ich bin Anfänger und arbeite unter Windows mit VS Code. Erkläre jeden Schritt einfach.

## Idee
Schätzspiel für Erwachsene: Freundeskreise, Paare, WG-Abende und Partys.
- 2 bis 10 Personen, ideal 3 bis 8
- Ein Smartphone in der Mitte des Tisches
- 10 bis 30 Minuten

## Technik
- Web-App auf Deutsch, für das Handy gemacht
- Läuft auf nur einem Handy: ohne Konto, ohne Datenbank, ohne Supabase
- Soll nach dem ersten Öffnen auch ohne Internet funktionieren
- Auf dem iPhone über „Zum Home-Bildschirm“
- Bei Entwicklung und Betrieb nichts Kostenpflichtiges

## Eine Spielrunde
1. **Frage:** Das Handy zeigt eine überraschende Schätzfrage.
2. **Schätzen:** Das Handy geht reihum, jeder gibt seine Zahl geheim ein. Nach jeder Eingabe
   sperrt es sich automatisch und zeigt eine neutrale Übergabeanzeige für den nächsten
   Spieler. Niemand kann vorherige Antworten sehen.
3. **Auflösung:** Alle Schätzungen werden gleichzeitig aufgedeckt. Die richtige Antwort
   erscheint mit einer kurzen Erklärung.
4. **Punkte:** Wer am nächsten dran war, gewinnt die Runde. Die Rangliste wird aktualisiert.
5. **Trinken:** Die beiden schlechtesten Spieler der Runde müssen trinken.

## Kategorien
Sechs von Anfang an, jede mit eigenem Charakter. Die Fragen sind Beispiele und noch nicht geprüft.

**Alltag & Kurioses**
- Wie viele Gewürzgurken befinden sich durchschnittlich in einem 670-g-Glas?
- Wie viele Nudeln passen in einen Liter?
- Wie viele Kilometer läuft ein Mensch durchschnittlich im Leben?
- Wie viele Liter Wasser verbraucht eine Toilettenspülung?

**Welt & Wissen**
- Wie viele Länder gibt es?
- Wie tief ist der Bodensee an seiner tiefsten Stelle?
- Wie viele Menschen leben in Tokio?

**Geld & Konsum**
- Wie teuer ist das teuerste serienmäßig produzierte Auto?
- Wie viel kostet ein durchschnittlicher Kaffee in Deutschland?
- Wie viele Euro gibt ein Deutscher jährlich für Kleidung aus?

**Mensch & Körper**
- Wie viele Haare hat ein Mensch durchschnittlich auf dem Kopf?
- Wie oft schlägt ein Herz am Tag?
- Wie viel Liter Blut hat ein Erwachsener?

**Verrückte Rekorde**
- Wie schwer war der schwerste Kürbis?
- Wie lang war die längste Pizza?
- Wie viele Stunden dauerte die längste Filmproduktion?

**Party & Erwachsene**
- Wie viele Dates hat ein Mensch durchschnittlich vor einer festen Beziehung?
- Wie lange dauert ein durchschnittlicher Kuss?
- Wie viel Zeit verbringen Menschen täglich am Smartphone?

## Regeln für Fragen
Die Antwort muss eindeutig sein, sonst gibt es Streit am Tisch.
- Echte Schätzfragen aus dem Bauch heraus, z. B. „Wie viel wiegt ein Elefant?“. Nichts, was man ausrechnen kann
- Niemand soll sich ungebildet vorkommen: kein Schulwissen, das man wissen müsste
- Bei Durchschnittswerten immer festlegen: welche Bevölkerung, welche Untersuchung, welcher Zeitraum
- Bei Produktfragen immer ein konkretes Produkt nennen
- Zu jeder Frage gehören Antwort, Einheit, kurze Erklärung, Quelle und Stand (Jahr)
- Antworten nie aus dem Gedächtnis eintragen, sondern in einer Quelle nachprüfen

## Geschäftsmodell (später)
Kostenloser Einstieg, zusätzliche Fragepakete und Premium-Version.
Achtung: Der kostenlose Vercel-Tarif „Hobby“ ist nur für nicht kommerzielle Projekte.

## Entschiedene Regeln
- Trinkregel: Bei 2 Personen trinkt nur der Verlierer. Bei Gleichstand trinken alle Betroffenen, der Rundensieger nie. Abschaltbar.
- Gleichstand: Alle, die gleich nah dran sind, bekommen den Punkt.
- Spielende: feste Rundenzahl, wählbar 5, 10 oder 15.

## Noch offen
- Idee: Fragen über die Runde, z. B. „Wie viele Fotos hat Anna auf dem Handy?“

## Stand
- Erste spielbare Version fertig: index.html, style.css, app.js (Spiellogik), fragen.js (Fragen)
- fragen.js enthält 15 echte Fragen mit geprüften Quellen
- Rekorde und Jahreszahlen ab und zu neu prüfen, sie veralten
- Offline-Funktion (sw.js) und App-Symbol (manifest.webmanifest, icon-*.png) sind eingebaut
- Nach jeder Änderung am Spiel in sw.js die VERSION erhöhen, sonst zeigen die Handys die alte Version
- Nächste Schritte: über GitHub Pages online stellen (öffentlich, ohne CLAUDE.md), am Handy testen, dann auf etwa 60 Fragen aufstocken
