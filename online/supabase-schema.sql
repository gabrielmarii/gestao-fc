-- Gestão FC (Brassfut) — modo online, fase 1: conta, save na nuvem, ranking e amigos.
-- Cole TUDO no Supabase › SQL Editor › New query e clique em Run. Pode rodar de novo sem problema.
-- Segurança: cada tabela tem RLS (Row Level Security). O app usa só a chave pública (anon/publishable);
-- nunca coloque a chave service_role/secret no jogo.

-- ---------- PERFIS (apelido público usado no ranking e na lista de amigos) ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  nick text not null check (char_length(nick) between 3 and 20 and nick ~ '^[A-Za-z0-9_À-ÿ .-]+$'),
  created_at timestamptz not null default now()
);
create unique index if not exists profiles_nick_lower on public.profiles (lower(nick));

-- ---------- SAVES NA NUVEM (uma linha por espaço de save: gestaofc5, gestaofc5_s2, gestaofc5_fem, gestaofc5_kl, gestaofc5_perfil) ----------
create table if not exists public.saves (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  slot text not null check (slot ~ '^[a-z0-9_]{1,40}$'),
  rev integer not null default 1 check (rev >= 1),          -- número da versão: o app só grava se ninguém gravou antes (evita perder progresso)
  data text not null check (octet_length(data) <= 12000000),
  hash text not null check (char_length(hash) <= 40),
  meta jsonb not null default '{}'::jsonb check (octet_length(meta::text) <= 4000),   -- resumo: clube, temporada, treinador
  device text check (char_length(device) <= 60),
  updated_at timestamptz not null default now(),
  primary key (user_id, slot)
);

-- ---------- RANKING (calculado no aparelho a partir das estatísticas de todas as carreiras) ----------
create table if not exists public.ranking (
  user_id uuid primary key default auth.uid() references public.profiles (id) on delete cascade,
  score integer not null default 0 check (score between 0 and 50000000),
  titles integer not null default 0 check (titles between 0 and 100000),
  seasons integer not null default 0 check (seasons between 0 and 100000),
  games integer not null default 0 check (games between 0 and 10000000),
  wins integer not null default 0 check (wins between 0 and 10000000),
  careers integer not null default 0 check (careers between 0 and 1000),
  best text check (char_length(best) <= 80),
  updated_at timestamptz not null default now()
);
create index if not exists ranking_score on public.ranking (score desc);

-- ---------- AMIGOS (seguir pelo apelido, sem precisar de aceite) ----------
create table if not exists public.friends (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  friend_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, friend_id),
  check (user_id <> friend_id)
);

-- ---------- PERMISSÕES (desde 2026 o Supabase não libera tabelas novas sozinho) ----------
grant usage on schema public to anon, authenticated;
grant select on public.profiles, public.ranking to anon, authenticated;
grant insert, update, delete on public.profiles, public.ranking to authenticated;
grant select, insert, update, delete on public.saves, public.friends to authenticated;
grant all on public.profiles, public.saves, public.ranking, public.friends to service_role;

alter table public.profiles enable row level security;
alter table public.saves enable row level security;
alter table public.ranking enable row level security;
alter table public.friends enable row level security;

drop policy if exists "perfis visiveis" on public.profiles;
drop policy if exists "criar meu perfil" on public.profiles;
drop policy if exists "editar meu perfil" on public.profiles;
drop policy if exists "apagar meu perfil" on public.profiles;
create policy "perfis visiveis" on public.profiles for select to anon, authenticated using (true);
create policy "criar meu perfil" on public.profiles for insert to authenticated with check ((select auth.uid()) = id);
create policy "editar meu perfil" on public.profiles for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
create policy "apagar meu perfil" on public.profiles for delete to authenticated using ((select auth.uid()) = id);

drop policy if exists "meus saves" on public.saves;
create policy "meus saves" on public.saves for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

drop policy if exists "ranking visivel" on public.ranking;
drop policy if exists "meu ranking insert" on public.ranking;
drop policy if exists "meu ranking update" on public.ranking;
drop policy if exists "meu ranking delete" on public.ranking;
create policy "ranking visivel" on public.ranking for select to anon, authenticated using (true);
create policy "meu ranking insert" on public.ranking for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "meu ranking update" on public.ranking for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "meu ranking delete" on public.ranking for delete to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "meus amigos" on public.friends;
create policy "meus amigos" on public.friends for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- ---------- EXCLUIR CONTA (exigência da Play Store): apaga o usuário e, em cascata, perfil, saves, ranking e amigos ----------
create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'não autenticado';
  end if;
  delete from auth.users where id = auth.uid();
end;
$$;
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
