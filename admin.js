// Vida Espaço Estética — painel administrativo.
//
// Autenticação real com Supabase Auth (e-mail e senha do usuário admin,
// criados no painel do Supabase). NÃO existe senha neste arquivo.
// A listagem e a exclusão só funcionam para usuário autenticado que
// esteja na tabela `admin_users`; quem garante isso no banco são as
// políticas RLS em supabase/schema.sql, não este JavaScript.
//
// Todos os dados vindos do banco são renderizados com textContent,
// nunca com innerHTML, para evitar XSS a partir do nome/mensagem
// digitados por clientes no formulário público.

const CONFIG = window.APP_CONFIG || {};
const MODO_DEMO =
  !CONFIG.supabaseUrl ||
  CONFIG.supabaseUrl.includes("SEU-PROJETO") ||
  !CONFIG.supabaseAnonKey ||
  CONFIG.supabaseAnonKey.includes("SUA-CHAVE");

let supabaseClient = null;
if (!MODO_DEMO && window.supabase) {
  supabaseClient = window.supabase.createClient(CONFIG.supabaseUrl, CONFIG.supabaseAnonKey);
}

let todosAgendamentos = [];

document.addEventListener("DOMContentLoaded", async () => {
  document.getElementById("login-form").addEventListener("submit", fazerLogin);
  document.getElementById("btn-atualizar").addEventListener("click", carregarAgendamentos);
  document.getElementById("btn-logout").addEventListener("click", fazerLogout);
  document.getElementById("filtro-data").addEventListener("change", aplicarFiltros);
  document.getElementById("filtro-servico").addEventListener("change", aplicarFiltros);

  if (MODO_DEMO || !supabaseClient) {
    mostrarLogin(
      "Modo demonstração: configure o Supabase em config.js e aplique " +
        "supabase/schema.sql para ativar o painel. Nenhum dado é exibido sem login real."
    );
    return;
  }

  const { data } = await supabaseClient.auth.getSession();
  if (data && data.session) {
    await entrarNoPainel();
  } else {
    mostrarLogin("");
  }
});

function mostrarLogin(mensagem) {
  document.getElementById("login-box").hidden = false;
  document.getElementById("painel-box").hidden = true;
  const aviso = document.getElementById("login-feedback");
  aviso.textContent = mensagem || "";
  aviso.hidden = !mensagem;
}

function mostrarPainel() {
  document.getElementById("login-box").hidden = true;
  document.getElementById("painel-box").hidden = false;
}

function feedbackPainel(texto, tipo = "info") {
  const caixa = document.getElementById("painel-feedback");
  caixa.textContent = texto;
  caixa.className = "feedback " + tipo;
  caixa.hidden = !texto;
}

async function fazerLogin(e) {
  e.preventDefault();
  if (!supabaseClient) return;
  const email = document.getElementById("login-email").value.trim();
  const senha = document.getElementById("login-senha").value;
  const btn = e.target.querySelector('button[type="submit"]');
  btn.disabled = true;
  btn.textContent = "Entrando...";
  try {
    const { error } = await supabaseClient.auth.signInWithPassword({ email, password: senha });
    if (error) throw error;
    document.getElementById("login-senha").value = "";
    await entrarNoPainel();
  } catch (erro) {
    mostrarLogin("E-mail ou senha inválidos. Confira e tente novamente.");
  } finally {
    btn.disabled = false;
    btn.textContent = "Entrar";
  }
}

async function entrarNoPainel() {
  // Confere se o usuário está autorizado. A barreira real é o RLS;
  // esta checagem só evita mostrar um painel vazio para quem não é admin.
  const { data: userData } = await supabaseClient.auth.getUser();
  const user = userData ? userData.user : null;
  if (!user) {
    mostrarLogin("");
    return;
  }
  const { data: admin, error } = await supabaseClient
    .from("admin_users")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();
  if (error || !admin) {
    await supabaseClient.auth.signOut();
    mostrarLogin(
      "Este usuário não está autorizado como administrador. " +
        "Peça para incluírem seu usuário na tabela admin_users (ver README)."
    );
    return;
  }
  mostrarPainel();
  feedbackPainel("");
  await carregarAgendamentos();
}

async function fazerLogout() {
  if (supabaseClient) await supabaseClient.auth.signOut();
  todosAgendamentos = [];
  mostrarLogin("Você saiu do painel.");
}

async function carregarAgendamentos() {
  if (!supabaseClient) return;
  const tbody = document.getElementById("lista-corpo");
  tbody.replaceChildren(linhaMensagem("Carregando..."));
  feedbackPainel("");

  const { data, error } = await supabaseClient
    .from("agendamentos")
    .select("id, nome, telefone, servico, data, horario, mensagem, created_at")
    .order("data", { ascending: false })
    .order("horario", { ascending: false });

  if (error) {
    tbody.replaceChildren(linhaMensagem("Erro ao carregar agendamentos."));
    feedbackPainel(
      "Não foi possível carregar. Verifique login, políticas RLS e conexão.",
      "erro"
    );
    return;
  }

  todosAgendamentos = data || [];
  popularFiltroServicos(todosAgendamentos);
  document.getElementById("total-records").textContent = String(todosAgendamentos.length);
  document.getElementById("current-time").textContent =
    new Date().toLocaleTimeString("pt-BR");
  aplicarFiltros();
}

function linhaMensagem(texto) {
  const tr = document.createElement("tr");
  const td = document.createElement("td");
  td.colSpan = 6;
  td.style.textAlign = "center";
  td.style.padding = "30px";
  td.style.color = "#999";
  td.textContent = texto;
  tr.appendChild(td);
  return tr;
}

function popularFiltroServicos(dados) {
  const select = document.getElementById("filtro-servico");
  const servicos = [...new Set(dados.map((item) => item.servico))].sort();
  const valorAtual = select.value;
  select.replaceChildren();
  const todos = document.createElement("option");
  todos.value = "";
  todos.textContent = "Todos os serviços";
  select.appendChild(todos);
  servicos.forEach((servico) => {
    const opcao = document.createElement("option");
    opcao.value = servico;
    opcao.textContent = servico;
    select.appendChild(opcao);
  });
  if (servicos.includes(valorAtual)) select.value = valorAtual;
}

function aplicarFiltros() {
  const dataFiltro = document.getElementById("filtro-data").value;
  const servicoFiltro = document.getElementById("filtro-servico").value;
  const filtrados = todosAgendamentos.filter((ag) => {
    const okData = dataFiltro ? ag.data === dataFiltro : true;
    const okServico = servicoFiltro ? ag.servico === servicoFiltro : true;
    return okData && okServico;
  });
  renderizarTabela(filtrados);
}

function celula(rotulo, texto) {
  const td = document.createElement("td");
  td.dataset.label = rotulo;
  td.textContent = texto == null ? "" : String(texto);
  return td;
}

function renderizarTabela(dados) {
  const tbody = document.getElementById("lista-corpo");
  document.getElementById("contador-filtrado").textContent = String(dados.length);
  tbody.replaceChildren();

  if (dados.length === 0) {
    tbody.appendChild(linhaMensagem("Nenhum agendamento encontrado com esses filtros."));
    return;
  }

  dados.forEach((ag) => {
    const tr = document.createElement("tr");

    const tdNome = celula("Nome", "");
    const forte = document.createElement("strong");
    forte.textContent = ag.nome || "";
    tdNome.appendChild(forte);
    tr.appendChild(tdNome);

    tr.appendChild(celula("Serviço", ag.servico));

    const tdContato = celula("Contato", ag.telefone);
    const digitos = String(ag.telefone || "").replace(/\D/g, "");
    if (digitos.length >= 10) {
      const link = document.createElement("a");
      link.href = "https://wa.me/55" + digitos;
      link.target = "_blank";
      link.rel = "noopener";
      link.className = "btn-whatsapp";
      link.title = "Abrir WhatsApp";
      const icone = document.createElement("i");
      icone.className = "fab fa-whatsapp";
      link.appendChild(icone);
      tdContato.append(" ", link);
    }
    tr.appendChild(tdContato);

    const dataF = new Date(ag.data + "T00:00:00").toLocaleDateString("pt-BR");
    tr.appendChild(celula("Data/Hora", dataF + " às " + String(ag.horario).slice(0, 5)));
    tr.appendChild(celula("Mensagem", ag.mensagem || "—"));

    const tdAcoes = document.createElement("td");
    tdAcoes.dataset.label = "Ações";
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn-delete";
    btn.textContent = "Excluir";
    btn.addEventListener("click", () => confirmarExclusao(btn, ag.id));
    tdAcoes.appendChild(btn);
    tr.appendChild(tdAcoes);

    tbody.appendChild(tr);
  });
}

// Confirmação em dois cliques, sem confirm()/alert().
function confirmarExclusao(btn, id) {
  if (btn.dataset.confirmando === "sim") {
    deletarAgendamento(id);
    return;
  }
  btn.dataset.confirmando = "sim";
  btn.textContent = "Confirmar exclusão?";
  setTimeout(() => {
    btn.dataset.confirmando = "";
    btn.textContent = "Excluir";
  }, 4000);
}

async function deletarAgendamento(id) {
  if (!supabaseClient) return;
  const { error } = await supabaseClient.from("agendamentos").delete().eq("id", id);
  if (error) {
    feedbackPainel("Não foi possível excluir. Verifique sua permissão de admin.", "erro");
    return;
  }
  feedbackPainel("Agendamento excluído.", "sucesso");
  await carregarAgendamentos();
}
