"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { SERVICOS, formatarPreco } from "@/lib/data";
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
  created_at: string;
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

export default function AdminPage() {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [logado, setLogado] = useState(false);
  const [autorizado, setAutorizado] = useState<boolean | null>(null);
  const [agendamentos, setAgendamentos] = useState<Agendamento[]>([]);
  const [busca, setBusca] = useState("");
  const [filtroStatus, setFiltroStatus] = useState("todos");
  const [filtroData, setFiltroData] = useState("");
  const [feedback, setFeedback] = useState("");
  const [carregando, setCarregando] = useState(false);

  const carregar = useCallback(async () => {
    const supabase = getSupabase();
    if (!supabase) return;
    setCarregando(true);
    const { data, error } = await supabase
      .from("agendamentos")
      .select("*")
      .order("data", { ascending: true })
      .order("horario_inicio", { ascending: true })
      .limit(300);
    setCarregando(false);
    if (error) {
      setAutorizado(false);
      setFeedback("Sem permissão para ver agendamentos. Confira se seu usuário está em admin_users.");
      return;
    }
    setAutorizado(true);
    setAgendamentos((data || []) as Agendamento[]);
  }, []);

  useEffect(() => {
    const supabase = getSupabase();
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => {
      setLogado(Boolean(data.session));
      if (data.session) carregar();
    });
  }, [carregar]);

  async function entrar(e: React.FormEvent) {
    e.preventDefault();
    const supabase = getSupabase();
    if (!supabase) return;
    setFeedback("");
    const { error } = await supabase.auth.signInWithPassword({ email, password: senha });
    if (error) { setFeedback("E-mail ou senha inválidos."); return; }
    setLogado(true);
    carregar();
  }

  async function sair() {
    await getSupabase()?.auth.signOut();
    setLogado(false);
    setAgendamentos([]);
    setAutorizado(null);
  }

  async function atualizar(id: string, patch: Partial<Agendamento>) {
    const supabase = getSupabase();
    if (!supabase) return;
    const { error } = await supabase.from("agendamentos").update(patch).eq("id", id);
    if (error) { setFeedback("Não foi possível atualizar. Tente novamente."); return; }
    setAgendamentos((atual) => atual.map((a) => (a.id === id ? { ...a, ...patch } : a)));
  }

  async function excluir(id: string) {
    if (!window.confirm("Excluir este agendamento definitivamente?")) return;
    const supabase = getSupabase();
    if (!supabase) return;
    const { error } = await supabase.from("agendamentos").delete().eq("id", id);
    if (error) { setFeedback("Não foi possível excluir."); return; }
    setAgendamentos((atual) => atual.filter((a) => a.id !== id));
  }

  function remarcar(a: Agendamento) {
    const novaData = window.prompt("Nova data (AAAA-MM-DD):", a.data);
    if (!novaData) return;
    const novoHorario = window.prompt("Novo horário (HH:MM):", a.horario_inicio.slice(0, 5));
    if (!novoHorario) return;
    atualizar(a.id, { data: novaData, horario_inicio: novoHorario, status: "pendente" });
  }

  const hoje = new Date().toISOString().slice(0, 10);
  const filtrados = useMemo(
    () =>
      agendamentos.filter((a) => {
        if (filtroStatus !== "todos" && a.status !== filtroStatus) return false;
        if (filtroData && a.data !== filtroData) return false;
        if (busca && !`${a.nome} ${a.telefone} ${nomeServico(a.servico_id)}`.toLowerCase().includes(busca.toLowerCase())) return false;
        return true;
      }),
    [agendamentos, busca, filtroStatus, filtroData],
  );

  const metricas = {
    hoje: agendamentos.filter((a) => a.data === hoje && a.status !== "cancelado").length,
    pendentes: agendamentos.filter((a) => a.status === "pendente").length,
    proximos: agendamentos.filter((a) => a.data >= hoje && a.status !== "cancelado").length,
    receitaPrevista: agendamentos
      .filter((a) => a.data >= hoje && (a.status === "pendente" || a.status === "confirmado"))
      .reduce((soma, a) => soma + Number(a.preco || 0), 0),
  };

  const inputCls = "w-full rounded-xl border border-blush-200 bg-white px-4 py-3 outline-none focus:border-blush-500 focus:ring-2 focus:ring-blush-100";

  if (!supabaseConfigurado) {
    return (
      <main className="mx-auto max-w-xl px-4 py-20">
        <div className="rounded-3xl bg-white p-8 shadow-soft">
          <h1 className="font-display text-3xl text-cocoa-900">Painel da equipe</h1>
          <p className="mt-3 text-cocoa-700">
            O Supabase ainda não está conectado (modo demonstração). Configure
            <code className="mx-1 rounded bg-cream px-1.5 py-0.5 text-sm">NEXT_PUBLIC_SUPABASE_URL</code> e
            <code className="mx-1 rounded bg-cream px-1.5 py-0.5 text-sm">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>,
            aplique <code className="rounded bg-cream px-1.5 py-0.5 text-sm">supabase/schema.sql</code> e crie o
            usuário admin conforme o README.
          </p>
          <Link href="/" className="mt-6 inline-block rounded-full bg-blush-600 px-6 py-3 font-semibold text-white">Voltar ao site</Link>
        </div>
      </main>
    );
  }

  if (!logado) {
    return (
      <main className="mx-auto max-w-md px-4 py-20">
        <form onSubmit={entrar} className="rounded-3xl bg-white p-8 shadow-soft">
          <h1 className="font-display text-3xl text-cocoa-900">Painel da equipe</h1>
          <p className="mt-1 text-sm text-cocoa-700">Entre com o usuário admin criado no Supabase Auth.</p>
          <label className="mt-6 block text-sm font-medium">E-mail
            <input type="email" required className={`${inputCls} mt-1`} value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
          </label>
          <label className="mt-4 block text-sm font-medium">Senha
            <input type="password" required className={`${inputCls} mt-1`} value={senha} onChange={(e) => setSenha(e.target.value)} autoComplete="current-password" />
          </label>
          {feedback && <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700" role="status">{feedback}</p>}
          <button className="mt-6 w-full rounded-full bg-blush-600 px-6 py-3.5 font-semibold text-white hover:bg-blush-700">Entrar</button>
        </form>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl text-cocoa-900">Agenda da clínica</h1>
          <p className="text-sm text-cocoa-700">Confirme, remarque ou cancele os agendamentos recebidos pelo site.</p>
        </div>
        <button onClick={sair} className="rounded-full border border-blush-200 bg-white px-5 py-2.5 text-sm font-semibold">Sair</button>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { rotulo: "Agendamentos hoje", valor: String(metricas.hoje) },
          { rotulo: "Pendentes de confirmação", valor: String(metricas.pendentes) },
          { rotulo: "Próximos agendamentos", valor: String(metricas.proximos) },
          { rotulo: "Receita prevista (próximos)", valor: formatarPreco(metricas.receitaPrevista) },
        ].map((m) => (
          <div key={m.rotulo} className="rounded-3xl bg-white p-5 shadow-sm">
            <p className="text-sm text-cocoa-700">{m.rotulo}</p>
            <p className="mt-1 font-display text-3xl text-cocoa-900">{m.valor}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-3 rounded-3xl bg-white p-4 shadow-sm sm:grid-cols-3">
        <input className={inputCls} placeholder="Buscar por nome, telefone ou serviço" value={busca} onChange={(e) => setBusca(e.target.value)} />
        <select className={inputCls} value={filtroStatus} onChange={(e) => setFiltroStatus(e.target.value)}>
          <option value="todos">Todos os status</option>
          {Object.entries(STATUS_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
        <input type="date" className={inputCls} value={filtroData} onChange={(e) => setFiltroData(e.target.value)} aria-label="Filtrar por data" />
      </div>

      {feedback && <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700" role="status">{feedback}</p>}
      {carregando && <p className="mt-6 text-cocoa-700">Carregando agenda…</p>}
      {autorizado && !carregando && filtrados.length === 0 && (
        <p className="mt-6 rounded-3xl bg-white p-8 text-center text-cocoa-700 shadow-sm">Nenhum agendamento encontrado com esses filtros.</p>
      )}

      <div className="mt-6 space-y-3">
        {filtrados.map((a) => (
          <article key={a.id} className="rounded-3xl bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-semibold text-cocoa-900">{a.nome} · {nomeServico(a.servico_id)}</h2>
                <p className="mt-0.5 text-sm text-cocoa-700">
                  {new Date(`${a.data}T12:00:00`).toLocaleDateString("pt-BR")} às {a.horario_inicio.slice(0, 5)} · {a.duracao_min} min · {formatarPreco(Number(a.preco))}
                </p>
                <p className="text-sm text-cocoa-700">
                  WhatsApp: <a className="font-medium text-sage-600 hover:underline" href={`https://wa.me/55${a.telefone.replace(/\D/g, "")}`} target="_blank" rel="noreferrer">{a.telefone}</a>
                  {a.mensagem ? ` · “${a.mensagem}”` : ""}
                </p>
              </div>
              <span className={`rounded-full px-3 py-1 text-xs font-semibold ${a.status === "confirmado" ? "bg-sage-100 text-sage-600" : a.status === "cancelado" ? "bg-red-50 text-red-700" : "bg-blush-50 text-blush-700"}`}>
                {STATUS_LABEL[a.status]}
              </span>
            </div>
            <div className="mt-4 flex flex-wrap gap-2 text-sm font-medium">
              {a.status !== "confirmado" && <button onClick={() => atualizar(a.id, { status: "confirmado" })} className="rounded-full bg-sage-600 px-4 py-2 text-white">Confirmar</button>}
              {a.status === "confirmado" && <button onClick={() => atualizar(a.id, { status: "concluido" })} className="rounded-full bg-cocoa-900 px-4 py-2 text-white">Concluir</button>}
              <button onClick={() => remarcar(a)} className="rounded-full border border-blush-200 px-4 py-2">Remarcar</button>
              {a.status !== "cancelado" && <button onClick={() => atualizar(a.id, { status: "cancelado" })} className="rounded-full border border-red-200 px-4 py-2 text-red-700">Cancelar</button>}
              <button onClick={() => excluir(a.id)} className="rounded-full px-4 py-2 text-red-700 hover:bg-red-50">Excluir</button>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}
