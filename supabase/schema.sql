begin;

create schema chapter_private;
revoke all on schema chapter_private from public, anon, authenticated;
create table chapter_private.partners (
    slot smallint primary key check (slot in (1, 2)),
    email text not null unique check (email = lower(trim(email)))
);
revoke all on chapter_private.partners from public, anon, authenticated;

create function chapter_private.permitted() returns boolean
language sql stable security definer set search_path = '' as $$
    select exists (
        select 1 from auth.users u
        join chapter_private.partners p on p.email = lower(u.email)
        where u.id = (select auth.uid()) and u.email_confirmed_at is not null
    );
$$;
revoke execute on function chapter_private.permitted() from public, anon;
grant usage on schema chapter_private to authenticated;
grant execute on function chapter_private.permitted() to authenticated;

create table public.chapter_plan (
    id integer primary key default 1 check (id = 1),
    revision bigint not null default 0,
    payload jsonb check (jsonb_typeof(payload) = 'object'
        and octet_length(payload::text) <= 2000000)
);

alter table public.chapter_plan enable row level security;
revoke all on public.chapter_plan from public, anon, authenticated;
grant select (id, revision, payload), update (payload) on public.chapter_plan to authenticated;

create policy partners_read on public.chapter_plan for select to authenticated
    using ((select chapter_private.permitted()));

create policy partners_write on public.chapter_plan for update to authenticated
    using ((select chapter_private.permitted()))
    with check ((select chapter_private.permitted()));

create function public.chapter_increment() returns trigger
language plpgsql set search_path = '' as $$
begin
    new.revision := old.revision + 1;
    return new;
end
$$;
revoke execute on function public.chapter_increment() from public, anon, authenticated;
create trigger chapter_updated before update on public.chapter_plan
    for each row execute function public.chapter_increment();

insert into public.chapter_plan default values;
commit;
