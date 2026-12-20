# Vida Espaço Estética — site com agendamento online

Site comercial de uma clínica de estética com apresentação dos serviços,
agendamento online com horários reais e painel administrativo protegido.
Projeto de portfólio em HTML, CSS e JavaScript puro, com Supabase
(PostgreSQL + Auth + Row Level Security) e confirmação por WhatsApp.

> **Estado atual:** código finalizado para vitrine e roda em **modo
> demonstração** sem nenhuma configuração (nada é gravado). Para uso com
> clientes reais, é preciso conectar um projeto Supabase, aplicar
> `supabase/schema.sql` e criar o usuário administrador — passo a passo
> abaixo. Nenhum banco ao vivo foi alterado na preparação deste pacote.

## O problema

Uma clínica pequena recebia agendamentos só por mensagem, sem controle de
horários ocupados e sem uma página que apresentasse serviços e preços.
O site resolve três coisas: vitrine dos tratamentos, escolha de horário
sem conflito e uma lista organizada de agendamentos para a equipe.

## Funcionalidades

**Página pública (`index.html`)**

- Hero, sobre a clínica, serviços com preço e depoimentos
- Agendamento com nome, WhatsApp (máscara automática), serviço, preço
  exibido ao selecionar, data, horário e mensagem opcional
- Horários ocupados removidos da lista; domingo e segunda bloqueados
  (dias fechados), data mínima hoje
- Mensagem do cliente salva no agendamento e incluída na confirmação
  enviada pelo WhatsApp
- Feedback de sucesso/erro dentro da própria página, sem `alert`
- Botão flutuante de WhatsApp, Instagram, mapa e como chegar

**Painel administrativo (`admin.html`)**

- Login real com Supabase Auth (e-mail e senha) — **não há senha no código**
- Só acessa quem estiver autorizado na tabela `admin_users`
- Lista de agendamentos com filtro por data e serviço, contador,
  mensagem do cliente, atalho de WhatsApp e exclusão com confirmação
  em dois cliques
- Dados renderizados com `textContent` (sem `innerHTML`), evitando XSS
  a partir de nome/mensagem digitados no formulário público

## Stack

- HTML5, CSS3 e JavaScript puro (sem framework, sem build)
- Supabase JS via CDN: PostgreSQL, Auth e Row Level Security
- Font Awesome e Google Fonts via CDN
- WhatsApp (`wa.me`) para confirmação do agendamento

## Arquitetura e segurança

```text
Cliente ──► index.html/script.js ──► RPC horarios_ocupados(data)
                                  └─► INSERT em agendamentos (anon)
Equipe  ──► admin.html/admin.js  ──► Supabase Auth (login)
                                  └─► SELECT/DELETE (só admin_users)
Banco   ──► PostgreSQL + RLS + constraint única (data, horario)
```

Decisões importantes:

- A chave `anon` no front-end é **pública por desenho**; quem protege
  os dados são as políticas RLS em [`supabase/schema.sql`](supabase/schema.sql).
  A chave `service_role` nunca entra no site.
- O cliente anônimo **não lê** a tabela: a disponibilidade vem da função
  `horarios_ocupados`, que devolve apenas os horários ocupados, sem
  nome, telefone ou serviço.
- Anônimo só insere agendamento futuro em dia aberto (terça a sábado).
  Listar e excluir exige login de usuário presente em `admin_users`.
- A constraint `unique (data, horario)` impede dois clientes reservarem
  o mesmo horário ao mesmo tempo; o segundo recebe aviso para escolher
  outro horário.
- Versões antigas deste projeto tinham uma senha de admin escrita no
  JavaScript do navegador e leitura/exclusão diretas pelo cliente.
  Isso foi removido. **Se aquela senha ou qualquer chave antiga já foi
  usada de verdade, ela deve ser considerada exposta e trocada.**
- Nenhum dado pessoal é escrito em `console.log`.

## Como rodar a demonstração

Não precisa instalar nada:

```bash
python3 -m http.server 8000
# abra http://localhost:8000
```

Com `config.js` nos placeholders, o site avisa que está em modo
demonstração: os horários aparecem livres e o envio apenas monta a
mensagem de WhatsApp, sem gravar nada. O painel mostra a tela de login
e explica que precisa da configuração real.

## Como conectar o Supabase (uso real)

1. Crie um projeto no Supabase (comece por um de desenvolvimento).
2. Faça backup se já existir uma tabela `agendamentos` com dados.
3. Revise e execute [`supabase/schema.sql`](supabase/schema.sql) no
   SQL Editor. Ele cria a tabela, a constraint única, `admin_users`,
   a função `horarios_ocupados` e todas as políticas RLS.
4. Em **Authentication > Users**, crie o usuário administrador com
   e-mail e senha forte. Desative cadastro público se não for usar.
5. Autorize esse usuário (SQL Editor):

   ```sql
   insert into public.admin_users (user_id, email)
   select id, email from auth.users where email = 'admin@exemplo.com';
   ```

6. Em [`config.js`](config.js), preencha `supabaseUrl` e
   `supabaseAnonKey` com os valores do projeto (a chave anon é pública;
   nunca use `service_role`).
7. Teste os três cenários: cliente anônimo agenda e **não** consegue
   listar agendamentos; admin autorizado lista/filtra/exclui; usuário
   autenticado fora de `admin_users` não vê nada.
8. Só então publique e divulgue o link de agendamento.

## Estrutura

```text
index.html          página pública
admin.html          login + painel da equipe
script.js           agendamento, disponibilidade e WhatsApp
admin.js            autenticação, listagem, filtros e exclusão
config.js           URL e chave pública do Supabase (placeholders na vitrine)
style.css           identidade visual da página pública
img/                fotos locais e placeholder gerado
supabase/schema.sql tabela, constraint, RPC e políticas RLS
tests/verificar.mjs verificações offline de segurança e referências
```

## Verificações

```bash
node --check script.js
node --check admin.js
node tests/verificar.mjs
```

As verificações offline conferem: ausência de senha hardcoded,
`alert`/`prompt` e logs com dados pessoais; admin sem `innerHTML`;
disponibilidade somente pela RPC mínima; mensagem salva e enviada ao
WhatsApp; RLS/constraint presentes no schema; e nenhuma referência
local quebrada nos HTMLs.

## Imagens

As fotos em `img/` vieram com o projeto original. Três referências
quebradas foram corrigidas usando arquivos que já existiam
(`diamante.jpg`, `laser.jpg`) e um placeholder local gerado
(`placeholder-servico.svg`). Os fallbacks antigos para imagens externas
foram removidos porque a origem/direito de uso não estava documentado.
Antes de uso comercial, confirme os direitos das fotos ou substitua
por fotos próprias da clínica.

## Limitações honestas

- Um agendamento por horário, sem considerar duração diferente por
  serviço; horários fixos de hora em hora.
- Sem cancelamento/remarcação pelo cliente e sem lembretes automáticos.
- Confirmação final continua manual pelo WhatsApp.
- Preços e serviços estão no HTML; alterar exige editar a página.
- RLS e login precisam ser testados no projeto Supabase real antes de
  receber dados de clientes; este pacote não aplicou nada ao vivo.
- Para dados reais, revisar LGPD: finalidade, retenção e quem acessa
  nome/telefone/mensagem dos clientes.

## O que aprendi

- Senha no front-end não protege nada: autenticação de verdade é no
  servidor/banco, com RLS decidindo linha a linha.
- Disponibilidade pública não precisa expor a agenda: uma função que
  devolve só horários ocupados resolve sem vazar dados pessoais.
- Conflito de horário se resolve no banco com constraint única, não
  só escondendo a opção na tela.
- Renderizar dado de cliente com `textContent` evita XSS sem custo.
