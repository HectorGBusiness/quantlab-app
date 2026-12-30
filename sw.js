// Guarda el armazón para que la app abra sin conexión. Los datos y la clave nunca pasan por aquí.
const V = 'ql-nube-11';
const ARMAZON = ['./', 'config.js', 'graficos-lib.js', 'graficos.js', 'asistente.js', 'simbolos.js', 'resultados.js', 'equipo.js', 'app.js', 'estilo.css', 'manifest.webmanifest', 'icono-192.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(ARMAZON.map(u => new Request(u, {cache: 'reload'})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // Primero la red, para no mezclar versiones; si tarda más de tres segundos, lo guardado
  const red = fetch(e.request).then(r => { if (r.ok) { const k = r.clone(); caches.open(V).then(c => c.put(e.request, k)); } return r; }), copia = () => caches.match(e.request, {ignoreSearch: true}); red.catch(() => { });
  e.respondWith(Promise.race([red, new Promise(s => setTimeout(s, 3000))]).then(r => r || copia().then(c => c || red)).catch(() => copia().then(c => c || Response.error())));
});
