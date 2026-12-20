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

export function gerarHorarios(dataISO, duracaoMin, ocupados = [], passoMin = 30) {
  const func = horarioFuncionamento(dataISO);
  if (!func) return [];
  const slots = [];
  for (let t = func.abre; t + duracaoMin <= func.fecha; t += passoMin) {
    if (!conflita(t, duracaoMin, ocupados)) slots.push(hhmm(t));
  }
  return slots;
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
