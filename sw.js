// Guarda os arquivos do site para ele abrir rápido e também sem internet.
// Quando o site pede ("confere"), compara com o GitHub. Se algo mudou, troca tudo de uma vez e avisa.
// Os dados dos ensaios não passam por aqui.
const CACHE = 'semel-8';
const ARQUIVOS = ['./', 'estilo.css', 'app.js', 'personalizado.js', 'diagnostico.js', 'config.js', 'logo-ccb.js', 'manifest.webmanifest',
  'vendor/jspdf.umd.min.js', 'vendor/jspdf.plugin.autotable.min.js', 'icons/icone-192.png'];
const pede = a => fetch(new Request(a, { cache: 'no-cache' }));

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQUIVOS.map(a => new Request(a, { cache: 'no-cache' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(l => Promise.all(l.filter(n => n.startsWith('semel-') && n !== CACHE).map(n => caches.delete(n))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  const chave = e.request.mode === 'navigate' ? './' : e.request.url;
  e.respondWith(caches.open(CACHE).then(async c => (await c.match(chave)) || fetch(e.request)));
});

async function iguais(a, b) {
  const [x, y] = (await Promise.all([a.arrayBuffer(), b.arrayBuffer()])).map(v => new Uint8Array(v));
  return x.length === y.length && x.every((v, i) => v === y[i]);
}

async function confere() {
  const c = await caches.open(CACHE);
  const novos = await Promise.all(ARQUIVOS.map(pede));
  if (novos.some(r => !r.ok)) return false;
  let mudou = false;
  for (let i = 0; i < ARQUIVOS.length && !mudou; i++) {
    const velho = await c.match(ARQUIVOS[i]);
    mudou = !velho || !(await iguais(velho, novos[i].clone()));
  }
  if (mudou) await Promise.all(ARQUIVOS.map((a, i) => c.put(a, novos[i])));
  return mudou;
}

self.addEventListener('message', e => {
  if (e.data !== 'confere' || !e.ports[0]) return;
  e.waitUntil(confere().catch(() => false).then(m => e.ports[0].postMessage(m)));
});
