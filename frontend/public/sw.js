// Safari cancels the subscription when a push does not show a notification.
const canSkip = /Chrome|Firefox/.test(navigator.userAgent);

const getPages = () =>
  self.clients.matchAll({ type: "window", includeUncontrolled: true });

const show = async ({ title, body, url, tag }) => {
  const pages = await getPages();
  const isOpen = pages.some((page) => page.visibilityState === "visible");
  if (canSkip && isOpen) return;

  await self.registration.showNotification(title, {
    body,
    tag,
    renotify: tag.startsWith("party"),
    icon: "/icons/192.png",
    badge: "/icons/badge.png",
    data: { url },
  });
};

const open = async (url) => {
  const [page] = await getPages();
  if (!page) return self.clients.openWindow(url);

  page.postMessage({ url });
  return page.focus();
};

self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("push", (event) => {
  event.waitUntil(show(event.data.json()));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(open(event.notification.data.url));
});
