/* Pokopia — service worker.
   La pagina arriva dalla rete se risponde entro 2,5 s (così gli aggiornamenti arrivano subito),
   altrimenti dalla copia salvata: la guida si apre anche offline. */
const VERSION = "pokopia-v5";
const SHELL = [
  "./", "./index.html", "./landa.html", "./costa.html", "./monti.html", "./isole.html", "./finale.html", "./missioni.html", "./pokedex.html", "./habitatdex.html", "./mosse.html", "./style.css", "./store.js", "./app.js", "./data.js", "./lists.js", "./lightbox.js", "./manifest.webmanifest", "./icons/icon-192.png", "./icons/icon-512.png", "./icons/apple-touch-icon.png", "./img/landa/005.jpg", "./img/landa/002.jpg", "./img/landa/008.jpg", "./img/landa/009.jpg", "./img/landa/010.jpg", "./img/landa/011.jpg", "./img/landa/012.jpg", "./img/landa/013.jpg", "./img/landa/015.jpg", "./img/landa/014.jpg", "./img/landa/022.jpg", "./img/landa/025.jpg", "./img/landa/026.jpg", "./img/landa/028.jpg", "./img/landa/029.jpg", "./img/landa/042.jpg", "./img/landa/034.jpg", "./img/landa/035.jpg", "./img/landa/036.jpg", "./img/landa/044.jpg", "./img/landa/037.jpg", "./img/landa/038.jpg", "./img/landa/059.jpg", "./img/landa/039.jpg", "./img/landa/040.jpg", "./img/landa/041.jpg", "./img/landa/046.jpg", "./img/landa/048.jpg", "./img/landa/049.jpg", "./img/landa/050.jpg", "./img/landa/052.jpg", "./img/landa/053.jpg", "./img/landa/051.jpg", "./img/landa/054.jpg", "./img/landa/056.jpg", "./img/landa/057.jpg", "./img/landa/058.jpg", "./img/landa/061.jpg", "./img/landa/062.jpg", "./img/landa/063.jpg", "./img/landa/064.jpg", "./img/landa/066.jpg", "./img/landa/070.jpg", "./img/landa/071.jpg", "./img/landa/072.jpg", "./img/landa/073.jpg", "./img/landa/074.jpg", "./img/landa/075.jpg"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION && k !== "pokopia-remote").map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

function networkFirst(req, timeoutMs) {
  return new Promise(resolve => {
    let done = false;
    const fromCache = () => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match("./index.html"));
    const t = setTimeout(() => { if (!done) fromCache().then(r => { if (r && !done) { done = true; resolve(r); } }); }, timeoutMs);
    fetch(req).then(res => {
      if (res && res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
      if (!done) { done = true; clearTimeout(t); resolve(res); }
    }).catch(() => fromCache().then(r => { if (!done) { done = true; clearTimeout(t); resolve(r || Response.error()); } }));
  });
}

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin === location.origin) { e.respondWith(networkFirst(req, 2500)); return; }
  if (url.hostname === "assets.pokopiaguide.com" || (url.hostname === "pokopiaguide.com" && url.pathname.startsWith("/images/habitats/"))) {
    e.respondWith(caches.open("pokopia-remote").then(c => c.match(req).then(hit => hit || fetch(req).then(res => { c.put(req, res.clone()); return res; }))));
  }
});
