// Guarda os arquivos do site para ele abrir rápido e também sem internet.
// Os dados da planilha não passam por aqui.
const CACHE = 'semel-6';
const ARQUIVOS = ['./', 'estilo.css', 'app.js', 'personalizado.js', 'config.js', 'logo-ccb.js', 'manifest.webmanifest',
  'vendor/jspdf.umd.min.js', 'vendor/jspdf.plugin.autotable.min.js', 'icons/icone-192.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQUIVOS.map(a => new Request(a, { cache: 'no-cache' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(l => Promise.all(l.filter(n => n.startsWith('semel-') && n !== CACHE).map(n => caches.delete(n))))
    .then(() => self.clients.claim()));
});

// Responde na hora com o que está guardado e busca a versão nova por trás: ela aparece na próxima abertura.
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  const chave = e.request.mode === 'navigate' ? './' : e.request.url;
  const nova = fetch(e.request.url, { cache: 'no-cache' }).then(async r => {
    if (r.ok) await (await caches.open(CACHE)).put(chave, r.clone());
    return r;
  });
  e.waitUntil(nova.catch(() => {}));
  e.respondWith(caches.open(CACHE).then(c => c.match(chave)).then(g => g || nova));
});
