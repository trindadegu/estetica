# Vida Espaço Estética — Next.js + Supabase

Produto profissional e vendável para clínica de estética: site premium com
agendamento online real, confirmação por WhatsApp e painel da equipe.
Substitui o site estático anterior, mantendo serviços, preços, fotos e
horários existentes.

## O que tem

- **Landing premium**: hero editorial em tela ampla, navegação fixa,
  faixa de categorias, seções grandes, cards ricos com foto/benefícios/
  duração/preço, experiência em 4 passos, sobre, galeria editorial, FAQ,
  CTA final e animações de entrada ao rolar (`Reveal`, respeitando
  `prefers-reduced-motion`).
- **Agendamento em 3 passos**: tratamento (pré-selecionado ao vir do card)
  → dia nos próximos 14 dias/outra data → horários livres → dados.
  A disponibilidade considera **duração**, agendamentos pendentes/
  confirmados, **bloqueios da equipe** e horários já passados. Um
  atendimento das 13:00 às 14:00 remove 12:30, 13:00 e 13:30 para um
  serviço de 60 min. Se a consulta à agenda falhar, nenhum horário é
  mostrado como livre.
- **Painel `/admin`**: login Supabase Auth, métricas (hoje, pendentes,
  próximos, bloqueios, receita prevista), busca/filtros, confirmar,
  concluir, remarcar, cancelar, excluir e **botão Chamar no WhatsApp**
  com mensagem pronta por cliente. A equipe também pode **bloquear um
  horário/período ou o dia inteiro com motivo** (ex.: médico às 16h),
  listar bloqueios futuros e liberar quando quiser.
- **Segurança**: cliente anônimo só cria agendamento pendente e consulta
  ocupação pela RPC `horarios_ocupados` (agendamentos ativos + bloqueios,
  sem dados pessoais e sem motivo do bloqueio). Listagem/edição/bloqueios
  só para usuário em `admin_users` (RLS). Exclusion constraints impedem
  sobreposição de agendamentos e de bloqueios; triggers com lock impedem
  reservar sobre bloqueio e bloquear sobre agendamento ativo.
  Nenhuma `service_role` no front-end.
- **Modo demonstração**: sem variáveis de ambiente o site abre completo,
  o agendamento simula e monta a mensagem de WhatsApp, e o admin explica
  a configuração pendente. Ideal para apresentar e vender antes de conectar.

## Como rodar

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # regras de horário/conflito/validação
npm run typecheck
npm run lint
npm run build
```

## Conectar o Supabase (funcionamento real)

1. Crie um projeto no Supabase (comece por um de desenvolvimento).
2. No **SQL Editor**, rode `supabase/schema.sql` inteiro. Ele é
   **idempotente/migração segura**: preserva agendamentos existentes,
   cria/atualiza `servicos`, `profissionais`, `agendamentos`,
   `bloqueios_agenda`, `admin_users`, RLS, RPC `horarios_ocupados`,
   constraints/triggers anti-conflito e popula os 8 serviços. Também
   alinha instalações em que `servicos.id` é `uuid` e o site usa
   `servicos.slug` como identificador público.
3. Em **Authentication → Users**, crie o usuário admin (e-mail/senha).
4. No SQL Editor, autorize esse usuário:

   ```sql
   insert into public.admin_users (user_id)
   select id from auth.users where email = 'admin@exemplo.com'
   on conflict do nothing;
   ```

5. Em **Project Settings → API**, copie a URL e a chave **anon/publishable**
   (nunca a `service_role`) para `.env.local` / Vercel:

   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://SEU-PROJETO.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=SUA-CHAVE-ANON-PUBLICA
   NEXT_PUBLIC_WHATSAPP_EMPRESA=5511967651240
   ```

6. Teste os três cenários: agendamento anônimo, login admin listando e
   confirmando, e usuário autenticado fora de `admin_users` sem acesso.

## Deploy na Vercel

1. Suba o repositório no GitHub e importe na Vercel (preset Next.js,
   sem comando customizado).
2. Cadastre as variáveis acima em **Settings → Environment Variables**
   (Production). Variáveis `NEXT_PUBLIC_` são públicas por natureza.
3. Deploy. Para trocar valores, redeploye sem cache de build.

## Custos e venda

- **Demonstração/vitrine**: Vercel Hobby + Supabase Free servem, com os
  limites conhecidos (Hobby é para uso não comercial; Supabase Free pausa
  após inatividade).
- **Cliente pagando**: inclua no preço/mensalidade Vercel Pro e Supabase
  Pro (ou cobre a hospedagem do cliente), domínio próprio e suporte.
  Não prometa produção séria em plano gratuito que dorme/pausa.
- Personalização por cliente: nome, logo, cores (`tailwind.config.ts`),
  serviços/preços/durações (`src/lib/data.ts` + tabela `servicos`),
  fotos (`public/img`), WhatsApp e horários (`src/lib/booking.mjs` +
  constraints do schema).

## Limitações honestas / antes de clientes reais

- Durações dos serviços são estimativas operacionais; confirme com a
  clínica. Preços vieram do site anterior.
- Direitos de uso das fotos em `public/img` precisam ser confirmados ou
  substituídos por fotos próprias da clínica.
- Depoimentos do site antigo não foram reaproveitados como reais; a seção
  de experiência não inventa avaliações. Adicione depoimentos reais com
  autorização.
- Revise LGPD: retenção de nome/telefone/mensagem, aviso de privacidade e
  quem acessa o painel. Troque senhas/chaves antigas já expostas.
- Pagamento online, lembretes automáticos e múltiplos profissionais com
  agendas separadas são evoluções futuras (a base já prevê
  `profissional_id` e status).

## Estrutura

```
src/app/page.tsx        site (hero, serviços, sobre, galeria, FAQ)
src/app/admin/page.tsx  painel da equipe
src/components/Booking.tsx  agendamento em 3 passos
src/components/Reveal.tsx   animações de entrada acessíveis
src/lib/data.ts         clínica, serviços, preços
src/lib/booking.mjs     regras de horário/conflito (testadas)
src/lib/supabase.ts     cliente Supabase / modo demonstração
supabase/schema.sql     schema + migração idempotente, bloqueios, RLS/RPC
tests/booking.test.mjs  testes das regras
public/img/             fotos reaproveitadas do site atual
```
