"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useState } from "react";
import { CLINICA, SERVICOS, formatarPreco } from "@/lib/data";
import {
  gerarHorarios,
  mascaraTelefone,
  normalizarOcupados,
  validarAgendamento,
  type Ocupado,
} from "@/lib/booking.mjs";
import { getSupabase, supabaseConfigurado } from "@/lib/supabase";

function hojeISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function proximosDias(quantidade = 14) {
  const base = new Date();
  return Array.from({ length: quantidade }, (_, i) => {
    const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + i, 12);
    return {
      iso: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`,
      semana: d.toLocaleDateString("pt-BR", { weekday: "short" }).replace(".", ""),
      dia: String(d.getDate()).padStart(2, "0"),
      mes: d.toLocaleDateString("pt-BR", { month: "short" }).replace(".", ""),
      fechado: [0, 1].includes(d.getDay()),
    };
  });
}

export default function Booking() {
  const [servicoId, setServicoId] = useState(SERVICOS[0].id);
  const [dataISO, setDataISO] = useState(hojeISO());
  const [horario, setHorario] = useState("");
  const [nome, setNome] = useState("");
  const [telefone, setTelefone] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [ocupados, setOcupados] = useState<Ocupado[]>([]);
  const [carregandoHorarios, setCarregandoHorarios] = useState(false);
  const [erroHorarios, setErroHorarios] = useState("");
  const [status, setStatus] = useState<"idle" | "enviando" | "ok" | "erro">("idle");
  const [feedback, setFeedback] = useState("");

  const servico = SERVICOS.find((s) => s.id === servicoId) || SERVICOS[0];
  const dias = useMemo(() => proximosDias(), []);
  const agora = useMemo(() => {
    const d = new Date();
    return { dataISO: hojeISO(), minutos: d.getHours() * 60 + d.getMinutes() };
  }, []);
  const horarios = useMemo(
    () => gerarHorarios(dataISO, servico.duracaoMin, ocupados, 30, agora),
    [dataISO, servico.duracaoMin, ocupados, agora],
  );

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const inicial = params.get("servico");
    if (inicial && SERVICOS.some((s) => s.id === inicial)) setServicoId(inicial);
  }, []);

  useEffect(() => setHorario(""), [dataISO, servicoId]);

  const carregarOcupados = useCallback(async () => {
    const supabase = getSupabase();
    if (!supabase) {
      setOcupados([]);
      setErroHorarios("");
      return;
    }
    setCarregandoHorarios(true);
    setErroHorarios("");
    const { data, error } = await supabase.rpc("horarios_ocupados", { p_data: dataISO });
    setCarregandoHorarios(false);
    if (error) {
      // Nunca mostrar agenda como livre quando a consulta falha.
      setOcupados([{ inicioMin: 0, fimMin: 24 * 60 }]);
      setErroHorarios("Não conseguimos consultar a agenda agora. Atualize a página ou confirme pelo WhatsApp.");
      return;
    }
    setOcupados(normalizarOcupados(data));
  }, [dataISO]);

  useEffect(() => {
    void carregarOcupados();
  }, [carregarOcupados]);

  const textoWhats = () => {
    const dataFmt = new Date(`${dataISO}T12:00:00`).toLocaleDateString("pt-BR");
    return encodeURIComponent(
      `Olá! Sou ${nome || "cliente"} e gostaria de agendar ${servico.nome} (${formatarPreco(servico.preco)}, ${servico.duracaoMin} min) no dia ${dataFmt} às ${horario}.${mensagem ? ` Obs.: ${mensagem}` : ""}`,
    );
  };

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    const erros = validarAgendamento({ nome, telefone, servicoId, dataISO, horario });
    if (erros.length) {
      setStatus("erro");
      setFeedback(erros.join(" "));
      return;
    }
    if (erroHorarios) {
      setStatus("erro");
      setFeedback("A agenda não foi consultada com segurança. Tente novamente antes de reservar.");
      return;
    }
    setStatus("enviando");
    setFeedback("");

    const supabase = getSupabase();
    if (supabase) {
      const { error } = await supabase.from("agendamentos").insert({
        servico_id: servico.id,
        nome: nome.trim(),
        telefone: telefone.replace(/\D/g, ""),
        mensagem: mensagem.trim() || null,
        data: dataISO,
        horario_inicio: horario,
        duracao_min: servico.duracaoMin,
        preco: servico.preco,
        status: "pendente",
      });
      if (error) {
        await carregarOcupados();
        setStatus("erro");
        setFeedback(
          error.code === "23P01" || /exclusion|bloqueio|ocupado|conflito/i.test(error.message)
            ? "Esse horário acabou de ser ocupado ou bloqueado. Escolha outro horário, por favor."
            : "Não foi possível registrar o agendamento agora. Confirme pelo WhatsApp.",
        );
        return;
      }
      await carregarOcupados();
    }
    setStatus("ok");
    setFeedback(
      supabaseConfigurado
        ? "Agendamento registrado! O horário saiu da agenda pública. A clínica confirma pelo WhatsApp."
        : "Modo demonstração: nada foi gravado. Toque abaixo para enviar o pedido pelo WhatsApp.",
    );
  }

  const inputCls =
    "w-full rounded-2xl border border-blush-200 bg-white px-4 py-3.5 text-cocoa-900 shadow-sm outline-none transition focus:border-blush-500 focus:ring-4 focus:ring-blush-100";

  return (
    <form
      onSubmit={enviar}
      id="agendar"
      className="overflow-hidden rounded-[2rem] bg-white shadow-soft ring-1 ring-blush-100"
    >
      <div className="grid md:grid-cols-[0.9fr_1.4fr]">
        <div className="relative min-h-64 overflow-hidden bg-cocoa-900 text-white md:min-h-full">
          <Image src={servico.imagem} alt={servico.nome} fill className="object-cover opacity-70" sizes="(max-width:768px) 100vw, 35vw" />
          <div className="absolute inset-0 bg-gradient-to-t from-cocoa-900 via-cocoa-900/35 to-transparent" />
          <div className="relative flex h-full flex-col justify-end p-7 sm:p-9">
            <p className="text-xs font-bold uppercase tracking-[0.24em] text-blush-200">Reserva online</p>
            <h3 className="mt-2 font-display text-3xl leading-tight sm:text-4xl">{servico.nome}</h3>
            <p className="mt-2 text-sm leading-6 text-white/85">{servico.destaque}</p>
            <div className="mt-5 flex flex-wrap gap-2 text-xs font-semibold">
              <span className="rounded-full bg-white/15 px-3 py-1.5 backdrop-blur">{servico.duracaoMin} minutos</span>
              <span className="rounded-full bg-white/15 px-3 py-1.5 backdrop-blur">
                {servico.precoAPartirDe ? "a partir de " : ""}{formatarPreco(servico.preco)}
              </span>
              {!supabaseConfigurado && <span className="rounded-full bg-blush-100 px-3 py-1.5 text-blush-700">Demonstração</span>}
            </div>
          </div>
        </div>

        <div className="p-6 sm:p-9">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-blush-600">Agendamento em 3 passos</p>
              <h3 className="mt-1 font-display text-3xl text-cocoa-900">Escolha seu momento</h3>
            </div>
            <span className="hidden rounded-full bg-sage-100 px-3 py-1.5 text-xs font-bold text-sage-600 sm:block">
              Agenda em tempo real
            </span>
          </div>

          <ol className="mt-6 grid grid-cols-3 gap-2 text-center text-[11px] font-bold uppercase tracking-wide text-cocoa-700">
            {["Tratamento", "Dia e hora", "Seus dados"].map((passo, i) => (
              <li key={passo} className="rounded-full bg-cream px-2 py-2">
                <span className="mr-1 text-blush-600">{i + 1}</span> {passo}
              </li>
            ))}
          </ol>

          <label className="mt-6 block text-sm font-semibold text-cocoa-800">
            1. Tratamento
            <select className={`${inputCls} mt-2`} value={servicoId} onChange={(e) => setServicoId(e.target.value)}>
              {SERVICOS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nome} — {formatarPreco(s.preco)} · {s.duracaoMin} min
                </option>
              ))}
            </select>
          </label>

          <div className="mt-6">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-semibold text-cocoa-800">2. Dia e horário</p>
              <label className="text-xs font-semibold text-blush-700">
                Outra data
                <input
                  type="date"
                  min={hojeISO()}
                  className="ml-2 rounded-full border border-blush-200 px-3 py-1.5 text-cocoa-800"
                  value={dataISO}
                  onChange={(e) => setDataISO(e.target.value)}
                />
              </label>
            </div>
            <div className="mt-3 flex gap-2 overflow-x-auto pb-2" aria-label="Próximos dias">
              {dias.map((dia) => (
                <button
                  key={dia.iso}
                  type="button"
                  disabled={dia.fechado}
                  onClick={() => setDataISO(dia.iso)}
                  className={`min-w-[68px] rounded-2xl border px-3 py-3 text-center transition ${
                    dataISO === dia.iso
                      ? "border-blush-600 bg-blush-600 text-white shadow-soft"
                      : "border-blush-100 bg-cream text-cocoa-800 hover:border-blush-300"
                  } disabled:cursor-not-allowed disabled:opacity-35`}
                >
                  <span className="block text-[11px] font-bold uppercase">{dia.semana}</span>
                  <span className="block font-display text-2xl leading-none">{dia.dia}</span>
                  <span className="block text-[11px] uppercase">{dia.fechado ? "fechado" : dia.mes}</span>
                </button>
              ))}
            </div>

            {carregandoHorarios ? (
              <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-5" aria-live="polite" aria-label="Carregando horários">
                {Array.from({ length: 10 }).map((_, i) => (
                  <span key={i} className="h-11 animate-pulse rounded-full bg-blush-50" />
                ))}
              </div>
            ) : erroHorarios ? (
              <p className="mt-3 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{erroHorarios}</p>
            ) : horarios.length === 0 ? (
              <p className="mt-3 rounded-2xl bg-blush-50 px-4 py-3 text-sm text-blush-700">
                Sem horários livres nesse dia. Escolha outra data ou fale com a equipe pelo WhatsApp.
              </p>
            ) : (
              <div className="mt-3 flex flex-wrap gap-2" aria-label="Horários disponíveis">
                {horarios.map((h) => (
                  <button
                    key={h}
                    type="button"
                    aria-pressed={horario === h}
                    onClick={() => setHorario(h)}
                    className={`rounded-full px-4 py-2.5 text-sm font-semibold transition ${
                      horario === h
                        ? "bg-cocoa-900 text-white shadow-soft"
                        : "bg-cream text-cocoa-800 ring-1 ring-blush-100 hover:bg-blush-100"
                    }`}
                  >
                    {h}
                  </button>
                ))}
              </div>
            )}
            <p className="mt-2 text-xs text-cocoa-700">
              Horários ocupados, bloqueados ou incompatíveis com a duração do tratamento não aparecem.
            </p>
          </div>

          <div className="mt-6">
            <p className="text-sm font-semibold text-cocoa-800">3. Seus dados</p>
            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-medium text-cocoa-800">
                Nome
                <input className={`${inputCls} mt-1.5`} value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Nome completo" autoComplete="name" />
              </label>
              <label className="block text-sm font-medium text-cocoa-800">
                WhatsApp com DDD
                <input className={`${inputCls} mt-1.5`} value={telefone} onChange={(e) => setTelefone(mascaraTelefone(e.target.value))} placeholder="(11) 99999-9999" inputMode="tel" autoComplete="tel" />
              </label>
            </div>
            <label className="mt-4 block text-sm font-medium text-cocoa-800">
              Mensagem <span className="font-normal text-cocoa-700">(opcional)</span>
              <textarea className={`${inputCls} mt-1.5`} rows={2} value={mensagem} onChange={(e) => setMensagem(e.target.value)} placeholder="Alguma observação para a equipe?" />
            </label>
          </div>

          {feedback && (
            <p className={`mt-5 rounded-2xl px-4 py-3 text-sm ${status === "erro" ? "bg-red-50 text-red-700" : "bg-sage-100 text-sage-600"}`} role="status">
              {feedback}
            </p>
          )}

          <button
            type="submit"
            disabled={status === "enviando" || carregandoHorarios}
            className="mt-6 w-full rounded-full bg-blush-600 px-6 py-4 font-bold text-white shadow-soft transition hover:-translate-y-0.5 hover:bg-blush-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {status === "enviando" ? "Reservando…" : horario ? `Reservar ${horario}` : "Solicitar agendamento"}
          </button>
          <a
            href={`https://wa.me/${CLINICA.whatsapp}?text=${textoWhats()}`}
            target="_blank"
            rel="noreferrer"
            className="mt-3 block w-full rounded-full border border-sage-600 px-6 py-3.5 text-center font-bold text-sage-600 transition hover:bg-sage-100"
          >
            Confirmar pelo WhatsApp
          </a>
        </div>
      </div>
    </form>
  );
}
