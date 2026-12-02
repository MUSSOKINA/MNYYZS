const CACHE = "miannian-v31";
const URLS = ["index.html","manifest.json","sw.js","cpexcel.js","xlsx.full.min.js","template.xlsx","package-data.js","ai-defaults.js","ai-settings.js"];
self.addEventListener("install", function(e) {
  e.waitUntil(caches.open(CACHE).then(function(c) { return c.addAll(URLS); }).then(self.skipWaiting()));
});
self.addEventListener("activate", function(e) {
  e.waitUntil(
    caches.keys().then(function(keys) {
      return Promise.all(keys.map(function(k) { if (k !== CACHE) return caches.delete(k); }));
    }).then(function() { return clients.claim(); })
  );
});
self.addEventListener("fetch", function(e) {
  if (e.request.url.startsWith(self.location.origin)) {
    e.respondWith(
      caches.open(CACHE).then(function(c) {
        return c.match(e.request).then(function(r) {
          var fetchPromise = fetch(e.request).then(function(networkResponse) {
            if (networkResponse && networkResponse.status === 200) {
              c.put(e.request, networkResponse.clone());
            }
            return networkResponse;
          }).catch(function() { return r; });
          return r || fetchPromise;
        });
      })
    );
  }
});
