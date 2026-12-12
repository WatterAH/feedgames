alter table public.users add column delete_at timestamptz;

create index users_delete_at_idx on public.users (delete_at)
  where delete_at is not null;

-- Deleting a user must take everything of theirs with it. Pointers that only
-- say "who was last" or "what this replies to" are cleared instead, so a party
-- or someone else's message survives.
do $$
declare
  fk record;
  rule text;
  definition text;
begin
  for fk in
    select
      c.conname,
      c.conrelid::regclass as source,
      c.confrelid::regclass as target,
      pg_get_constraintdef(c.oid) as current
    from pg_constraint c
    where c.contype = 'f'
      and c.connamespace = 'public'::regnamespace
      and c.confrelid in (
        'public.users'::regclass,
        'public.posts'::regclass,
        'public.messages'::regclass
      )
  loop
    rule := case
      when fk.current like '%(last_message_user_id)%' then 'SET NULL'
      when fk.current like '%(reply_to)%' then 'SET NULL'
      when fk.target = 'public.messages'::regclass then null
      else 'CASCADE'
    end;

    continue when rule is null;
    continue when fk.current like '%ON DELETE ' || rule || '%';

    definition := regexp_replace(
      fk.current,
      ' ON DELETE (CASCADE|SET NULL|SET DEFAULT|RESTRICT|NO ACTION)',
      ''
    ) || ' ON DELETE ' || rule;

    execute format(
      'alter table %s drop constraint %I, add constraint %I %s',
      fk.source,
      fk.conname,
      fk.conname,
      definition
    );

    raise notice '% on %: %', fk.conname, fk.source, rule;
  end loop;
end
$$;
