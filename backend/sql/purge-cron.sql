-- Run once, after account-deletion.sql and after setting PURGE_KEY on Fly
-- (fly secrets set PURGE_KEY=...). Replace <PURGE_KEY> below with that value.
-- Needs the pg_cron and pg_net extensions (Database > Extensions).

select vault.create_secret('<PURGE_KEY>', 'purge_key');

select cron.schedule(
  'purge-deleted-accounts',
  '0 9 * * *',
  $$
  select net.http_post(
    url := 'https://craftfeed.fly.dev/service/purge',
    headers := jsonb_build_object(
      'x-purge-key',
      (select decrypted_secret from vault.decrypted_secrets where name = 'purge_key')
    )
  );
  $$
);
