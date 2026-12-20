import Image from "next/image";
import Booking from "@/components/Booking";
import Reveal from "@/components/Reveal";
import { CLINICA, SERVICOS, formatarPreco } from "@/lib/data";

const BENEFICIOS = [
  { icone: "✦", titulo: "Avaliação personalizada", texto: "Cada atendimento começa entendendo sua pele, seu corpo e seu objetivo — sem pacote genérico." },
  { icone: "♡", titulo: "Cuidado em cada detalhe", texto: "Ambiente acolhedor, higiene rigorosa e protocolos pensados para conforto e segurança." },
  { icone: "◷", titulo: "Agenda inteligente", texto: "Horários livres em tempo real, considerando duração, atendimentos e bloqueios da equipe." },
  { icone: "↗", titulo: "Resultado acompanhado", texto: "Orientação pós-procedimento e plano de manutenção para o cuidado continuar em casa." },
];

const FAQ = [
  { q: "Preciso agendar antes?", a: "Recomendamos agendar online ou pelo WhatsApp para garantir seu horário. Encaixes dependem da agenda do dia." },
  { q: "Como funciona a confirmação?", a: "Você reserva pelo site e o horário sai da agenda pública. A equipe confirma os detalhes pelo WhatsApp." },
  { q: "Por que alguns horários não aparecem?", a: "Horários já reservados, bloqueados pela equipe ou sem tempo suficiente para a duração do tratamento são ocultados automaticamente." },
  { q: "Quais formas de pagamento são aceitas?", a: "Confirme as formas de pagamento e condições de pacotes diretamente com a clínica pelo WhatsApp." },
  { q: "Posso cancelar ou remarcar?", a: "Sim. Avise com antecedência pelo WhatsApp para liberarmos o horário para outra cliente." },
];

const GALERIA = [
  { src: "/img/frenteespaco.jpg", alt: "Fachada do espaço", classe: "lg:col-span-2 lg:row-span-2 h-72 lg:h-full" },
  { src: "/img/equipe.jpg", alt: "Equipe da clínica", classe: "h-72" },
  { src: "/img/marcinha.jpg", alt: "Profissional da clínica", classe: "h-72" },
  { src: "/img/limpezapele.jpg", alt: "Limpeza de pele", classe: "h-72" },
  { src: "/img/massagem.jpg", alt: "Massagem relaxante", classe: "h-72" },
  { src: "/img/drenagem.jpg", alt: "Drenagem linfática", classe: "h-72 lg:col-span-2" },
];

const CATEGORIAS = ["Facial", "Corporal", "Bem-estar", "Laser", "Procedimentos"];

export default function Home() {
  return (
    <main className="overflow-x-clip">
      <header className="fixed inset-x-0 top-0 z-50 border-b border-white/40 bg-cream/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <a href="#inicio" className="flex items-center gap-3" aria-label="Vida Espaço Estética — início">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-cocoa-900 font-display text-xl text-blush-200">V</span>
            <span className="leading-tight">
              <span className="block whitespace-nowrap font-display text-lg text-cocoa-900 sm:text-xl">Vida Espaço Estética</span>
              <span className="hidden text-[11px] font-bold uppercase tracking-[0.22em] text-blush-600 sm:block">Beleza & bem-estar</span>
            </span>
          </a>
          <nav className="hidden items-center gap-8 text-sm font-semibold text-cocoa-800 lg:flex" aria-label="Navegação principal">
            <a href="#tratamentos" className="transition hover:text-blush-600">Tratamentos</a>
            <a href="#experiencia" className="transition hover:text-blush-600">Experiência</a>
            <a href="#sobre" className="transition hover:text-blush-600">Sobre</a>
            <a href="#galeria" className="transition hover:text-blush-600">Galeria</a>
            <a href="#faq" className="transition hover:text-blush-600">Dúvidas</a>
          </nav>
          <a href="#agendar" className="whitespace-nowrap rounded-full bg-cocoa-900 px-4 py-3 text-sm font-bold text-white shadow-soft transition hover:-translate-y-0.5 hover:bg-blush-600 sm:px-5">
            Agendar horário
          </a>
        </div>
      </header>

      {/* Landing / hero */}
      <section id="inicio" className="relative isolate overflow-hidden pt-28 lg:min-h-screen lg:pt-32">
        <div className="hero-glow absolute -left-40 top-20 -z-10 h-[34rem] w-[34rem] rounded-full bg-blush-200/60 blur-3xl" aria-hidden />
        <div className="absolute -right-48 top-64 -z-10 h-[38rem] w-[38rem] rounded-full bg-sage-100 blur-3xl" aria-hidden />
        <div className="mx-auto grid max-w-7xl items-center gap-14 px-4 pb-20 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:px-8 lg:pb-28">
          <Reveal>
            <p className="inline-flex items-center gap-2 rounded-full border border-blush-200 bg-white/70 px-4 py-2 text-xs font-bold uppercase tracking-[0.2em] text-blush-700">
              <span className="h-2 w-2 rounded-full bg-sage-600" /> Agenda online aberta
            </p>
            <h1 className="mt-7 max-w-3xl font-display text-5xl leading-[0.98] tracking-tight text-cocoa-900 sm:text-6xl lg:text-7xl xl:text-8xl">
              Sua beleza merece um <span className="italic text-blush-600">ritual</span>, não pressa.
            </h1>
            <p className="mt-7 max-w-2xl text-lg leading-8 text-cocoa-700 sm:text-xl">
              Tratamentos faciais, corporais e de bem-estar com avaliação personalizada,
              preços transparentes e reserva online em poucos passos.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <a href="#agendar" className="rounded-full bg-blush-600 px-8 py-4 font-bold text-white shadow-soft transition hover:-translate-y-1 hover:bg-blush-700">
                Reservar meu horário →
              </a>
              <a href="#tratamentos" className="rounded-full border border-cocoa-900/15 bg-white/80 px-8 py-4 font-bold text-cocoa-900 transition hover:-translate-y-1 hover:bg-white">
                Explorar tratamentos
              </a>
            </div>
            <dl className="mt-12 grid max-w-2xl grid-cols-3 divide-x divide-blush-200 border-y border-blush-200 py-6">
              <div className="pr-4"><dt className="font-display text-3xl text-cocoa-900 sm:text-4xl">8</dt><dd className="mt-1 text-xs font-semibold uppercase tracking-wide text-cocoa-700">tratamentos</dd></div>
              <div className="px-4"><dt className="font-display text-3xl text-cocoa-900 sm:text-4xl">Ter–Sáb</dt><dd className="mt-1 text-xs font-semibold uppercase tracking-wide text-cocoa-700">agenda online</dd></div>
              <div className="pl-4"><dt className="font-display text-3xl text-cocoa-900 sm:text-4xl">1 min</dt><dd className="mt-1 text-xs font-semibold uppercase tracking-wide text-cocoa-700">para reservar</dd></div>
            </dl>
          </Reveal>

          <Reveal delay={140} className="relative">
            <div className="absolute -inset-5 rounded-[3rem] border border-blush-200" aria-hidden />
            <div className="relative overflow-hidden rounded-[2.6rem] shadow-soft">
              <Image src="/img/equipe.jpg" alt="Equipe da Vida Espaço Estética" width={1000} height={1150} priority className="h-[560px] w-full object-cover lg:h-[680px]" />
              <div className="absolute inset-0 bg-gradient-to-t from-cocoa-900/55 via-transparent to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4 text-white">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.22em] text-blush-200">Atendimento personalizado</p>
                  <p className="mt-1 font-display text-2xl">Cuidado que começa na escuta.</p>
                </div>
                <a href="#agendar" className="hidden shrink-0 rounded-full bg-white px-5 py-3 text-sm font-bold text-cocoa-900 sm:block">Agendar</a>
              </div>
            </div>
            <div className="hero-float absolute -left-4 top-10 rounded-3xl bg-white/95 p-4 shadow-soft backdrop-blur sm:-left-10">
              <p className="text-xs font-bold uppercase tracking-widest text-blush-600">Próximo passo</p>
              <p className="mt-1 font-semibold text-cocoa-900">Escolha tratamento e horário</p>
              <p className="text-sm text-cocoa-700">Confirmação pelo WhatsApp</p>
            </div>
          </Reveal>
        </div>

        <div className="overflow-hidden border-y border-cocoa-900 bg-cocoa-900 py-4 text-cream" aria-hidden>
          <div className="marquee-track flex w-max gap-10 whitespace-nowrap font-display text-xl">
            {[0, 1].map((grupo) => (
              <div key={grupo} className="flex gap-10">
                {CATEGORIAS.concat(CATEGORIAS).map((categoria, i) => (
                  <span key={`${grupo}-${i}`} className="flex items-center gap-10">{categoria}<span className="text-blush-300">✦</span></span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tratamentos */}
      <section id="tratamentos" className="scroll-mt-24 bg-white py-24 lg:py-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal className="grid items-end gap-6 lg:grid-cols-[1fr_420px]">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.24em] text-blush-600">Menu de tratamentos</p>
              <h2 className="mt-3 max-w-3xl font-display text-4xl leading-tight text-cocoa-900 sm:text-5xl lg:text-6xl">
                Escolha pelo resultado que você procura
              </h2>
            </div>
            <p className="text-lg leading-8 text-cocoa-700">
              Cards completos com benefício, duração e investimento. Ao agendar, o tratamento já vem selecionado.
            </p>
          </Reveal>

          <div className="mt-14 grid gap-7 sm:grid-cols-2 xl:grid-cols-4">
            {SERVICOS.map((s, index) => (
              <Reveal key={s.id} delay={(index % 4) * 90}>
                <article className="group flex h-full flex-col overflow-hidden rounded-[2rem] bg-cream ring-1 ring-blush-100 transition duration-500 hover:-translate-y-2 hover:shadow-soft">
                  <div className="relative h-64 overflow-hidden">
                    <Image src={s.imagem} alt={s.nome} fill className="object-cover transition duration-700 group-hover:scale-110" sizes="(max-width:640px) 100vw, (max-width:1280px) 50vw, 25vw" />
                    <div className="absolute inset-0 bg-gradient-to-t from-cocoa-900/65 via-transparent to-transparent" />
                    <span className="absolute left-4 top-4 rounded-full bg-white/92 px-3 py-1.5 text-xs font-bold text-blush-700 backdrop-blur">{s.categoria}</span>
                    <span className="absolute bottom-4 right-4 rounded-full bg-cocoa-900/75 px-3 py-1.5 text-xs font-bold text-white backdrop-blur">{s.duracaoMin} min</span>
                    <p className="absolute bottom-4 left-4 max-w-[70%] font-display text-xl leading-tight text-white">{s.destaque}</p>
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <h3 className="font-display text-2xl text-cocoa-900">{s.nome}</h3>
                    <p className="mt-2 text-sm leading-6 text-cocoa-700">{s.descricao}</p>
                    <ul className="mt-4 space-y-2 text-sm text-cocoa-800">
                      {s.beneficios.map((beneficio) => (
                        <li key={beneficio} className="flex gap-2"><span className="text-blush-600">✦</span>{beneficio}</li>
                      ))}
                    </ul>
                    <div className="mt-auto pt-6">
                      <p className="text-xs font-semibold uppercase tracking-wide text-cocoa-700">Investimento</p>
                      <p className="mt-1 text-2xl font-bold text-cocoa-900">
                        {s.precoAPartirDe && <span className="text-sm font-medium">a partir de </span>}{formatarPreco(s.preco)}
                      </p>
                      <a href={`/?servico=${s.id}#agendar`} className="mt-4 block rounded-full bg-cocoa-900 px-5 py-3.5 text-center font-bold text-white transition group-hover:bg-blush-600">
                        Agendar este tratamento
                      </a>
                    </div>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Experiência */}
      <section id="experiencia" className="scroll-mt-24 overflow-hidden bg-cocoa-900 py-24 text-cream lg:py-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.24em] text-blush-300">A experiência Vida</p>
              <h2 className="mt-3 font-display text-4xl leading-tight sm:text-5xl lg:text-6xl">
                Do primeiro clique ao cuidado em casa
              </h2>
              <p className="mt-5 text-lg leading-8 text-cream/75">
                Uma jornada simples para você e organizada para a equipe: disponibilidade real,
                confirmação humana e orientação depois do procedimento.
              </p>
              <a href="#agendar" className="mt-8 inline-block rounded-full bg-blush-600 px-7 py-4 font-bold text-white transition hover:-translate-y-1 hover:bg-blush-500">
                Começar minha reserva
              </a>
            </div>
            <ol className="space-y-4">
              {[
                ["01", "Reserve sem telefonema", "Escolha tratamento, dia e um horário realmente livre. O sistema considera a duração completa da sessão."],
                ["02", "Confirmação acolhedora", "A equipe recebe sua solicitação e confirma pelo WhatsApp, tirando dúvidas antes da visita."],
                ["03", "Avaliação e tratamento", "O protocolo é ajustado à sua necessidade, com higiene, conforto e explicação de cada etapa."],
                ["04", "Pós-cuidado claro", "Você sai sabendo como cuidar da pele ou do corpo e quando vale retornar."],
              ].map(([numero, titulo, texto]) => (
                <li key={numero} className="grid grid-cols-[64px_1fr] gap-4 rounded-[1.6rem] bg-white/[0.06] p-6 ring-1 ring-white/10 transition hover:bg-white/[0.09]">
                  <span className="font-display text-4xl text-blush-300">{numero}</span>
                  <span><strong className="block text-lg">{titulo}</strong><span className="mt-1 block leading-7 text-cream/72">{texto}</span></span>
                </li>
              ))}
            </ol>
          </Reveal>
        </div>
      </section>

      {/* Sobre */}
      <section id="sobre" className="scroll-mt-24 py-24 lg:py-32">
        <div className="mx-auto grid max-w-7xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <Reveal className="relative">
            <Image src="/img/frenteespaco.jpg" alt="Espaço da clínica" width={1000} height={760} className="h-[560px] w-full rounded-[2.5rem] object-cover shadow-soft" />
            <div className="absolute -bottom-6 left-6 rounded-3xl bg-white p-5 shadow-soft">
              <p className="font-display text-2xl text-cocoa-900">{CLINICA.nome}</p>
              <p className="mt-1 max-w-xs text-sm text-cocoa-700">{CLINICA.endereco}</p>
            </div>
          </Reveal>
          <Reveal delay={120}>
            <p className="text-sm font-bold uppercase tracking-[0.24em] text-blush-600">Sobre nós</p>
            <h2 className="mt-3 font-display text-4xl leading-tight text-cocoa-900 sm:text-5xl lg:text-6xl">
              Técnica, acolhimento e beleza natural
            </h2>
            <p className="mt-6 text-lg leading-8 text-cocoa-700">
              Acreditamos que resultado bonito é aquele que respeita sua pele, seu corpo e sua rotina.
              Por isso, cada plano começa com escuta e avaliação — não com uma promessa pronta.
            </p>
            <div className="mt-9 grid gap-4 sm:grid-cols-2">
              {BENEFICIOS.map((b) => (
                <article key={b.titulo} className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-blush-100 transition hover:-translate-y-1 hover:shadow-soft">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-blush-50 text-xl text-blush-600" aria-hidden>{b.icone}</span>
                  <h3 className="mt-4 font-bold text-cocoa-900">{b.titulo}</h3>
                  <p className="mt-2 text-sm leading-6 text-cocoa-700">{b.texto}</p>
                </article>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* Galeria */}
      <section id="galeria" className="scroll-mt-24 bg-white py-24 lg:py-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal className="flex flex-wrap items-end justify-between gap-5">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.24em] text-blush-600">Galeria</p>
              <h2 className="mt-3 font-display text-4xl text-cocoa-900 sm:text-5xl lg:text-6xl">Um espaço feito para respirar</h2>
            </div>
            <a href="#agendar" className="rounded-full border border-blush-200 px-6 py-3 font-bold text-cocoa-900 transition hover:bg-blush-50">Quero conhecer →</a>
          </Reveal>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {GALERIA.map((g, index) => (
              <Reveal key={g.src} delay={(index % 4) * 80} className={g.classe}>
                <figure className="group relative h-full min-h-72 overflow-hidden rounded-[2rem]">
                  <Image src={g.src} alt={g.alt} fill className="object-cover transition duration-700 group-hover:scale-110" sizes="(max-width:640px) 100vw, (max-width:1024px) 50vw, 50vw" />
                  <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-cocoa-900/70 to-transparent p-5 pt-16 font-semibold text-white opacity-0 transition group-hover:opacity-100">
                    {g.alt}
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Agendamento */}
      <section className="relative overflow-hidden bg-blush-50 py-24 lg:py-32">
        <div className="absolute -right-32 top-0 h-96 w-96 rounded-full bg-blush-200/50 blur-3xl" aria-hidden />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal className="mx-auto mb-12 max-w-3xl text-center">
            <p className="text-sm font-bold uppercase tracking-[0.24em] text-blush-600">Reserva online</p>
            <h2 className="mt-3 font-display text-4xl text-cocoa-900 sm:text-5xl lg:text-6xl">Seu horário, sem conflito e sem espera</h2>
            <p className="mt-4 text-lg leading-8 text-cocoa-700">
              A agenda pública mostra somente horários compatíveis com o tratamento e livres naquele momento.
            </p>
          </Reveal>
          <Reveal><Booking /></Reveal>

          <div className="mt-8 grid gap-5 md:grid-cols-3">
            <article className="rounded-3xl bg-white p-7 shadow-sm ring-1 ring-blush-100">
              <h3 className="font-display text-2xl text-cocoa-900">Horários</h3>
              <ul className="mt-4 space-y-3 text-sm text-cocoa-700">
                {CLINICA.horarios.map((h) => (
                  <li key={h.dias} className="flex justify-between gap-3 border-b border-blush-50 pb-3 last:border-0"><span>{h.dias}</span><strong className="text-cocoa-900">{h.horario}</strong></li>
                ))}
              </ul>
            </article>
            <article className="rounded-3xl bg-white p-7 shadow-sm ring-1 ring-blush-100">
              <h3 className="font-display text-2xl text-cocoa-900">Onde estamos</h3>
              <p className="mt-4 leading-7 text-cocoa-700">{CLINICA.endereco}</p>
              <a className="mt-4 inline-block font-bold text-blush-600 hover:underline" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CLINICA.endereco)}`} target="_blank" rel="noreferrer">
                Abrir no mapa →
              </a>
            </article>
            <article className="rounded-3xl bg-cocoa-900 p-7 text-white shadow-soft">
              <h3 className="font-display text-2xl">Prefere conversar?</h3>
              <p className="mt-3 leading-7 text-white/75">A equipe ajuda a escolher o tratamento e o melhor horário.</p>
              <a href={`https://wa.me/${CLINICA.whatsapp}`} target="_blank" rel="noreferrer" className="mt-5 inline-block rounded-full bg-white px-6 py-3 font-bold text-cocoa-900 transition hover:-translate-y-0.5">
                Chamar no WhatsApp
              </a>
            </article>
          </div>
        </div>
      </section>

      {/* FAQ + CTA */}
      <section id="faq" className="scroll-mt-24 py-24 lg:py-32">
        <div className="mx-auto grid max-w-7xl gap-14 px-4 sm:px-6 lg:grid-cols-[0.85fr_1.15fr] lg:px-8">
          <Reveal>
            <p className="text-sm font-bold uppercase tracking-[0.24em] text-blush-600">Perguntas frequentes</p>
            <h2 className="mt-3 font-display text-4xl leading-tight text-cocoa-900 sm:text-5xl">Antes de reservar</h2>
            <p className="mt-5 text-lg leading-8 text-cocoa-700">
              Transparência também faz parte do cuidado. Se sua dúvida não estiver aqui, fale com a equipe.
            </p>
            <a href={`https://wa.me/${CLINICA.whatsapp}`} target="_blank" rel="noreferrer" className="mt-7 inline-block rounded-full bg-sage-600 px-7 py-4 font-bold text-white transition hover:-translate-y-1">
              Tirar dúvida no WhatsApp
            </a>
          </Reveal>
          <div className="space-y-3">
            {FAQ.map((f, index) => (
              <Reveal key={f.q} delay={index * 70}>
                <details className="group rounded-3xl border border-blush-100 bg-white px-6 py-5 shadow-sm open:shadow-soft">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-bold text-cocoa-900">
                    {f.q}<span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blush-50 text-blush-600 transition group-open:rotate-45">+</span>
                  </summary>
                  <p className="mt-3 leading-7 text-cocoa-700">{f.a}</p>
                </details>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="px-4 pb-24 sm:px-6 lg:px-8">
        <Reveal className="relative mx-auto max-w-7xl overflow-hidden rounded-[2.5rem] bg-cocoa-900 px-6 py-16 text-center text-white shadow-soft sm:px-12 lg:py-20">
          <Image src="/img/massagem.jpg" alt="" fill className="object-cover opacity-25" sizes="100vw" />
          <div className="relative mx-auto max-w-3xl">
            <p className="text-sm font-bold uppercase tracking-[0.24em] text-blush-200">Seu momento começa agora</p>
            <h2 className="mt-3 font-display text-4xl leading-tight sm:text-5xl lg:text-6xl">Reserve um cuidado só seu</h2>
            <p className="mt-4 text-lg text-white/80">Escolha o tratamento e veja os horários realmente disponíveis.</p>
            <a href="#agendar" className="mt-8 inline-block rounded-full bg-white px-8 py-4 font-bold text-cocoa-900 transition hover:-translate-y-1">
              Ver horários disponíveis
            </a>
          </div>
        </Reveal>
      </section>

      <footer className="border-t border-blush-100 bg-white py-12">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 text-sm text-cocoa-700 sm:px-6 md:grid-cols-3 lg:px-8">
          <div>
            <p className="font-display text-2xl text-cocoa-900">Vida <span className="text-blush-600">Espaço Estética</span></p>
            <p className="mt-2">Beleza, bem-estar e agendamento inteligente.</p>
          </div>
          <p>{CLINICA.endereco}</p>
          <div className="flex gap-5 md:justify-end">
            <a href="#tratamentos" className="hover:text-blush-600">Tratamentos</a>
            <a href="#agendar" className="hover:text-blush-600">Agendar</a>
            <a href="/admin" className="hover:text-blush-600">Área da equipe</a>
          </div>
        </div>
      </footer>

      <a
        href={`https://wa.me/${CLINICA.whatsapp}`}
        target="_blank"
        rel="noreferrer"
        aria-label="Falar no WhatsApp"
        className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-full bg-sage-600 px-5 py-3.5 font-bold text-white shadow-soft transition hover:-translate-y-1"
      >
        <span aria-hidden>✆</span><span className="hidden sm:inline">WhatsApp</span>
      </a>
    </main>
  );
}
