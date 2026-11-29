/* Guarda o app no celular para abrir rápido. Os dados vêm sempre da planilha. */
const VERSAO = 'ape82-v3';
const ARQUIVOS = ['./', './index.html', './manifest.webmanifest', './icone-180.png', './icone-192.png', './icone-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSAO).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSAO).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.hostname.endsWith('google.com') || url.hostname.endsWith('googleusercontent.com') || url.hostname.endsWith('onesignal.com') || url.pathname.indexOf('/push/onesignal/') > -1) return;
  const daCasa = url.origin === location.origin;
  // app: rede primeiro (pega atualizações), cache se estiver sem internet
  // fontes e gráficos: cache primeiro
  e.respondWith(
    daCasa
      ? fetch(e.request, { cache: 'no-store' }).then(r => { const c = r.clone(); caches.open(VERSAO).then(x => x.put(e.request, c)); return r; })
          .catch(() => caches.match(e.request).then(r => r || caches.match('./index.html')))
      : caches.match(e.request).then(r => r || fetch(e.request).then(res => {
          if (res.ok || res.type === 'opaque') { const c = res.clone(); caches.open(VERSAO).then(x => x.put(e.request, c)); }
          return res;
        }))
  );
});
