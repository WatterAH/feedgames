export interface PushSubscription {
  endpoint: string;
  keys: {
    p256dh: string;
    auth: string;
  };
}

export interface Notification {
  title: string;
  body: string;
  url: string;
  tag: string;
}
