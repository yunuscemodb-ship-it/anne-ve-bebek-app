self.addEventListener("install", (event) => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

// Sunucudan (Web Push) gelen arka plan bildirimlerini yakala
self.addEventListener("push", (event) => {
  let data = {
    title: "Anne & Bebek Hatırlatıcı 🌸",
    body: "Bebeğinizin veya sizin günlük bakım rutini zamanı geldi.",
  };

  if (event.data) {
    try {
      data = event.data.json();
    } catch {
      data.body = event.data.text();
    }
  }

  event.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: "/anne-ve-bebek-app/icon-192.png",
      badge: "/anne-ve-bebek-app/icon-192.png",
      vibrate: [200, 100, 200],
      tag: "anne-bebek-reminder",
      renotify: true,
    })
  );
});

// Bildirime tıklandığında uygulamayı aç / öne getir
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ("focus" in client) return client.focus();
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow("/anne-ve-bebek-app/");
      }
    })
  );
});
