-- Run before deploying the backend: the post query reads users.bot.
alter table users add column if not exists bot boolean not null default false;

update users set bot = true where id = 'b22b44a0-5663-4091-9d7e-876e9e47c7ca';
