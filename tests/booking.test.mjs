import { test } from "node:test";
import assert from "node:assert/strict";
import { gerarHorarios, conflita, validarAgendamento, mascaraTelefone, horarioFuncionamento } from "../src/lib/booking.mjs";

// 2026-12-22 terça, 2026-12-26 sábado, 2026-12-27 domingo, 2026-12-28 segunda
test("expediente: domingo e segunda fechados", () => {
  assert.equal(horarioFuncionamento("2026-12-27"), null);
  assert.equal(horarioFuncionamento("2026-12-28"), null);
  assert.deepEqual(gerarHorarios("2026-12-27", 60), []);
});

test("sábado fecha às 16h respeitando duração", () => {
  const slots = gerarHorarios("2026-12-26", 60);
  assert.equal(slots[0], "09:00");
  assert.equal(slots.at(-1), "15:00");
});

test("conflito considera duração, não só início", () => {
  const ocupados = [{ inicioMin: 600, fimMin: 660 }]; // 10:00–11:00
  assert.equal(conflita(570, 60, ocupados), true); // 09:30+60 invade
  assert.equal(conflita(540, 60, ocupados), false); // 09:00+60 termina 10:00
  assert.equal(conflita(660, 30, ocupados), false); // começa no fim
  const slots = gerarHorarios("2026-12-22", 60, ocupados);
  assert.ok(!slots.includes("09:30") && !slots.includes("10:00") && slots.includes("11:00"));
});

test("validação de agendamento", () => {
  assert.ok(validarAgendamento({ nome: "", telefone: "123", servicoId: "", dataISO: "2026-12-27", horario: "" }).length >= 4);
  assert.deepEqual(
    validarAgendamento({ nome: "Maria", telefone: "(11) 99999-9999", servicoId: "spa-dos-pes", dataISO: "2026-12-22", horario: "10:00" }),
    [],
  );
});

test("máscara de telefone", () => {
  assert.equal(mascaraTelefone("11999998888"), "(11) 99999-8888");
  assert.equal(mascaraTelefone("1133334444"), "(11) 3333-4444");
});

import { normalizarOcupados, linkWhatsAppCliente, validarBloqueio } from "../src/lib/booking.mjs";

test("22/12 13:00 ocupado não aparece, inclusive sobreposição por duração", () => {
  const ocupados = normalizarOcupados([
    { horario_inicio: "13:00:00", duracao_min: 60 },
    { inicio: "16:00:00", fim: "17:00:00" }, // bloqueio da equipe
  ]);
  const slots = gerarHorarios("2026-12-22", 60, ocupados);
  assert.ok(!slots.includes("12:30"));
  assert.ok(!slots.includes("13:00"));
  assert.ok(!slots.includes("13:30"));
  assert.ok(slots.includes("12:00")); // termina exatamente às 13:00
  assert.ok(slots.includes("14:00"));
  assert.ok(!slots.includes("15:30")); // invadiria bloqueio 16:00–17:00
  assert.ok(!slots.includes("16:00"));
  assert.ok(slots.includes("17:00"));
});

test("normaliza formatos divergentes da RPC sem perder ocupação", () => {
  assert.deepEqual(normalizarOcupados([{ inicio: "09:00", duracao_min: 45 }]), [
    { inicioMin: 540, fimMin: 585 },
  ]);
  assert.deepEqual(normalizarOcupados(null), []);
  assert.deepEqual(normalizarOcupados([{ foo: "bar" }]), []);
});

test("horários passados de hoje não aparecem", () => {
  const slots = gerarHorarios("2026-12-22", 30, [], 30, {
    dataISO: "2026-12-22",
    minutos: 13 * 60 + 5,
  });
  assert.equal(slots[0], "13:30");
});

test("WhatsApp do cliente e validação de bloqueio", () => {
  assert.match(linkWhatsAppCliente("(11) 99999-8888", "Olá"), /^https:\/\/wa\.me\/5511999998888\?text=/);
  assert.equal(linkWhatsAppCliente("123"), "");
  assert.deepEqual(
    validarBloqueio({ dataISO: "2026-12-22", inicio: "16:00", fim: "17:00", motivo: "Médico" }),
    [],
  );
  assert.ok(validarBloqueio({ dataISO: "2026-12-22", inicio: "17:00", fim: "16:00" }).length);
});
