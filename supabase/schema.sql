-- Vida Espaço Estética — schema e políticas RLS do Supabase
-- =====================================================================
-- COMO USAR (manual, uma vez, no painel do Supabase):
--   1. Faça backup/exporte a tabela atual, se já houver agendamentos.
--   2. Revise este arquivo inteiro antes de executar.
--   3. Execute no SQL Editor do projeto de DESENVOLVIMENTO primeiro.
--   4. Crie o usuário admin em Authentication > Users (e-mail + senha forte).
--   5. Insira esse usuário em public.admin_users (exemplo no fim do arquivo).
--   6. Teste: cliente anônimo agenda e vê horários ocupados, mas NÃO lista
--      agendamentos; admin logado lista/filtra/exclui; outro usuário
--      autenticado sem estar em admin_users não vê nada.
--
-- Este arquivo NÃO foi aplicado automaticamente a nenhum banco.
-- A chave "anon" do front-end é pública por desenho; a proteção real
-- são estas políticas RLS. Nunca exponha a chave service_role no site.
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------
-- Tabela de agendamentos
-- Regra atual do site: um agendamento por data+horário (independente do
-- serviço), horários fixos de hora em hora, fechado domingo e segunda.
-- ---------------------------------------------------------------------
create table if not exists public.agendamentos (
  id         bigint generated always as identity primary key,
  nome       text not null check (char_length(trim(nome)) between 2 and 120),
  telefone   text not null check (char_length(regexp_replace(telefone, '\D', '', 'g')) between 10 and 11),
  servico    text not null check (char_length(trim(servico)) between 2 and 120),
  data       date not null,
  horario    time not null check (
               horario in (time '09:00', time '10:00', time '11:00',
                           time '13:00', time '14:00', time '15:00',
                           time '16:00', time '17:00', time '18:00')
             ),
  mensagem   text check (mensagem is null or char_length(mensagem) <= 500),
  created_at timestamptz not null default now(),
  constraint agendamentos_data_horario_unico unique (data, horario)
);

-- Se a tabela já existia em formato antigo, garante a coluna de mensagem.
alter table public.agendamentos
  add column if not exists mensagem text
  check (mensagem is null or char_length(mensagem) <= 500);

-- Se a tabela antiga não tinha a constraint única, adicione manualmente
-- depois de resolver duplicidades:
--   alter table public.agendamentos
--     add constraint agendamentos_data_horario_unico unique (data, horario);

create index if not exists agendamentos_data_idx
  on public.agendamentos (data, horario);

-- ---------------------------------------------------------------------
-- Administradores autorizados (usuários do Supabase Auth)
-- ---------------------------------------------------------------------
create table if not exists public.admin_users (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  email      text,
  created_at timestamptz not null default now()
);

-- Função auxiliar: o usuário logado é admin autorizado?
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admin_users where user_id = auth.uid()
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

-- ---------------------------------------------------------------------
-- Disponibilidade mínima para o público: só horários ocupados,
-- sem nome, telefone, serviço ou mensagem.
-- ---------------------------------------------------------------------
create or replace function public.horarios_ocupados(p_data date)
returns table (horario time)
language sql
stable
security definer
set search_path = public
as $$
  select a.horario
  from public.agendamentos a
  where a.data = p_data
  order by a.horario;
$$;

revoke all on function public.horarios_ocupados(date) from public;
grant execute on function public.horarios_ocupados(date) to anon, authenticated;

-- ---------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------
alter table public.agendamentos enable row level security;
alter table public.admin_users  enable row level security;

-- Permissões de tabela mínimas (RLS filtra as linhas por cima disso).
revoke all on public.agendamentos from anon, authenticated;
revoke all on public.admin_users  from anon, authenticated;
grant insert on public.agendamentos to anon;
grant select, delete on public.agendamentos to authenticated;
grant select on public.admin_users to authenticated;

-- Cliente anônimo: só insere agendamento futuro, em dia aberto
-- (terça a sábado). Não lê, não altera, não exclui.
drop policy if exists "anon insere agendamento" on public.agendamentos;
create policy "anon insere agendamento"
  on public.agendamentos
  for insert
  to anon
  with check (
    data >= current_date
    and extract(isodow from data) between 2 and 6  -- 2=terça ... 6=sábado
  );

-- Admin autorizado: lista agendamentos.
drop policy if exists "admin lista agendamentos" on public.agendamentos;
create policy "admin lista agendamentos"
  on public.agendamentos
  for select
  to authenticated
  using (public.is_admin());

-- Admin autorizado: exclui agendamentos.
drop policy if exists "admin exclui agendamentos" on public.agendamentos;
create policy "admin exclui agendamentos"
  on public.agendamentos
  for delete
  to authenticated
  using (public.is_admin());

-- Usuário autenticado só enxerga a própria linha em admin_users
-- (serve para o painel confirmar autorização; ninguém se auto-promove).
drop policy if exists "usuario ve a propria autorizacao" on public.admin_users;
create policy "usuario ve a propria autorizacao"
  on public.admin_users
  for select
  to authenticated
  using (user_id = auth.uid());

-- Nenhuma política de INSERT/UPDATE/DELETE em admin_users para anon ou
-- authenticated: a inclusão de admin é feita só pelo painel do Supabase
-- ou SQL Editor com privilégio de serviço.

-- ---------------------------------------------------------------------
-- EXEMPLO (executar manualmente após criar o usuário no Auth):
--   insert into public.admin_users (user_id, email)
--   select id, email from auth.users where email = 'admin@exemplo.com';
-- ---------------------------------------------------------------------
