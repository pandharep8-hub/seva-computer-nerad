const CACHE_NAME = "seva-computer-v3";

const FILES_TO_CACHE = [
  "./",
  "./index.html",
  "./register.html",
  "./admin.html",
  "./payment.html",
  "./manifest.json",
  "./icon-192.png",
  "./icon-512.png"
];

// नवीन फाइल्स Cache मध्ये सेव्ह करा
self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      return cache.addAll(FILES_TO_CACHE);
    })
  );

  self.skipWaiting();
});

// जुनी Cache Delete करा
self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys => {
      return Promise.all(
        keys
          .filter(key => key !== CACHE_NAME)
          .map(key => caches.delete(key))
      );
    })
  );

  self.clients.claim();
});

// Offline आणि Online व्यवस्था
self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);

  // बाहेरील Firebase सेवा नेटवर्कवर चालतील
  if (url.origin !== self.location.origin) return;

  if (request.method !== "GET") return;

  event.respondWith(
    fetch(request)
      .then(response => {
        if (response && response.ok) {
          const copy = response.clone();

          caches.open(CACHE_NAME).then(cache => {
            cache.put(request, copy);
          });
        }

        return response;
      })
      .catch(() => {
        return caches.match(request).then(cached => {
          return cached || caches.match("./index.html");
        });
      })
  );
});
