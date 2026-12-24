-- PARTE 1: conta, saves na nuvem, ranking e amigos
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

-- PARTE 2: temporada online com amigos
-- Gestão FC (Brassfut): temporada online com amigos (salas de 2 ou 3 jogadores).
-- Cole TUDO no Supabase › SQL Editor › New query e clique em Run. Pode rodar de novo sem problema.
-- Não usa login: quem cria a sala recebe um código para passar ao amigo, e cada jogador guarda uma chave secreta (token) no aparelho.
-- As tabelas ficam fechadas para o aplicativo; ele só consegue chamar as funções abaixo, sempre com o token do jogador.

create table if not exists public.ts_salas (
  id bigint generated always as identity primary key,
  codigo text not null unique check (codigo ~ '^[A-Z2-9]{6}$'),
  semente bigint not null,
  seq integer not null default 0,              -- número da última jogada: a ordem dela decide quem contratou primeiro
  criada timestamptz not null default now(),
  mexida timestamptz not null default now()
);
create table if not exists public.ts_jogadores (
  token uuid primary key default gen_random_uuid(),
  sala bigint not null references public.ts_salas (id) on delete cascade,
  lugar smallint not null check (lugar between 0 and 2),   -- 0 = quem criou, 1 e 2 = amigos
  nick text not null check (char_length(nick) between 1 and 20),
  clube text not null check (char_length(clube) between 1 and 40),
  visto timestamptz not null default now(),
  unique (sala, lugar),
  unique (sala, clube)
);
create table if not exists public.ts_jogadas (
  sala bigint not null references public.ts_salas (id) on delete cascade,
  seq integer not null,
  lugar smallint not null,
  tipo text not null check (tipo ~ '^[a-z]{1,12}$'),
  chave text not null check (char_length(chave) between 1 and 60),   -- repetir o envio (internet caiu) não duplica a jogada
  dados jsonb not null,
  primary key (sala, seq),
  unique (sala, lugar, chave)
);

-- quem rodou a versão antiga deste arquivo tinha só dois lugares
alter table public.ts_jogadores drop constraint if exists ts_jogadores_lugar_check;
alter table public.ts_jogadores add constraint ts_jogadores_lugar_check check (lugar between 0 and 2);

alter table public.ts_salas enable row level security;
alter table public.ts_jogadores enable row level security;
alter table public.ts_jogadas enable row level security;
revoke all on public.ts_salas, public.ts_jogadores, public.ts_jogadas from public, anon, authenticated;

create or replace function public.ts_estado(p_sala bigint)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('codigo', s.codigo, 'semente', s.semente, 'seq', s.seq,
    'jogadores', (select jsonb_agg(jsonb_build_object('lugar', j.lugar, 'nick', j.nick, 'clube', j.clube,
      'longe', floor(extract(epoch from now() - j.visto))::int) order by j.lugar) from public.ts_jogadores j where j.sala = s.id))
  from public.ts_salas s where s.id = p_sala;
$$;

create or replace function public.ts_criar(p_nick text, p_clube text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_id bigint; v_cod text; v_tok uuid; a constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; i int;
begin
  delete from public.ts_salas where mexida < now() - interval '60 days';
  if (select count(*) from public.ts_salas where criada > now() - interval '1 hour') > 300 then raise exception 'muitas_salas'; end if;
  loop
    v_cod := '';
    for i in 1..6 loop v_cod := v_cod || substr(a, 1 + floor(random() * length(a))::int, 1); end loop;
    begin
      insert into public.ts_salas (codigo, semente) values (v_cod, floor(random() * 4294967295)::bigint) returning id into v_id;
      exit;
    exception when unique_violation then null;
    end;
  end loop;
  insert into public.ts_jogadores (sala, lugar, nick, clube) values (v_id, 0, trim(p_nick), p_clube) returning token into v_tok;
  return jsonb_build_object('token', v_tok, 'lugar', 0, 'sala', public.ts_estado(v_id));
end $$;

create or replace function public.ts_ver(p_codigo text)
returns jsonb language sql stable security definer set search_path = '' as $$
  select public.ts_estado(s.id) - 'semente' from public.ts_salas s where s.codigo = upper(trim(p_codigo));
$$;

-- tamanho da sala: vem no texto do clube de quem criou ("Flamengo|200|3"); sem ele, são dois
create or replace function public.ts_vagas(p_sala bigint)
returns integer language sql stable security definer set search_path = '' as $$
  select case when split_part(j.clube, '|', 3) = '3' then 3 else 2 end from public.ts_jogadores j where j.sala = p_sala and j.lugar = 0;
$$;

create or replace function public.ts_entrar(p_codigo text, p_nick text, p_clube text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_id bigint; v_tok uuid; v_n integer; v_lugar smallint;
begin
  select id into v_id from public.ts_salas where codigo = upper(trim(p_codigo)) for update;
  if v_id is null then raise exception 'sala_nao_existe'; end if;
  v_n := public.ts_vagas(v_id);
  -- versões antigas do jogo só sabem jogar em dois e começariam a temporada antes da hora
  if v_n > 2 and split_part(p_clube, '|', 3) <> v_n::text then raise exception 'atualize o jogo para entrar em sala de 3 jogadores'; end if;
  select min(g) into v_lugar from generate_series(1, v_n - 1) g where not exists (select 1 from public.ts_jogadores where sala = v_id and lugar = g);
  if v_lugar is null then raise exception 'sala_cheia'; end if;
  if exists (select 1 from public.ts_jogadores where sala = v_id and split_part(clube, '|', 1) = split_part(p_clube, '|', 1)) then raise exception 'clube_ocupado'; end if;
  insert into public.ts_jogadores (sala, lugar, nick, clube) values (v_id, v_lugar, trim(p_nick), p_clube) returning token into v_tok;
  update public.ts_salas set mexida = now() where id = v_id;
  return jsonb_build_object('token', v_tok, 'lugar', v_lugar, 'sala', public.ts_estado(v_id));
end $$;

-- desistir antes de a sala encher: o lugar fica livre de novo; se foi quem criou, a sala some. Devolve false se a temporada já começou.
create or replace function public.ts_desistir(p_token uuid)
returns boolean language plpgsql security definer set search_path = '' as $$
declare v_sala bigint; v_lugar smallint;
begin
  select sala, lugar into v_sala, v_lugar from public.ts_jogadores where token = p_token;
  if v_sala is null then raise exception 'token_invalido'; end if;
  perform 1 from public.ts_salas where id = v_sala for update;
  if (select count(*) from public.ts_jogadores where sala = v_sala) >= public.ts_vagas(v_sala)
    or exists (select 1 from public.ts_jogadas where sala = v_sala) then return false; end if;
  if v_lugar = 0 then delete from public.ts_salas where id = v_sala; else delete from public.ts_jogadores where token = p_token; end if;
  return true;
end $$;

-- grava uma jogada e devolve o número dela. O "for update" faz duas jogadas ao mesmo tempo entrarem em fila.
create or replace function public.ts_enviar(p_token uuid, p_tipo text, p_chave text, p_dados jsonb)
returns integer language plpgsql security definer set search_path = '' as $$
declare v_sala bigint; v_lugar smallint; v_seq integer;
begin
  select sala, lugar into v_sala, v_lugar from public.ts_jogadores where token = p_token;
  if v_sala is null then raise exception 'token_invalido'; end if;
  if octet_length(p_dados::text) > (case when p_tipo = 'mundo' then 9000000 else 400000 end) then raise exception 'grande_demais'; end if;
  select seq into v_seq from public.ts_salas where id = v_sala for update;
  if v_seq >= 6000 then raise exception 'sala_esgotada'; end if;
  if exists (select 1 from public.ts_jogadas where sala = v_sala and lugar = v_lugar and chave = p_chave) then
    return (select seq from public.ts_jogadas where sala = v_sala and lugar = v_lugar and chave = p_chave);
  end if;
  v_seq := v_seq + 1;
  insert into public.ts_jogadas (sala, seq, lugar, tipo, chave, dados) values (v_sala, v_seq, v_lugar, p_tipo, p_chave, p_dados);
  update public.ts_salas set seq = v_seq, mexida = now() where id = v_sala;
  -- só a cópia mais nova do mundo interessa
  if p_tipo = 'mundo' then update public.ts_jogadas set dados = '{}'::jsonb where sala = v_sala and tipo = 'mundo' and seq < v_seq; end if;
  return v_seq;
end $$;

create or replace function public.ts_ler(p_token uuid, p_desde integer)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_sala bigint; v_lugar smallint;
begin
  select sala, lugar into v_sala, v_lugar from public.ts_jogadores where token = p_token;
  if v_sala is null then raise exception 'token_invalido'; end if;
  update public.ts_jogadores set visto = now() where token = p_token and visto < now() - interval '5 seconds';
  return jsonb_build_object('sala', public.ts_estado(v_sala), 'jogadas', coalesce((
    select jsonb_agg(jsonb_build_object('s', x.seq, 'l', x.lugar, 't', x.tipo, 'k', x.chave, 'd', x.dados) order by x.seq)
    from (select * from public.ts_jogadas where sala = v_sala and seq > p_desde order by seq limit 40) x), '[]'::jsonb));
end $$;

revoke all on function public.ts_estado(bigint), public.ts_vagas(bigint) from public, anon, authenticated;
revoke all on function public.ts_criar(text, text), public.ts_ver(text), public.ts_entrar(text, text, text),
  public.ts_enviar(uuid, text, text, jsonb), public.ts_ler(uuid, integer), public.ts_desistir(uuid) from public;
grant execute on function public.ts_criar(text, text), public.ts_ver(text), public.ts_entrar(text, text, text),
  public.ts_enviar(uuid, text, text, jsonb), public.ts_ler(uuid, integer), public.ts_desistir(uuid) to anon, authenticated;
