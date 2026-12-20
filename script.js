// Vida Espaço Estética — script da página pública.
//
// Segurança: o navegador usa apenas a chave pública (anon) do Supabase.
// O cliente anônimo NÃO lê a tabela de agendamentos: a disponibilidade
// vem da função RPC `horarios_ocupados`, que devolve só os horários
// ocupados, sem nome, telefone ou qualquer dado pessoal. Quem protege
// os dados são as políticas RLS em supabase/schema.sql.
//
// Sem configuração real em config.js, o site roda em modo demonstração:
// nada é gravado e o envio apenas monta a mensagem de WhatsApp.

const HORARIOS = ["09:00", "10:00", "11:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00"];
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

document.addEventListener("DOMContentLoaded", () => {
  iniciarSistemaAgendamento();
  configurarBotoesServico();
  iniciarMenuECarrossel();
  verificarServicoNaURL();
  if (MODO_DEMO) {
    mostrarFeedback(
      "Modo demonstração: o agendamento online ainda não está conectado. " +
        "Você pode preencher e confirmar pelo WhatsApp.",
      "info"
    );
  }
});

// ---------- Feedback na interface (sem alert/prompt) ----------
function mostrarFeedback(texto, tipo = "info") {
  const caixa = document.getElementById("form-feedback");
  if (!caixa) return;
  caixa.textContent = texto;
  caixa.className = "form-feedback " + tipo;
  caixa.hidden = false;
}

function limparFeedback() {
  const caixa = document.getElementById("form-feedback");
  if (caixa) caixa.hidden = true;
}

// ---------- Botões "Agendar" dos cards ----------
function selecionarServico(nomeServico) {
  const selectServico = document.getElementById("service");
  if (!selectServico) return;
  for (const opcao of selectServico.options) {
    if (opcao.value === nomeServico) {
      selectServico.value = opcao.value;
      selectServico.dispatchEvent(new Event("change"));
      return;
    }
  }
}

function configurarBotoesServico() {
  document.querySelectorAll(".btn-servico").forEach((botao) => {
    botao.addEventListener("click", (e) => {
      e.preventDefault();
      const card = botao.closest(".servico-card");
      const titulo = card ? card.querySelector(".servico-content h4") : null;
      if (titulo) selecionarServico(titulo.textContent.trim());
      const secao = document.getElementById("agendamento");
      if (secao) secao.scrollIntoView({ behavior: "smooth" });
    });
  });
}

function verificarServicoNaURL() {
  const servico = new URLSearchParams(window.location.search).get("servico");
  if (servico) selecionarServico(servico);
}

// ---------- Agendamento ----------
function iniciarSistemaAgendamento() {
  const inputData = document.getElementById("date");
  const inputTelefone = document.getElementById("phone");
  const form = document.getElementById("contactForm");
  const selectServico = document.getElementById("service");
  const priceDisplay = document.getElementById("price-display");

  if (inputTelefone) {
    inputTelefone.addEventListener("input", (e) => {
      let valor = e.target.value.replace(/\D/g, "").slice(0, 11);
      if (valor.length > 2) valor = valor.replace(/^(\d{2})(\d)/, "($1) $2");
      if (valor.length > 9) valor = valor.replace(/(\d)(\d{4})$/, "$1-$2");
      e.target.value = valor;
    });
  }

  if (selectServico && priceDisplay) {
    selectServico.addEventListener("change", () => {
      const opcao = selectServico.options[selectServico.selectedIndex];
      const preco = opcao ? opcao.getAttribute("data-price") : null;
      priceDisplay.textContent = "";
      if (preco && preco !== "consulta") {
        const forte = document.createElement("strong");
        forte.textContent = "R$ " + preco.replace(".", ",");
        priceDisplay.append("Valor: ", forte);
      } else if (preco === "consulta") {
        priceDisplay.textContent = "Entre em contato para consultar valores.";
      }
    });
  }

  if (inputData) {
    const hoje = new Date();
    const isoLocal = new Date(hoje.getTime() - hoje.getTimezoneOffset() * 60000)
      .toISOString()
      .split("T")[0];
    inputData.min = isoLocal;
    inputData.addEventListener("change", () => {
      if (inputData.value) carregarHorariosDisponiveis(inputData.value);
    });
  }

  if (form) form.addEventListener("submit", enviarAgendamento);
}

function preencherHorarios(mensagem, horariosLivres) {
  const selectHorario = document.getElementById("time");
  selectHorario.replaceChildren();
  const primeira = document.createElement("option");
  primeira.value = "";
  primeira.textContent = mensagem;
  selectHorario.appendChild(primeira);
  horariosLivres.forEach((hora) => {
    const opcao = document.createElement("option");
    opcao.value = hora;
    opcao.textContent = hora;
    selectHorario.appendChild(opcao);
  });
  selectHorario.disabled = horariosLivres.length === 0;
}

async function carregarHorariosDisponiveis(dataSelecionada) {
  limparFeedback();
  const diaSemana = new Date(dataSelecionada + "T00:00:00").getDay();
  if (diaSemana === 0 || diaSemana === 1) {
    preencherHorarios(
      diaSemana === 0 ? "Fechado aos domingos" : "Fechado às segundas-feiras",
      []
    );
    return;
  }

  preencherHorarios("Carregando horários...", []);
  document.getElementById("time").disabled = true;

  let ocupados = [];
  if (!MODO_DEMO && supabaseClient) {
    // RPC devolve apenas horários ocupados — nenhum dado pessoal.
    const { data, error } = await supabaseClient.rpc("horarios_ocupados", {
      p_data: dataSelecionada,
    });
    if (error) {
      preencherHorarios("Erro ao carregar horários", []);
      mostrarFeedback(
        "Não foi possível carregar os horários agora. Tente novamente ou chame no WhatsApp.",
        "erro"
      );
      return;
    }
    ocupados = (data || []).map((item) => String(item.horario || item).slice(0, 5));
  }

  const livres = HORARIOS.filter((hora) => !ocupados.includes(hora));
  preencherHorarios(
    livres.length ? "Selecione um horário" : "Sem horários disponíveis neste dia",
    livres
  );
}

async function enviarAgendamento(e) {
  e.preventDefault();
  limparFeedback();

  const nome = document.getElementById("name").value.trim();
  const telefone = document.getElementById("phone").value.trim();
  const servico = document.getElementById("service").value;
  const data = document.getElementById("date").value;
  const horario = document.getElementById("time").value;
  const mensagem = document.getElementById("message").value.trim().slice(0, 500);

  if (!nome || !telefone || !servico || !data || !horario) {
    mostrarFeedback("Preencha todos os campos obrigatórios para agendar.", "erro");
    return;
  }
  if (telefone.replace(/\D/g, "").length < 10) {
    mostrarFeedback("Confira o WhatsApp: parece faltar algum número.", "erro");
    return;
  }

  const btnSubmit = e.target.querySelector('button[type="submit"]');
  const textoOriginal = btnSubmit.textContent;
  btnSubmit.disabled = true;
  btnSubmit.textContent = "Enviando...";

  try {
    if (!MODO_DEMO && supabaseClient) {
      const { error } = await supabaseClient.from("agendamentos").insert([
        { nome, telefone, servico, data, horario, mensagem: mensagem || null },
      ]);
      if (error) throw error;
    }

    const dataFormatada = new Date(data + "T00:00:00").toLocaleDateString("pt-BR");
    let textoWhatsApp =
      "Olá! Acabei de agendar pelo site:\n\n" +
      "Nome: " + nome + "\n" +
      "Data: " + dataFormatada + "\n" +
      "Horário: " + horario + "\n" +
      "Serviço: " + servico;
    if (mensagem) textoWhatsApp += "\nMensagem: " + mensagem;
    textoWhatsApp += "\n\nAguardo a confirmação!";

    const linkWhatsApp =
      "https://wa.me/" + (CONFIG.whatsappEmpresa || "") +
      "?text=" + encodeURIComponent(textoWhatsApp);

    mostrarFeedback(
      (MODO_DEMO
        ? "Demonstração: nada foi gravado. "
        : "Agendamento registrado! ") +
        "Para confirmar, toque no botão verde do WhatsApp e envie a mensagem já preenchida. " +
        "Data: " + dataFormatada + " às " + horario + " — " + servico + ".",
      "sucesso"
    );
    window.open(linkWhatsApp, "_blank", "noopener");
    e.target.reset();
    preencherHorarios("Escolha a data primeiro", []);
  } catch (erro) {
    if (erro && erro.code === "23505") {
      mostrarFeedback(
        "Este horário acabou de ser reservado. Escolha outro horário, por favor.",
        "erro"
      );
      carregarHorariosDisponiveis(data);
    } else {
      mostrarFeedback(
        "Não foi possível concluir o agendamento agora. Tente novamente ou chame no WhatsApp.",
        "erro"
      );
    }
  } finally {
    btnSubmit.disabled = false;
    btnSubmit.textContent = textoOriginal;
  }
}

// ---------- Menu mobile e carrossel ----------
function iniciarMenuECarrossel() {
  const hamburger = document.querySelector(".hamburger");
  const navMenu = document.querySelector(".nav-menu");
  if (hamburger && navMenu) {
    hamburger.addEventListener("click", () => {
      navMenu.classList.toggle("active");
      hamburger.classList.toggle("active");
    });
    navMenu.querySelectorAll(".nav-link").forEach((link) => {
      link.addEventListener("click", () => {
        navMenu.classList.remove("active");
        hamburger.classList.remove("active");
      });
    });
  }

  const slides = document.querySelectorAll(".carrossel-slide");
  if (!slides.length) return;
  let atual = 0;
  const mostrar = (indice) => {
    slides.forEach((slide) => slide.classList.remove("active"));
    slides[indice].classList.add("active");
  };
  const proximo = () => {
    atual = (atual + 1) % slides.length;
    mostrar(atual);
  };
  const anterior = () => {
    atual = (atual - 1 + slides.length) % slides.length;
    mostrar(atual);
  };
  const btnNext = document.querySelector(".carrossel-next");
  const btnPrev = document.querySelector(".carrossel-prev");
  if (btnNext) btnNext.addEventListener("click", proximo);
  if (btnPrev) btnPrev.addEventListener("click", anterior);
  setInterval(proximo, 5000);
  mostrar(0);
}

window.addEventListener("scroll", () => {
  const scrollY = window.pageYOffset;
  document.querySelectorAll("section[id]").forEach((section) => {
    const topo = section.offsetTop - 100;
    if (scrollY > topo && scrollY <= topo + section.offsetHeight) {
      document.querySelectorAll(".nav-link").forEach((l) => l.classList.remove("active"));
      const link = document.querySelector('.nav-link[href="#' + section.id + '"]');
      if (link) link.classList.add("active");
    }
  });
});
