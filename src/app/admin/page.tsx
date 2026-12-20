"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { CLINICA, SERVICOS, formatarPreco } from "@/lib/data";
import { hhmm, linkWhatsAppCliente, minutos, validarBloqueio } from "@/lib/booking.mjs";
import { getSupabase, supabaseConfigurado } from "@/lib/supabase";

interface Agendamento {
  id: string;
  servico_id: string;
  nome: string;
  telefone: string;
  mensagem: string | null;
  data: string;
  horario_inicio: string;
  duracao_min: number;
  preco: number;
  status: "pendente" | "confirmado" | "cancelado" | "concluido";
  criado_em?: string;
  created_at?: string;
}

interface Bloqueio {
  id: string;
  data: string;
  horario_inicio: string;
  horario_fim: string;
  motivo: string | null;
  profissional_id: string | null;
}

const STATUS_LABEL: Record<Agendamento["status"], string> = {
  pendente: "Pendente",
  confirmado: "Confirmado",
  cancelado: "Cancelado",
  concluido: "Concluído",
};

function nomeServico(id: string) {
  return SERVICOS.find((s) => s.id === id)?.nome || id;
}
function hojeISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
function dataBR(iso: string) {
  return new Date(`${iso}T12:00:00`).toLocaleDateString("pt-BR", {
    weekday: "short",
    day: "2-digit",
    month: "short",
  });
}

export default function AdminPage() {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [logado, setLogado] = useState(false);
  const [autorizado, setAutorizado] = useState<boolean | null>(null);
  const [agendamentos, setAgendamentos] = useState<Agendamento[]>([]);
  const [bloqueios, setBloqueios] = useState<Bloqueio[]>([]);
  const [busca, setBusca] = useState("");
  const [filtroStatus, setFiltroStatus] = useState("todos");
  const [filtroData, setFiltroData] = useState("");
  const [feedback, setFeedback] = useState("");
  const [feedbackTipo, setFeedbackTipo] = useState<"erro" | "ok">("erro");
  const [carregando, setCarregando] = useState(false);
  const [bloqueioData, setBloqueioData] = useState(hojeISO());
  const [bloqueioInicio, setBloqueioInicio] = useState("16:00");
  const [bloqueioFim, setBloqueioFim] = useState("17:00");
  const [bloqueioMotivo, setBloqueioMotivo] = useState("");
  const [salvandoBloqueio, setSalvandoBloqueio] = useState(false);

  const avisar = (mensagem: string, tipo: "erro" | "ok" = "erro") => {
    setFeedback(mensagem);
    setFeedbackTipo(tipo);
  };

  const carregar = useCallback(async () => {
    const supabase = getSupabase();
    if (!supabase) return;
    setCarregando(true);
    const [agenda, bloqueiosRes] = await Promise.all([
      supabase
        .from("agendamentos")
        .select("*")
        .order("data", { ascending: true })
        .order("horario_inicio", { ascending: true })
        .limit(500),
      supabase
        .from("bloqueios_agenda")
        .select("*")
        .order("data", { ascending: true })
        .order("horario_inicio", { ascending: true })
        .limit(500),
    ]);
    setCarregando(false);
    if (agenda.error) {
      setAutorizado(false);
      avisar("Sem permissão para ver agendamentos. Confira se seu usuário está em admin_users.");
      return;
    }
    setAutorizado(true);
    setAgendamentos((agenda.data || []) as Agendamento[]);
    if (bloqueiosRes.error) {
      setBloqueios([]);
      avisar("Agenda carregada, mas bloqueios ainda não estão disponíveis. Aplique a migração mais recente do schema.sql.");
    } else {
      setBloqueios((bloqueiosRes.data || []) as Bloqueio[]);
    }
  }, []);

  useEffect(() => {
    const supabase = getSupabase();
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => {
      setLogado(Boolean(data.session));
      if (data.session) void carregar();
    });
  }, [carregar]);

  async function entrar(e: React.FormEvent) {
    e.preventDefault();
    const supabase = getSupabase();
    if (!supabase) return;
    setFeedback("");
    const { error } = await supabase.auth.signInWithPassword({ email, password: senha });
    if (error) {
      avisar("E-mail ou senha inválidos.");
      return;
    }
    setLogado(true);
    void carregar();
  }

  async function sair() {
    await getSupabase()?.auth.signOut();
    setLogado(false);
    setAgendamentos([]);
    setBloqueios([]);
    setAutorizado(null);
  }

  async function atualizar(id: string, patch: Partial<Agendamento>) {
    const supabase = getSupabase();
    if (!supabase) return;
    const { error } = await supabase.from("agendamentos").update(patch).eq("id", id);
    if (error) {
      avisar(
        error.code === "23P01"
          ? "Esse novo horário conflita com outro agendamento ou bloqueio."
          : "Não foi possível atualizar. Tente novamente.",
      );
      return;
    }
    setAgendamentos((atual) => atual.map((a) => (a.id === id ? { ...a, ...patch } : a)));
    avisar("Agendamento atualizado.", "ok");
  }

  async function excluir(id: string) {
    if (!window.confirm("Excluir este agendamento definitivamente?")) return;
    const supabase = getSupabase();
    if (!supabase) return;
    const { error } = await supabase.from("agendamentos").delete().eq("id", id);
    if (error) {
      avisar("Não foi possível excluir.");
      return;
    }
    setAgendamentos((atual) => atual.filter((a) => a.id !== id));
    avisar("Agendamento excluído.", "ok");
  }

  function remarcar(a: Agendamento) {
    const novaData = window.prompt("Nova data (AAAA-MM-DD):", a.data);
    if (!novaData) return;
    const novoHorario = window.prompt("Novo horário (HH:MM):", a.horario_inicio.slice(0, 5));
    if (!novoHorario) return;
    void atualizar(a.id, { data: novaData, horario_inicio: novoHorario, status: "pendente" });
  }

  async function criarBloqueio(e: React.FormEvent) {
    e.preventDefault();
    const erros = validarBloqueio({
      dataISO: bloqueioData,
      inicio: bloqueioInicio,
      fim: bloqueioFim,
      motivo: bloqueioMotivo,
    });
    if (erros.length) {
      avisar(erros.join(" "));
      return;
    }
    const supabase = getSupabase();
    if (!supabase) return;
    setSalvandoBloqueio(true);
    const { data: sessao } = await supabase.auth.getSession();
    const { data, error } = await supabase
      .from("bloqueios_agenda")
      .insert({
        data: bloqueioData,
        horario_inicio: bloqueioInicio,
        horario_fim: bloqueioFim,
        motivo: bloqueioMotivo.trim() || null,
        criado_por: sessao.session?.user.id || null,
      })
      .select("*")
      .single();
    setSalvandoBloqueio(false);
    if (error) {
      avisar(
        error.code === "23P01"
          ? "Não foi possível bloquear: já existe agendamento ativo ou outro bloqueio nesse período. Remarque/cancele antes."
          : "Não foi possível criar o bloqueio. Confira se a migração foi aplicada.",
      );
      return;
    }
    setBloqueios((atual) =>
      [...atual, data as Bloqueio].sort((a, b) => `${a.data}${a.horario_inicio}`.localeCompare(`${b.data}${b.horario_inicio}`)),
    );
    setBloqueioMotivo("");
    avisar("Horário bloqueado. Ele não aparecerá mais na agenda pública.", "ok");
  }

  async function excluirBloqueio(id: string) {
    if (!window.confirm("Remover este bloqueio e liberar o horário?")) return;
    const supabase = getSupabase();
    if (!supabase) return;
    const { error } = await supabase.from("bloqueios_agenda").delete().eq("id", id);
    if (error) {
      avisar("Não foi possível remover o bloqueio.");
      return;
    }
    setBloqueios((atual) => atual.filter((b) => b.id !== id));
    avisar("Bloqueio removido e horário liberado.", "ok");
  }

  function bloquearDiaInteiro() {
    setBloqueioInicio("09:00");
    const dia = new Date(`${bloqueioData}T12:00:00`).getDay();
    setBloqueioFim(dia === 6 ? "16:00" : "18:00");
    if (!bloqueioMotivo) setBloqueioMotivo("Clínica fechada");
  }

  const hoje = hojeISO();
  const filtrados = useMemo(
    () =>
      agendamentos.filter((a) => {
        if (filtroStatus !== "todos" && a.status !== filtroStatus) return false;
        if (filtroData && a.data !== filtroData) return false;
        if (
          busca &&
          !`${a.nome} ${a.telefone} ${nomeServico(a.servico_id)}`.toLowerCase().includes(busca.toLowerCase())
        )
          return false;
        return true;
      }),
    [agendamentos, busca, filtroStatus, filtroData],
  );

  const bloqueiosVisiveis = useMemo(
    () => bloqueios.filter((b) => b.data >= hoje && (!filtroData || b.data === filtroData)),
    [bloqueios, filtroData, hoje],
  );

  const metricas = {
    hoje: agendamentos.filter((a) => a.data === hoje && a.status !== "cancelado").length,
    pendentes: agendamentos.filter((a) => a.status === "pendente").length,
    proximos: agendamentos.filter((a) => a.data >= hoje && a.status !== "cancelado").length,
    bloqueios: bloqueios.filter((b) => b.data >= hoje).length,
    receitaPrevista: agendamentos
      .filter((a) => a.data >= hoje && (a.status === "pendente" || a.status === "confirmado"))
      .reduce((soma, a) => soma + Number(a.preco || 0), 0),
  };

  const inputCls =
    "w-full rounded-2xl border border-blush-200 bg-white px-4 py-3 outline-none transition focus:border-blush-500 focus:ring-4 focus:ring-blush-100";

  if (!supabaseConfigurado) {
    return (
      <main className="mx-auto max-w-xl px-4 py-20">
        <div className="rounded-[2rem] bg-white p-8 shadow-soft">
          <h1 className="font-display text-3xl text-cocoa-900">Painel da equipe</h1>
          <p className="mt-3 leading-7 text-cocoa-700">
            O Supabase ainda não está conectado (modo demonstração). Configure as variáveis públicas,
            aplique <code className="rounded bg-cream px-1.5 py-0.5 text-sm">supabase/schema.sql</code> e crie o
            usuário admin conforme o README.
          </p>
          <Link href="/" className="mt-6 inline-block rounded-full bg-blush-600 px-6 py-3 font-bold text-white">Voltar ao site</Link>
        </div>
      </main>
    );
  }

  if (!logado) {
    return (
      <main className="relative mx-auto flex min-h-screen max-w-md items-center px-4 py-16">
        <form onSubmit={entrar} className="w-full rounded-[2rem] bg-white p-8 shadow-soft ring-1 ring-blush-100">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-blush-600">{CLINICA.nome}</p>
          <h1 className="mt-2 font-display text-4xl text-cocoa-900">Painel da equipe</h1>
          <p className="mt-2 text-sm leading-6 text-cocoa-700">Agenda, confirmações, bloqueios e contato com clientes em um só lugar.</p>
          <label className="mt-7 block text-sm font-semibold">E-mail
            <input type="email" required className={`${inputCls} mt-1.5`} value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
          </label>
          <label className="mt-4 block text-sm font-semibold">Senha
            <input type="password" required className={`${inputCls} mt-1.5`} value={senha} onChange={(e) => setSenha(e.target.value)} autoComplete="current-password" />
          </label>
          {feedback && <p className="mt-4 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700" role="status">{feedback}</p>}
          <button className="mt-6 w-full rounded-full bg-cocoa-900 px-6 py-4 font-bold text-white transition hover:bg-blush-600">Entrar no painel</button>
          <Link href="/" className="mt-4 block text-center text-sm font-semibold text-blush-600 hover:underline">Voltar ao site</Link>
        </form>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-[2rem] bg-cocoa-900 p-6 text-white shadow-soft sm:p-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-blush-300">{CLINICA.nome}</p>
          <h1 className="mt-1 font-display text-4xl">Agenda da clínica</h1>
          <p className="mt-1 text-sm text-white/70">Confirme clientes, bloqueie compromissos e mantenha a agenda pública sempre correta.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => void carregar()} className="rounded-full bg-white/10 px-5 py-3 text-sm font-bold ring-1 ring-white/20 transition hover:bg-white/20">Atualizar</button>
          <button onClick={sair} className="rounded-full bg-white px-5 py-3 text-sm font-bold text-cocoa-900">Sair</button>
        </div>
      </header>

      <section className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-5" aria-label="Métricas da agenda">
        {[
          { rotulo: "Atendimentos hoje", valor: String(metricas.hoje), detalhe: "sem cancelados" },
          { rotulo: "Pendentes", valor: String(metricas.pendentes), detalhe: "aguardando confirmação" },
          { rotulo: "Próximos", valor: String(metricas.proximos), detalhe: "a partir de hoje" },
          { rotulo: "Bloqueios futuros", valor: String(metricas.bloqueios), detalhe: "fora da agenda pública" },
          { rotulo: "Receita prevista", valor: formatarPreco(metricas.receitaPrevista), detalhe: "pendentes + confirmados" },
        ].map((m) => (
          <article key={m.rotulo} className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-blush-100">
            <p className="text-sm font-semibold text-cocoa-700">{m.rotulo}</p>
            <p className="mt-1 font-display text-3xl text-cocoa-900">{m.valor}</p>
            <p className="mt-1 text-xs text-cocoa-700">{m.detalhe}</p>
          </article>
        ))}
      </section>

      {feedback && (
        <p className={`mt-5 rounded-2xl px-4 py-3 text-sm ${feedbackTipo === "ok" ? "bg-sage-100 text-sage-600" : "bg-red-50 text-red-700"}`} role="status">
          {feedback}
        </p>
      )}

      <div className="mt-6 grid items-start gap-6 xl:grid-cols-[1.45fr_0.85fr]">
        <section>
          <div className="grid gap-3 rounded-3xl bg-white p-4 shadow-sm ring-1 ring-blush-100 sm:grid-cols-3">
            <input className={inputCls} placeholder="Buscar nome, telefone ou serviço" value={busca} onChange={(e) => setBusca(e.target.value)} />
            <select className={inputCls} value={filtroStatus} onChange={(e) => setFiltroStatus(e.target.value)} aria-label="Filtrar por status">
              <option value="todos">Todos os status</option>
              {Object.entries(STATUS_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
            <input type="date" className={inputCls} value={filtroData} onChange={(e) => setFiltroData(e.target.value)} aria-label="Filtrar por data" />
          </div>

          {carregando && <p className="mt-6 text-cocoa-700">Carregando agenda…</p>}
          {autorizado && !carregando && filtrados.length === 0 && (
            <p className="mt-6 rounded-3xl bg-white p-10 text-center text-cocoa-700 shadow-sm">Nenhum agendamento encontrado com esses filtros.</p>
          )}

          <div className="mt-5 space-y-4">
            {filtrados.map((a) => {
              const fim = hhmm(minutos(a.horario_inicio.slice(0, 5)) + a.duracao_min);
              const mensagemWhats = `Olá, ${a.nome}! Aqui é da ${CLINICA.nome}. Sobre seu agendamento de ${nomeServico(a.servico_id)} em ${dataBR(a.data)} às ${a.horario_inicio.slice(0, 5)}, podemos confirmar?`;
              const whats = linkWhatsAppCliente(a.telefone, mensagemWhats);
              return (
                <article key={a.id} className="rounded-[1.8rem] bg-white p-5 shadow-sm ring-1 ring-blush-100 transition hover:shadow-soft sm:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex gap-4">
                      <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-2xl bg-blush-50 text-blush-700">
                        <span className="font-display text-xl leading-none">{a.horario_inicio.slice(0, 5)}</span>
                        <span className="mt-1 text-[11px] font-bold">até {fim}</span>
                      </div>
                      <div>
                        <h2 className="text-lg font-bold text-cocoa-900">{a.nome}</h2>
                        <p className="font-medium text-blush-700">{nomeServico(a.servico_id)}</p>
                        <p className="mt-1 text-sm text-cocoa-700">
                          {dataBR(a.data)} · {a.duracao_min} min · {formatarPreco(Number(a.preco))}
                        </p>
                        <p className="text-sm text-cocoa-700">{a.telefone}{a.mensagem ? ` · “${a.mensagem}”` : ""}</p>
                      </div>
                    </div>
                    <span className={`rounded-full px-3 py-1.5 text-xs font-bold ${a.status === "confirmado" ? "bg-sage-100 text-sage-600" : a.status === "cancelado" ? "bg-red-50 text-red-700" : a.status === "concluido" ? "bg-cocoa-900 text-white" : "bg-blush-50 text-blush-700"}`}>
                      {STATUS_LABEL[a.status]}
                    </span>
                  </div>
                  <div className="mt-5 flex flex-wrap gap-2 text-sm font-bold">
                    {whats && (
                      <a href={whats} target="_blank" rel="noreferrer" className="rounded-full bg-sage-600 px-4 py-2.5 text-white transition hover:opacity-90">
                        ✆ Chamar no WhatsApp
                      </a>
                    )}
                    {a.status !== "confirmado" && a.status !== "concluido" && (
                      <button onClick={() => void atualizar(a.id, { status: "confirmado" })} className="rounded-full bg-cocoa-900 px-4 py-2.5 text-white">Confirmar</button>
                    )}
                    {a.status === "confirmado" && (
                      <button onClick={() => void atualizar(a.id, { status: "concluido" })} className="rounded-full bg-cocoa-900 px-4 py-2.5 text-white">Concluir</button>
                    )}
                    <button onClick={() => remarcar(a)} className="rounded-full border border-blush-200 px-4 py-2.5">Remarcar</button>
                    {a.status !== "cancelado" && (
                      <button onClick={() => void atualizar(a.id, { status: "cancelado" })} className="rounded-full border border-red-200 px-4 py-2.5 text-red-700">Cancelar</button>
                    )}
                    <button onClick={() => void excluir(a.id)} className="rounded-full px-4 py-2.5 text-red-700 hover:bg-red-50">Excluir</button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <aside className="space-y-5 xl:sticky xl:top-6">
          <form onSubmit={criarBloqueio} className="rounded-[2rem] bg-white p-6 shadow-soft ring-1 ring-blush-100">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-blush-600">Disponibilidade</p>
            <h2 className="mt-1 font-display text-3xl text-cocoa-900">Bloquear horário</h2>
            <p className="mt-2 text-sm leading-6 text-cocoa-700">
              Médico, almoço, folga ou compromisso: o período some da agenda pública na hora.
            </p>
            <label className="mt-5 block text-sm font-semibold">Data
              <input type="date" className={`${inputCls} mt-1.5`} value={bloqueioData} onChange={(e) => setBloqueioData(e.target.value)} />
            </label>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <label className="block text-sm font-semibold">Início
                <input type="time" step="900" className={`${inputCls} mt-1.5`} value={bloqueioInicio} onChange={(e) => setBloqueioInicio(e.target.value)} />
              </label>
              <label className="block text-sm font-semibold">Fim
                <input type="time" step="900" className={`${inputCls} mt-1.5`} value={bloqueioFim} onChange={(e) => setBloqueioFim(e.target.value)} />
              </label>
            </div>
            <label className="mt-4 block text-sm font-semibold">Motivo <span className="font-normal text-cocoa-700">(só equipe vê)</span>
              <input className={`${inputCls} mt-1.5`} value={bloqueioMotivo} onChange={(e) => setBloqueioMotivo(e.target.value)} placeholder="Ex.: consulta médica" maxLength={160} />
            </label>
            <button type="button" onClick={bloquearDiaInteiro} className="mt-3 text-sm font-bold text-blush-600 hover:underline">
              Preencher dia inteiro
            </button>
            <button disabled={salvandoBloqueio} className="mt-4 w-full rounded-full bg-blush-600 px-6 py-3.5 font-bold text-white transition hover:bg-blush-700 disabled:opacity-60">
              {salvandoBloqueio ? "Bloqueando…" : "Bloquear período"}
            </button>
          </form>

          <section className="rounded-[2rem] bg-white p-6 shadow-sm ring-1 ring-blush-100">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-2xl text-cocoa-900">Bloqueios futuros</h2>
              <span className="rounded-full bg-blush-50 px-3 py-1 text-xs font-bold text-blush-700">{bloqueiosVisiveis.length}</span>
            </div>
            {bloqueiosVisiveis.length === 0 ? (
              <p className="mt-4 text-sm leading-6 text-cocoa-700">Nenhum bloqueio futuro{filtroData ? " nesta data" : ""}.</p>
            ) : (
              <ul className="mt-4 space-y-3">
                {bloqueiosVisiveis.map((b) => (
                  <li key={b.id} className="rounded-2xl bg-cream p-4 ring-1 ring-blush-100">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-bold text-cocoa-900">{dataBR(b.data)} · {b.horario_inicio.slice(0, 5)}–{b.horario_fim.slice(0, 5)}</p>
                        <p className="mt-1 text-sm text-cocoa-700">{b.motivo || "Sem motivo informado"}</p>
                      </div>
                      <button onClick={() => void excluirBloqueio(b.id)} className="shrink-0 rounded-full bg-white px-3 py-2 text-xs font-bold text-red-700 ring-1 ring-red-100">
                        Liberar
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </aside>
      </div>
    </main>
  );
}
