// Regras puras de agenda, compartilhadas entre UI e testes.
// Horários de funcionamento atuais: ter–sex 09–18, sáb 09–16, dom/seg fechado.

export function horarioFuncionamento(dataISO) {
  const d = new Date(`${dataISO}T12:00:00`);
  const dia = d.getDay(); // 0 dom ... 6 sáb
  if (dia === 0 || dia === 1) return null;
  if (dia === 6) return { abre: 9 * 60, fecha: 16 * 60 };
  return { abre: 9 * 60, fecha: 18 * 60 };
}

export function minutos(hhmm) {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

export function hhmm(min) {
  return `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;
}

export function conflita(inicioMin, duracaoMin, ocupados) {
  const fim = inicioMin + duracaoMin;
  return ocupados.some((o) => inicioMin < o.fimMin && o.inicioMin < fim);
}

export function gerarHorarios(dataISO, duracaoMin, ocupados = [], passoMin = 30, agora = null) {
  const func = horarioFuncionamento(dataISO);
  if (!func) return [];
  const slots = [];
  for (let t = func.abre; t + duracaoMin <= func.fecha; t += passoMin) {
    if (agora && dataISO === agora.dataISO && t <= agora.minutos) continue;
    if (!conflita(t, duracaoMin, ocupados)) slots.push(hhmm(t));
  }
  return slots;
}

// Aceita os formatos já usados pela RPC em produção e pelo schema:
// { inicio, fim }, { horario_inicio, duracao_min } e { inicio, duracao_min }.
// Isso evita que um agendamento existente reapareça como livre por divergência
// de nomes de campos entre banco e interface.
export function normalizarOcupados(rows) {
  if (!Array.isArray(rows)) return [];
  return rows.flatMap((row) => {
    if (!row || typeof row !== "object") return [];
    const inicioRaw = row.inicio ?? row.horario_inicio ?? row.inicioMin;
    const inicioMin = typeof inicioRaw === "number" ? inicioRaw : inicioRaw ? minutos(String(inicioRaw).slice(0, 5)) : NaN;
    if (!Number.isFinite(inicioMin)) return [];
    let fimMin = NaN;
    if (typeof row.fimMin === "number") fimMin = row.fimMin;
    else if (row.fim) fimMin = minutos(String(row.fim).slice(0, 5));
    else if (Number(row.duracao_min) > 0) fimMin = inicioMin + Number(row.duracao_min);
    if (!Number.isFinite(fimMin) || fimMin <= inicioMin) return [];
    return [{ inicioMin, fimMin }];
  });
}

export function linkWhatsAppCliente(telefone, mensagem = "") {
  let digitos = String(telefone || "").replace(/\D/g, "");
  if (digitos.length === 10 || digitos.length === 11) digitos = `55${digitos}`;
  if (digitos.length < 12) return "";
  return `https://wa.me/${digitos}${mensagem ? `?text=${encodeURIComponent(mensagem)}` : ""}`;
}

export function validarBloqueio({ dataISO, inicio, fim, motivo }) {
  const erros = [];
  if (!dataISO) erros.push("Selecione a data do bloqueio.");
  if (!inicio || !fim) erros.push("Informe início e fim do bloqueio.");
  else if (minutos(fim) <= minutos(inicio)) erros.push("O fim do bloqueio deve ser depois do início.");
  if (motivo && motivo.trim().length > 160) erros.push("O motivo deve ter no máximo 160 caracteres.");
  return erros;
}

export function validarAgendamento({ nome, telefone, servicoId, dataISO, horario }) {
  const erros = [];
  if (!nome || nome.trim().length < 2) erros.push("Informe seu nome.");
  const digitos = (telefone || "").replace(/\D/g, "");
  if (digitos.length < 10 || digitos.length > 13) erros.push("Informe um WhatsApp válido com DDD.");
  if (!servicoId) erros.push("Selecione um serviço.");
  if (!dataISO) erros.push("Selecione uma data.");
  else if (!horarioFuncionamento(dataISO)) erros.push("A clínica não abre nesse dia (domingo e segunda).");
  if (!horario) erros.push("Selecione um horário.");
  return erros;
}

export function mascaraTelefone(valor) {
  const d = valor.replace(/\D/g, "").slice(0, 11);
  if (d.length <= 2) return d;
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}
