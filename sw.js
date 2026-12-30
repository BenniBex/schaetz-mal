// Speichert das Spiel auf dem Handy, damit es ohne Internet läuft.
// WICHTIG: Nach jeder Änderung am Spiel die Nummer erhöhen,
// sonst zeigen die Handys weiter die alte Version.
const VERSION = "schaetzmal-v10";
const DATEIEN = [
  "./", "index.html", "style.css", "app.js", "fragen.js", "impressum.html",
  "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png",
];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(VERSION)
      .then((c) => c.addAll(DATEIEN.map((d) => new Request(d, { cache: "reload" }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((namen) => Promise.all(
        namen.filter((n) => n.startsWith("schaetzmal-") && n !== VERSION).map((n) => caches.delete(n))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    caches.open(VERSION)
      .then((c) => c.match(e.request, { ignoreSearch: true }))
      .then((treffer) => treffer || fetch(e.request))
  );
});
