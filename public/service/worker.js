const CACHE_NAME = "hishabify-v1";
const urlsToCache = ["/"];

// সার্ভিস ওয়ার্কার ইনস্টল করা
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(urlsToCache);
    })
  );
});

// নেটওয়ার্ক রিকোয়েস্ট হ্যান্ডেল করা
self.addEventListener("fetch", (event) => {
  event.respondWith(
    caches.match(event.request).then((response) => {
      return response || fetch(event.request);
    })
  );
});