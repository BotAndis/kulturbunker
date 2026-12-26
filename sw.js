// Entschlüsselt die Dateien der Website im Browser. Der Schlüssel kommt von der Anmeldeseite und bleibt, nicht auslesbar, in IndexedDB.
const BEREICH = new URL(self.registration.scope).pathname;
const db = () => new Promise((gut, schlecht) => {
  const a = indexedDB.open("schloss", 1);
  a.onupgradeneeded = () => a.result.createObjectStore("s");
  a.onsuccess = () => gut(a.result);
  a.onerror = () => schlecht(a.error);
});
const merke = async (art, f) => {
  const d = await db();
  return new Promise((gut, schlecht) => {
    const t = d.transaction("s", art), a = f(t.objectStore("s"));
    t.oncomplete = () => (d.close(), gut(a.result));
    t.onerror = () => (d.close(), schlecht(t.error));
  });
};
const oeffne = async (schluessel, daten) => crypto.subtle.decrypt({ name: "AES-GCM", iv: daten.subarray(0, 12) }, schluessel, daten.subarray(12));
const hole = async (name, cache, melde) => {
  const r = await fetch(BEREICH + name, { cache }), gesamt = Number(r.headers.get("Content-Length"));
  if (!r.ok) throw new Error(name + " " + r.status);
  if (!melde || gesamt < 1.5e6) return new Uint8Array(await r.arrayBuffer());
  const teile = [], leser = r.body.getReader();
  let geladen = 0, zuletzt = 0;
  for (let t; !(t = await leser.read()).done; ) {
    teile.push(t.value);
    geladen += t.value.length;
    if (performance.now() - zuletzt >= 200) (zuletzt = performance.now()), melde(geladen, gesamt);
  }
  const ganz = new Uint8Array(geladen);
  for (const t of teile.reverse()) ganz.set(t, (geladen -= t.length));
  return ganz;
};
// Eigener Speicher für die verschlüsselten Dateien: der gewöhnliche Browserspeicher nimmt den Scan (bis 60 MB je Datei) nicht an.
// Ein Name gehört fest zu einem Inhalt. Fehlt der Speicher oder ist er voll, geht es ohne ihn
const lager = () => caches.open("dateien").catch(() => null);
async function lies(schluessel, name, melde) {
  const l = await lager(), da = await l?.match(BEREICH + name).catch(() => null);
  if (da) try { return await oeffne(schluessel, new Uint8Array(await da.arrayBuffer())); } catch {} // beschädigt: neu holen
  for (const cache of ["force-cache", "reload"]) try { // Fehlerseite im Browserspeicher: neu holen
    const roh = await hole(name, cache, melde), inhalt = await oeffne(schluessel, roh);
    l?.put(BEREICH + name, new Response(roh)).catch(() => {});
    return inhalt;
  } catch (x) { if (cache === "reload") throw x; }
}
async function raeume(buch) { // Dateien früherer Fassungen
  const l = await lager(), gilt = new Set(Object.values(buch).map(([name]) => BEREICH + name));
  for (const a of (await l?.keys()) ?? []) if (!gilt.has(new URL(a.url).pathname)) await l.delete(a);
}
let offen = null; // Versprechen: { schluessel, buch }
async function lade() {
  const schluessel = await merke("readonly", (s) => s.get("schluessel"));
  if (!schluessel) return null;
  const roh = await hole("buch.bin", "no-store");
  try {
    const buch = JSON.parse(new TextDecoder().decode(await oeffne(schluessel, roh.subarray(16))));
    raeume(buch).catch(() => {});
    return { schluessel, buch };
  } catch { return null; } // neues Passwort: neu anmelden
}
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("message", (e) => e.waitUntil(merke("readwrite", (s) => s.put(e.data, "schluessel")).then(() => ((offen = null), e.ports[0].postMessage(1)))));
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin || !url.pathname.startsWith(BEREICH)) return;
  e.respondWith(antwort(e.request, decodeURIComponent(url.pathname.slice(BEREICH.length)) || "index.html", e.clientId));
});
// Fortschritt an das Fenster, das die Datei holt (seite.js, Ladelinie); holt sie ein Worker (Punktwolke), an alle
async function melden(kunde, nachricht) {
  const c = await clients.get(kunde);
  for (const f of c?.type === "window" ? [c] : await clients.matchAll()) f.postMessage(nachricht);
}
async function antwort(anfrage, pfad, kunde, nochmal = true) {
  if (anfrage.mode === "navigate" && nochmal) offen = null; // Stand der Seite neu lesen
  const meins = (offen ??= lade());
  let o;
  try { o = await meins; } catch (x) { offen = null; return Response.error(); }
  if (!o) { offen = null; return fetch(anfrage); }
  const eintrag = o.buch[pfad];
  if (!eintrag) return new Response("", { status: 404 });
  let inhalt;
  try { inhalt = await lies(o.schluessel, eintrag[0], (geladen, gesamt) => melden(kunde, { pfad, geladen, gesamt })); } catch (x) {
    if (!nochmal) throw x;
    if (offen === meins) offen = null; // neue Fassung aufgespielt, während die Seite offen ist: Verzeichnis neu lesen
    return antwort(anfrage, pfad, kunde, false);
  }
  if (eintrag[2]) inhalt = await new Response(new Blob([inhalt]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
  return new Response(inhalt, { headers: { "Content-Type": eintrag[1], "Content-Length": inhalt.byteLength } });
}
