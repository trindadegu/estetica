-- Vida Espaço Estética — schema/migração Supabase (Next.js)
-- Idempotente: pode ser reaplicado preservando agendamentos e bloqueios existentes.
-- Rode no SQL Editor do Supabase em um projeto de DESENVOLVIMENTO primeiro.
-- Faça backup antes de aplicar em produção. Não coloque service_role no front-end.

create extension if not exists pgcrypto;
create extension if not exists btree_gist;

-- Catálogo (espelha src/lib/data.ts; durações/preços devem ser confirmados)
create table if not exists public.servicos (
  id text primary key,
  slug text unique,
  nome text not null,
  descricao text not null default '',
  preco numeric(10,2) not null check (preco >= 0),
  duracao_min int not null check (duracao_min between 10 and 480),
  ativo boolean not null default true
);

create table if not exists public.profissionais (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  ativo boolean not null default true
);

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  criado_em timestamptz not null default now()
);

create table if not exists public.agendamentos (
  id uuid primary key default gen_random_uuid(),
  servico_id text not null references public.servicos(slug),
  profissional_id uuid references public.profissionais(id),
  nome text not null check (char_length(trim(nome)) >= 2),
  telefone text not null check (telefone ~ '^[0-9]{10,13}$'),
  mensagem text check (mensagem is null or char_length(mensagem) <= 500),
  data date not null,
  horario_inicio time not null,
  duracao_min int not null check (duracao_min between 10 and 480),
  preco numeric(10,2) not null check (preco >= 0),
  status text not null default 'pendente'
    check (status in ('pendente','confirmado','cancelado','concluido')),
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  -- Expediente atual: ter–sex 09–18, sáb 09–16, dom/seg fechado.
  constraint agendamento_dia_aberto check (extract(dow from data) not in (0,1)),
  constraint agendamento_dentro_expediente check (
    horario_inicio >= time '09:00'
    and (horario_inicio + make_interval(mins => duracao_min)) <=
        case when extract(dow from data) = 6 then time '16:00' else time '18:00' end
  )
);

-- Anti-conflito considerando a DURAÇÃO: dois agendamentos ativos do mesmo
-- profissional (ou da agenda única, quando profissional_id é nulo via UUID fixo)
-- não podem se sobrepor no tempo.
alter table public.agendamentos
  drop constraint if exists agendamentos_sem_sobreposicao;
alter table public.agendamentos
  add constraint agendamentos_sem_sobreposicao
  exclude using gist (
    coalesce(profissional_id, '00000000-0000-0000-0000-000000000001'::uuid) with =,
    tsrange(
      (data + horario_inicio),
      (data + horario_inicio + make_interval(mins => duracao_min))
    ) with &&
  ) where (status in ('pendente','confirmado'));

create index if not exists agendamentos_data_idx on public.agendamentos(data, horario_inicio);
create index if not exists agendamentos_status_idx on public.agendamentos(status);

-- Função de autorização do painel
create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (select 1 from public.admin_users where user_id = auth.uid());
$$;

-- admin_users: ninguém lê/escreve via API; gerencie pelo SQL Editor.
-- Depois de criar o usuário em Authentication > Users, rode:
-- insert into public.admin_users (user_id)
-- select id from auth.users where email = 'admin@exemplo.com'
-- on conflict do nothing;

-- ---------------------------------------------------------------------------
-- Migração 2026-12-20: bloqueios de agenda + disponibilidade consistente
-- Preserva dados. Também alinha instalações onde servicos.id é uuid e o
-- identificador público usado pelo site é servicos.slug.
-- ---------------------------------------------------------------------------
alter table public.servicos add column if not exists slug text;
update public.servicos set slug = id::text where slug is null;
create unique index if not exists servicos_slug_uidx on public.servicos(slug);
alter table public.admin_users add column if not exists email text;
alter table public.agendamentos add column if not exists atualizado_em timestamptz not null default now();

-- Seed compatível com servicos.id text (instalação nova) ou uuid (produção).
do $$
declare
  v_id_type text;
begin
  select data_type into v_id_type
  from information_schema.columns
  where table_schema='public' and table_name='servicos' and column_name='id';
  if v_id_type = 'uuid' then
    insert into public.servicos (slug, nome, descricao, preco, duracao_min) values
    ('limpeza-de-pele','Limpeza de Pele','Tratamento profundo que remove impurezas e revitaliza a pele.',160.00,60),
    ('massagem-relaxante','Massagem Relaxante','Alívio do estresse e tensões musculares.',150.00,60),
    ('drenagem-linfatica','Drenagem Linfática','Reduz retenção de líquidos e melhora a circulação.',120.00,50),
    ('endermoterapia','Endermoterapia','Tratamento corporal contra celulite e flacidez.',79.99,40),
    ('peeling-de-diamante','Peeling de Diamante','Renovação celular para pele uniforme e radiante.',79.99,40),
    ('depilacao-a-laser','Depilação a Laser','Redução progressiva e duradoura dos pelos.',59.99,30),
    ('remocao-de-verrugas','Remoção de Verrugas','Procedimento com avaliação prévia.',99.99,30),
    ('spa-dos-pes','Spa dos Pés','Cuidado completo para pés macios e relaxados.',99.99,45)
    on conflict (slug) do update set nome=excluded.nome, descricao=excluded.descricao,
      preco=excluded.preco, duracao_min=excluded.duracao_min;
  else
    insert into public.servicos (id, slug, nome, descricao, preco, duracao_min)
    select slug, slug, nome, descricao, preco, duracao_min from (values
    ('limpeza-de-pele','Limpeza de Pele','Tratamento profundo que remove impurezas e revitaliza a pele.',160.00,60),
    ('massagem-relaxante','Massagem Relaxante','Alívio do estresse e tensões musculares.',150.00,60),
    ('drenagem-linfatica','Drenagem Linfática','Reduz retenção de líquidos e melhora a circulação.',120.00,50),
    ('endermoterapia','Endermoterapia','Tratamento corporal contra celulite e flacidez.',79.99,40),
    ('peeling-de-diamante','Peeling de Diamante','Renovação celular para pele uniforme e radiante.',79.99,40),
    ('depilacao-a-laser','Depilação a Laser','Redução progressiva e duradoura dos pelos.',59.99,30),
    ('remocao-de-verrugas','Remoção de Verrugas','Procedimento com avaliação prévia.',99.99,30),
    ('spa-dos-pes','Spa dos Pés','Cuidado completo para pés macios e relaxados.',99.99,45)
    ) as seed(slug, nome, descricao, preco, duracao_min)
    on conflict (slug) do update set nome=excluded.nome, descricao=excluded.descricao,
      preco=excluded.preco, duracao_min=excluded.duracao_min;
  end if;
end $$;


create table if not exists public.bloqueios_agenda (
  id uuid primary key default gen_random_uuid(),
  profissional_id uuid references public.profissionais(id) on delete cascade,
  data date not null,
  horario_inicio time not null,
  horario_fim time not null,
  motivo text check (motivo is null or char_length(trim(motivo)) between 2 and 160),
  criado_por uuid references auth.users(id) on delete set null,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  constraint bloqueio_fim_depois_inicio check (horario_fim > horario_inicio)
);

alter table public.bloqueios_agenda
  drop constraint if exists bloqueios_sem_sobreposicao;
alter table public.bloqueios_agenda
  add constraint bloqueios_sem_sobreposicao
  exclude using gist (
    coalesce(profissional_id, '00000000-0000-0000-0000-000000000001'::uuid) with =,
    tsrange((data + horario_inicio), (data + horario_fim)) with &&
  );

create index if not exists bloqueios_agenda_data_idx
  on public.bloqueios_agenda(data, horario_inicio);

create or replace function public.tocar_atualizado_em()
returns trigger language plpgsql as $$
begin
  new.atualizado_em = now();
  return new;
end;
$$;

drop trigger if exists agendamentos_tocar_atualizado_em on public.agendamentos;
create trigger agendamentos_tocar_atualizado_em
before update on public.agendamentos
for each row execute function public.tocar_atualizado_em();

drop trigger if exists bloqueios_tocar_atualizado_em on public.bloqueios_agenda;
create trigger bloqueios_tocar_atualizado_em
before update on public.bloqueios_agenda
for each row execute function public.tocar_atualizado_em();

-- Conflito entre tabelas não cabe em exclusion constraint: triggers com lock
-- transacional por data/profissional fecham a corrida entre reserva e bloqueio.
create or replace function public.validar_agendamento_sem_bloqueio()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.status in ('pendente','confirmado') then
    perform pg_advisory_xact_lock(hashtextextended(
      'agenda:' || new.data::text || ':' || coalesce(new.profissional_id::text,'unica'), 0));
    if exists (
      select 1 from public.bloqueios_agenda b
      where b.data = new.data
        and (b.profissional_id is null or new.profissional_id is null or b.profissional_id = new.profissional_id)
        and b.horario_inicio < (new.horario_inicio + make_interval(mins => new.duracao_min))::time
        and new.horario_inicio < b.horario_fim
    ) then
      raise exception 'Horário bloqueado pela equipe' using errcode = '23P01';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists agendamentos_sem_bloqueio on public.agendamentos;
create trigger agendamentos_sem_bloqueio
before insert or update of data, horario_inicio, duracao_min, profissional_id, status
on public.agendamentos
for each row execute function public.validar_agendamento_sem_bloqueio();

create or replace function public.validar_bloqueio_sem_agendamento()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  perform pg_advisory_xact_lock(hashtextextended(
    'agenda:' || new.data::text || ':' || coalesce(new.profissional_id::text,'unica'), 0));
  if exists (
    select 1 from public.agendamentos a
    where a.data = new.data
      and a.status in ('pendente','confirmado')
      and (new.profissional_id is null or a.profissional_id is null or a.profissional_id = new.profissional_id)
      and a.horario_inicio < new.horario_fim
      and new.horario_inicio < (a.horario_inicio + make_interval(mins => a.duracao_min))::time
  ) then
    raise exception 'Já existe agendamento ativo nesse período; remarque ou cancele antes de bloquear'
      using errcode = '23P01';
  end if;
  return new;
end;
$$;

drop trigger if exists bloqueios_sem_agendamento on public.bloqueios_agenda;
create trigger bloqueios_sem_agendamento
before insert or update of data, horario_inicio, horario_fim, profissional_id
on public.bloqueios_agenda
for each row execute function public.validar_bloqueio_sem_agendamento();

-- RPC pública única: agendamentos ativos + bloqueios, sem dados pessoais.
-- Drop das assinaturas antigas porque o tipo de retorno foi padronizado.
drop function if exists public.horarios_ocupados(date);
drop function if exists public.horarios_ocupados(date, uuid);
create function public.horarios_ocupados(p_data date)
returns table (inicio time, fim time)
language sql stable security definer set search_path = public as $$
  select horario_inicio as inicio,
         (horario_inicio + make_interval(mins => duracao_min))::time as fim
  from public.agendamentos
  where data = p_data and status in ('pendente','confirmado')
  union all
  select horario_inicio, horario_fim
  from public.bloqueios_agenda
  where data = p_data
  order by 1;
$$;
revoke all on function public.horarios_ocupados(date) from public;
grant execute on function public.horarios_ocupados(date) to anon, authenticated;

alter table public.bloqueios_agenda enable row level security;

-- Remove policies antigas/divergentes das tabelas do produto e recria o
-- conjunto canônico abaixo. Não apaga registros.
do $$
declare pol record;
begin
  for pol in
    select schemaname, tablename, policyname
    from pg_policies
    where schemaname = 'public'
      and tablename in ('servicos','profissionais','agendamentos','bloqueios_agenda')
  loop
    execute format('drop policy if exists %I on %I.%I', pol.policyname, pol.schemaname, pol.tablename);
  end loop;
end $$;

create policy servicos_leitura_publica on public.servicos
  for select to anon, authenticated using (ativo);
create policy profissionais_leitura_publica on public.profissionais
  for select to anon, authenticated using (ativo);
create policy agendamentos_criar_publico on public.agendamentos
  for insert to anon, authenticated
  with check (status = 'pendente' and data >= current_date);
create policy agendamentos_admin_select on public.agendamentos
  for select to authenticated using (public.is_admin());
create policy agendamentos_admin_update on public.agendamentos
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy agendamentos_admin_delete on public.agendamentos
  for delete to authenticated using (public.is_admin());
create policy bloqueios_admin_select on public.bloqueios_agenda
  for select to authenticated using (public.is_admin());
create policy bloqueios_admin_insert on public.bloqueios_agenda
  for insert to authenticated with check (public.is_admin());
create policy bloqueios_admin_update on public.bloqueios_agenda
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy bloqueios_admin_delete on public.bloqueios_agenda
  for delete to authenticated using (public.is_admin());

revoke all on public.bloqueios_agenda from anon;
grant select on public.servicos, public.profissionais to anon, authenticated;
grant insert on public.agendamentos to anon, authenticated;
grant select, update, delete on public.agendamentos to authenticated;
grant select, insert, update, delete on public.bloqueios_agenda to authenticated;

alter table public.servicos enable row level security;
alter table public.profissionais enable row level security;
alter table public.admin_users enable row level security;
alter table public.agendamentos enable row level security;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;
