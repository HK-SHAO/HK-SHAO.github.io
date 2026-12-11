async function retire() {
  try {
    const oldCaches = (await caches.keys()).filter((key) => /^shao-fun-[a-f0-9]{12}$/.test(key));
    await Promise.all(oldCaches.map((key) => caches.delete(key)));
  } finally {
    await self.registration.unregister();
  }
}

self.addEventListener("install", (event) => event.waitUntil(self.skipWaiting()));
self.addEventListener("activate", (event) => event.waitUntil(retire()));
