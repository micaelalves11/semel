// Guarda os arquivos do site para ele abrir sem internet. Com internet, sempre busca a versão mais nova.
// Os dados da planilha não passam por aqui.
const CACHE = 'semel-1';
const ARQUIVOS = ['./', 'estilo.css', 'app.js', 'config.js', 'logo-ccb.js', 'manifest.webmanifest',
  'vendor/jspdf.umd.min.js', 'vendor/jspdf.plugin.autotable.min.js', 'icons/icone-192.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(l => Promise.all(l.filter(n => n.startsWith('semel-') && n !== CACHE).map(n => caches.delete(n))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const chave = e.request.mode === 'navigate' ? './' : e.request.url;
    try {
      const r = await fetch(e.request.url, { cache: 'no-cache' });
      if (r.ok) cache.put(chave, r.clone());
      return r;
    } catch (erro) {
      return (await cache.match(chave)) || Response.error();
    }
  })());
});
