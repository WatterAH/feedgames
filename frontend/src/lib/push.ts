import pushRouter from "@/routes/push";

export const isPushSupported = () =>
  "serviceWorker" in navigator &&
  "PushManager" in window &&
  "Notification" in window;

export const subscribe = async () => {
  await navigator.serviceWorker.register("/sw.js");
  const registration = await navigator.serviceWorker.ready;

  const applicationServerKey = await pushRouter.key();
  const subscription = await registration.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey,
  });

  await pushRouter.save(subscription);
};

export const unsubscribe = async () => {
  if (!isPushSupported()) return;

  try {
    const registration = await navigator.serviceWorker.getRegistration();
    const subscription = await registration?.pushManager.getSubscription();
    if (!subscription) return;

    const deletion = pushRouter.delete(subscription.endpoint);
    deletion.catch(() => {});

    await subscription.unsubscribe();
  } catch (_error) {
    return;
  }
};
