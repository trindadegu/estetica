"use client";

import { useEffect, useMemo, useState } from "react";
import { CLINICA, SERVICOS, formatarPreco } from "@/lib/data";
import { gerarHorarios, mascaraTelefone, minutos, validarAgendamento } from "@/lib/booking.mjs";
import { getSupabase, supabaseConfigurado } from "@/lib/supabase";

interface Ocupado { inicioMin: number; fimMin: number }

function hojeISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export default function Booking({ servicoInicial }: { servicoInicial?: string }) {
  const [servicoId, setServicoId] = useState(servicoInicial || SERVICOS[0].id);
  const [dataISO, setDataISO] = useState(hojeISO());
  const [horario, setHorario] = useState("");
  const [nome, setNome] = useState("");
  const [telefone, setTelefone] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [ocupados, setOcupados] = useState<Ocupado[]>([]);
  const [status, setStatus] = useState<"idle" | "enviando" | "ok" | "erro">("idle");
  const [feedback, setFeedback] = useState("");

  const servico = SERVICOS.find((s) => s.id === servicoId) || SERVICOS[0];
  const horarios = useMemo(
    () => gerarHorarios(dataISO, servico.duracaoMin, ocupados),
    [dataISO, servico.duracaoMin, ocupados],
  );

  useEffect(() => { setHorario(""); }, [dataISO, servicoId]);

  useEffect(() => {
    let ativo = true;
    async function carregar() {
      const supabase = getSupabase();
      if (!supabase) { setOcupados([]); return; }
      const { data, error } = await supabase.rpc("horarios_ocupados", { p_data: dataISO });
      if (!ativo) return;
      if (error || !data) { setOcupados([]); return; }
      setOcupados(
        (data as { inicio: string; fim: string }[]).map((o) => ({
          inicioMin: minutos(o.inicio.slice(0, 5)),
          fimMin: minutos(o.fim.slice(0, 5)),
        })),
      );
    }
    carregar();
    return () => { ativo = false; };
  }, [dataISO]);

  const textoWhats = () => {
    const dataFmt = new Date(`${dataISO}T12:00:00`).toLocaleDateString("pt-BR");
    return encodeURIComponent(
      `Olá! Sou ${nome || "cliente"} e gostaria de agendar ${servico.nome} (${formatarPreco(servico.preco)}, ${servico.duracaoMin} min) no dia ${dataFmt} às ${horario}.${mensagem ? ` Obs.: ${mensagem}` : ""}`,
    );
  };

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    const erros = validarAgendamento({ nome, telefone, servicoId, dataISO, horario });
    if (erros.length) { setStatus("erro"); setFeedback(erros.join(" ")); return; }
    setStatus("enviando"); setFeedback("");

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
        setStatus("erro");
        setFeedback(
          error.message.toLowerCase().includes("exclusion") || error.code === "23P01"
            ? "Esse horário acabou de ser ocupado. Escolha outro horário, por favor."
            : "Não foi possível registrar o agendamento agora. Confirme pelo WhatsApp.",
        );
        return;
      }
    }
    setStatus("ok");
    setFeedback(
      supabaseConfigurado
        ? "Agendamento registrado! A clínica confirma pelo WhatsApp. Se quiser, toque abaixo para adiantar a confirmação."
        : "Modo demonstração: nada foi gravado. Toque abaixo para enviar o pedido pelo WhatsApp.",
    );
  }

  const inputCls = "w-full rounded-xl border border-blush-200 bg-white px-4 py-3 text-cocoa-900 outline-none focus:border-blush-500 focus:ring-2 focus:ring-blush-100";

  return (
    <form onSubmit={enviar} className="rounded-3xl bg-white p-6 shadow-soft sm:p-8" id="agendar">
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-display text-2xl text-cocoa-900">Agende seu horário</h3>
        {!supabaseConfigurado && (
          <span className="rounded-full bg-blush-50 px-3 py-1 text-xs font-semibold text-blush-700">Demonstração</span>
        )}
      </div>
      <p className="mt-1 text-sm text-cocoa-700">Escolha o tratamento, o dia e o horário. A confirmação chega pelo WhatsApp.</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-medium text-cocoa-800">
          Serviço
          <select className={`${inputCls} mt-1`} value={servicoId} onChange={(e) => setServicoId(e.target.value)}>
            {SERVICOS.map((s) => (
              <option key={s.id} value={s.id}>{s.nome} — {formatarPreco(s.preco)} · {s.duracaoMin} min</option>
            ))}
          </select>
        </label>
        <label className="block text-sm font-medium text-cocoa-800">
          Data
          <input type="date" min={hojeISO()} className={`${inputCls} mt-1`} value={dataISO} onChange={(e) => setDataISO(e.target.value)} />
        </label>
      </div>

      <div className="mt-4">
        <p className="text-sm font-medium text-cocoa-800">Horários disponíveis</p>
        {horarios.length === 0 ? (
          <p className="mt-2 rounded-xl bg-blush-50 px-4 py-3 text-sm text-blush-700">
            Sem horários nesse dia. A clínica abre de terça a sábado — escolha outra data.
          </p>
        ) : (
          <div className="mt-2 flex flex-wrap gap-2">
            {horarios.map((h) => (
              <button
                key={h} type="button" onClick={() => setHorario(h)}
                className={`rounded-full px-4 py-2 text-sm font-medium transition ${horario === h ? "bg-blush-600 text-white" : "bg-cream text-cocoa-800 hover:bg-blush-100"}`}
              >
                {h}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-medium text-cocoa-800">
          Seu nome
          <input className={`${inputCls} mt-1`} value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Nome completo" autoComplete="name" />
        </label>
        <label className="block text-sm font-medium text-cocoa-800">
          WhatsApp com DDD
          <input className={`${inputCls} mt-1`} value={telefone} onChange={(e) => setTelefone(mascaraTelefone(e.target.value))} placeholder="(11) 99999-9999" inputMode="tel" autoComplete="tel" />
        </label>
      </div>
      <label className="mt-4 block text-sm font-medium text-cocoa-800">
        Mensagem (opcional)
        <textarea className={`${inputCls} mt-1`} rows={2} value={mensagem} onChange={(e) => setMensagem(e.target.value)} placeholder="Alguma observação para a equipe?" />
      </label>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-cream px-4 py-3 text-sm text-cocoa-800">
        <span>{servico.nome} · {servico.duracaoMin} min</span>
        <strong className="text-lg text-blush-700">{servico.precoAPartirDe ? "a partir de " : ""}{formatarPreco(servico.preco)}</strong>
      </div>

      {feedback && (
        <p className={`mt-4 rounded-xl px-4 py-3 text-sm ${status === "erro" ? "bg-red-50 text-red-700" : "bg-sage-100 text-sage-600"}`} role="status">
          {feedback}
        </p>
      )}

      <button type="submit" disabled={status === "enviando"} className="mt-5 w-full rounded-full bg-blush-600 px-6 py-3.5 font-semibold text-white transition hover:bg-blush-700 disabled:opacity-60">
        {status === "enviando" ? "Enviando…" : "Solicitar agendamento"}
      </button>
      <a
        href={`https://wa.me/${CLINICA.whatsapp}?text=${textoWhats()}`}
        target="_blank" rel="noreferrer"
        className="mt-3 block w-full rounded-full border border-sage-600 px-6 py-3 text-center font-semibold text-sage-600 transition hover:bg-sage-100"
      >
        Confirmar pelo WhatsApp
      </a>
    </form>
  );
}
