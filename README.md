# Vida Espaço Estética — Next.js + Supabase

Produto profissional e vendável para clínica de estética: site premium com
agendamento online real, confirmação por WhatsApp e painel da equipe.
Substitui o site estático anterior, mantendo serviços, preços, fotos e
horários existentes.

## O que tem

- **Site**: hero com foto real, 8 serviços com preço e duração, sobre,
  benefícios, experiência em 3 passos, galeria, FAQ, localização/horários,
  CTA de WhatsApp flutuante.
- **Agendamento**: escolha de serviço → data → horários livres calculados
  pela **duração** do serviço e pela ocupação real → dados da cliente →
  registro no Supabase + confirmação pelo WhatsApp. Domingo/segunda
  fechados; ter–sex 09–18h, sábado 09–16h.
- **Painel `/admin`**: login Supabase Auth, métricas (hoje, pendentes,
  próximos, receita prevista), busca/filtros por status e data,
  confirmar, concluir, remarcar, cancelar e excluir.
- **Segurança**: cliente anônimo só cria agendamento pendente e consulta
  horários ocupados (RPC sem dados pessoais). Listagem/edição só para
  usuário autenticado presente em `admin_users` (RLS). Constraint de
  exclusão no banco impede sobreposição considerando a duração, mesmo com
  duas clientes ao mesmo tempo. Nenhuma `service_role` no front-end.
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
2. No **SQL Editor**, rode `supabase/schema.sql` inteiro. Ele cria
   `servicos`, `profissionais`, `agendamentos`, `admin_users`, RLS,
   RPC `horarios_ocupados` e a constraint anti-conflito, e popula os
   8 serviços.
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
src/components/Booking.tsx  fluxo de agendamento
src/lib/data.ts         clínica, serviços, preços
src/lib/booking.mjs     regras de horário/conflito (testadas)
src/lib/supabase.ts     cliente Supabase / modo demonstração
supabase/schema.sql     tabelas, RLS, RPC, anti-conflito
tests/booking.test.mjs  testes das regras
public/img/             fotos reaproveitadas do site atual
```
