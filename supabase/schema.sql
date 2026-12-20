-- Vida Espaço Estética — schema Supabase (Next.js)
-- Rode no SQL Editor do Supabase em um projeto de DESENVOLVIMENTO primeiro.
-- Faça backup antes de aplicar em produção. Não coloque service_role no front-end.

create extension if not exists pgcrypto;
create extension if not exists btree_gist;

-- Catálogo (espelha src/lib/data.ts; durações/preços devem ser confirmados)
create table if not exists public.servicos (
  id text primary key,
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
  servico_id text not null references public.servicos(id),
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

insert into public.servicos (id, nome, descricao, preco, duracao_min) values
  ('limpeza-de-pele','Limpeza de Pele','Tratamento profundo que remove impurezas e revitaliza a pele.',160.00,60),
  ('massagem-relaxante','Massagem Relaxante','Alívio do estresse e tensões musculares.',150.00,60),
  ('drenagem-linfatica','Drenagem Linfática','Reduz retenção de líquidos e melhora a circulação.',120.00,50),
  ('endermoterapia','Endermoterapia','Tratamento corporal contra celulite e flacidez.',79.99,40),
  ('peeling-de-diamante','Peeling de Diamante','Renovação celular para pele uniforme e radiante.',79.99,40),
  ('depilacao-a-laser','Depilação a Laser','Redução progressiva e duradoura dos pelos.',59.99,30),
  ('remocao-de-verrugas','Remoção de Verrugas','Procedimento com avaliação prévia.',99.99,30),
  ('spa-dos-pes','Spa dos Pés','Cuidado completo para pés macios e relaxados.',99.99,45)
on conflict (id) do update set
  nome = excluded.nome, descricao = excluded.descricao,
  preco = excluded.preco, duracao_min = excluded.duracao_min;

-- Função de autorização do painel
create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (select 1 from public.admin_users where user_id = auth.uid());
$$;

-- Disponibilidade pública SEM dados pessoais: só início/fim ocupados.
create or replace function public.horarios_ocupados(p_data date)
returns table (inicio time, fim time)
language sql stable security definer set search_path = public
as $$
  select horario_inicio,
         (horario_inicio + make_interval(mins => duracao_min))::time
  from public.agendamentos
  where data = p_data and status in ('pendente','confirmado')
  order by horario_inicio;
$$;

revoke all on function public.horarios_ocupados(date) from public;
grant execute on function public.horarios_ocupados(date) to anon, authenticated;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

alter table public.servicos enable row level security;
alter table public.profissionais enable row level security;
alter table public.admin_users enable row level security;
alter table public.agendamentos enable row level security;

drop policy if exists servicos_leitura_publica on public.servicos;
create policy servicos_leitura_publica on public.servicos
  for select to anon, authenticated using (ativo);

drop policy if exists profissionais_leitura_publica on public.profissionais;
create policy profissionais_leitura_publica on public.profissionais
  for select to anon, authenticated using (ativo);

-- Cliente anônimo: SOMENTE criar agendamento pendente. Não lista, não altera.
drop policy if exists agendamentos_criar_publico on public.agendamentos;
create policy agendamentos_criar_publico on public.agendamentos
  for insert to anon, authenticated
  with check (status = 'pendente' and data >= current_date);

-- Admin autorizado: lista, confirma, cancela, remarca e exclui.
drop policy if exists agendamentos_admin_select on public.agendamentos;
create policy agendamentos_admin_select on public.agendamentos
  for select to authenticated using (public.is_admin());

drop policy if exists agendamentos_admin_update on public.agendamentos;
create policy agendamentos_admin_update on public.agendamentos
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists agendamentos_admin_delete on public.agendamentos;
create policy agendamentos_admin_delete on public.agendamentos
  for delete to authenticated using (public.is_admin());

-- admin_users: ninguém lê/escreve via API; gerencie pelo SQL Editor.
-- Depois de criar o usuário em Authentication > Users, rode:
-- insert into public.admin_users (user_id)
-- select id from auth.users where email = 'admin@exemplo.com'
-- on conflict do nothing;
