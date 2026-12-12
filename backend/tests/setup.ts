import webpush from "web-push";

const vapid = webpush.generateVAPIDKeys();

process.env.NODE_ENV = "test";
process.env.JWT_KEY = "test-key";
process.env.YOUTUBE_API_KEY = "test-youtube-key";
process.env.BOTS_KEY = "test-bots-key";
process.env.PURGE_KEY = "test-purge-key";
process.env.SUPABASE_URL = "http://127.0.0.1:1";
process.env.SUPABASE_KEY = "test-supabase-key";
process.env.CLIENT_URL = "http://client.test";
process.env.VAPID_PUBLIC_KEY = vapid.publicKey;
process.env.VAPID_PRIVATE_KEY = vapid.privateKey;
