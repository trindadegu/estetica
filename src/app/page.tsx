import Image from "next/image";
import Booking from "@/components/Booking";
import { CLINICA, SERVICOS, formatarPreco } from "@/lib/data";

const BENEFICIOS = [
  { titulo: "Avaliação personalizada", texto: "Cada atendimento começa entendendo sua pele, seu corpo e seu objetivo — sem pacote genérico." },
  { titulo: "Protocolos com higiene rigorosa", texto: "Produtos de qualidade, materiais descartáveis quando aplicável e ambiente preparado para você." },
  { titulo: "Agendamento sem espera", texto: "Escolha serviço, dia e horário online e confirme pelo WhatsApp, sem ficar ligando." },
  { titulo: "Cuidado contínuo", texto: "Orientação pós-procedimento e plano de manutenção para o resultado durar." },
];

const FAQ = [
  { q: "Preciso agendar antes?", a: "Recomendamos agendar online ou pelo WhatsApp para garantir seu horário. Encaixes dependem da agenda do dia." },
  { q: "Como funciona a confirmação?", a: "Você solicita pelo site e a equipe confirma pelo WhatsApp. Se precisar remarcar, é só avisar por lá." },
  { q: "Quais formas de pagamento são aceitas?", a: "Confirme as formas de pagamento e condições de pacotes diretamente com a clínica pelo WhatsApp." },
  { q: "Depilação a laser dói?", a: "A sensação varia por pessoa e região. Na avaliação, a equipe explica o protocolo e os cuidados antes e depois." },
  { q: "Posso cancelar ou remarcar?", a: "Sim. Avise com antecedência pelo WhatsApp para liberarmos o horário para outra cliente." },
];

const GALERIA = [
  { src: "/img/frenteespaco.jpg", alt: "Fachada do espaço" },
  { src: "/img/equipe.jpg", alt: "Equipe da clínica" },
  { src: "/img/marcinha.jpg", alt: "Profissional da clínica" },
  { src: "/img/limpezapele.jpg", alt: "Limpeza de pele" },
  { src: "/img/massagem.jpg", alt: "Massagem relaxante" },
  { src: "/img/drenagem.jpg", alt: "Drenagem linfática" },
];

export default function Home() {
  return (
    <main>
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-blush-100 bg-cream/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <a href="#" className="font-display text-xl text-cocoa-900">
            Vida <span className="text-blush-600">Espaço Estética</span>
          </a>
          <nav className="hidden gap-6 text-sm font-medium text-cocoa-800 md:flex">
            <a href="#servicos" className="hover:text-blush-600">Serviços</a>
            <a href="#sobre" className="hover:text-blush-600">Sobre</a>
            <a href="#galeria" className="hover:text-blush-600">Galeria</a>
            <a href="#faq" className="hover:text-blush-600">Dúvidas</a>
          </nav>
          <a href="#agendar" className="rounded-full bg-blush-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blush-700">
            Agendar horário
          </a>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 pb-16 pt-12 sm:px-6 lg:grid-cols-2 lg:pt-20">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blush-600">Beleza & bem-estar</p>
            <h1 className="mt-3 font-display text-4xl leading-tight text-cocoa-900 sm:text-5xl lg:text-6xl">
              Beleza que renova sua <span className="italic text-blush-600">autoestima</span>
            </h1>
            <p className="mt-5 max-w-lg text-lg text-cocoa-700">
              Cuidados especializados para realçar sua beleza natural: tratamentos faciais, corporais e
              bem-estar com atendimento personalizado e agendamento online.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#agendar" className="rounded-full bg-blush-600 px-7 py-3.5 font-semibold text-white shadow-soft transition hover:bg-blush-700">
                Agendar consulta
              </a>
              <a href="#servicos" className="rounded-full border border-blush-200 bg-white px-7 py-3.5 font-semibold text-cocoa-800 transition hover:bg-blush-50">
                Conhecer serviços
              </a>
            </div>
            <dl className="mt-10 flex gap-8 text-sm text-cocoa-700">
              <div><dt className="font-display text-2xl text-cocoa-900">Desde 2014</dt><dd>tradição em estética</dd></div>
              <div><dt className="font-display text-2xl text-cocoa-900">8 tratamentos</dt><dd>facial, corporal e laser</dd></div>
              <div><dt className="font-display text-2xl text-cocoa-900">Ter–Sáb</dt><dd>agenda online</dd></div>
            </dl>
          </div>
          <div className="relative">
            <div className="absolute -inset-4 rounded-[2.5rem] bg-blush-100" aria-hidden />
            <Image
              src="/img/equipe.jpg" alt="Equipe da Vida Espaço Estética"
              width={900} height={700} priority
              className="relative h-full max-h-[560px] w-full rounded-[2rem] object-cover shadow-soft"
            />
          </div>
        </div>
      </section>

      {/* Serviços */}
      <section id="servicos" className="bg-white py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blush-600">Nossos serviços</p>
          <h2 className="mt-2 font-display text-3xl text-cocoa-900 sm:text-4xl">Tratamentos especializados</h2>
          <p className="mt-3 max-w-2xl text-cocoa-700">
            Preços transparentes e duração estimada de cada sessão, para você planejar seu momento de cuidado.
          </p>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {SERVICOS.map((s) => (
              <article key={s.id} className="group overflow-hidden rounded-3xl border border-blush-100 bg-cream transition hover:shadow-soft">
                <div className="relative h-44 overflow-hidden">
                  <Image src={s.imagem} alt={s.nome} fill className="object-cover transition duration-500 group-hover:scale-105" sizes="(max-width:640px) 100vw, 25vw" />
                  <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-blush-700">{s.categoria}</span>
                </div>
                <div className="p-5">
                  <h3 className="font-display text-xl text-cocoa-900">{s.nome}</h3>
                  <p className="mt-1.5 min-h-10 text-sm text-cocoa-700">{s.descricao}</p>
                  <div className="mt-4 flex items-end justify-between">
                    <div>
                      <p className="text-xs text-cocoa-700">{s.duracaoMin} min</p>
                      <p className="text-lg font-bold text-blush-700">
                        {s.precoAPartirDe && <span className="text-xs font-medium">a partir de </span>}
                        {formatarPreco(s.preco)}
                      </p>
                    </div>
                    <a href="#agendar" className="rounded-full bg-cocoa-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blush-600">
                      Agendar
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Sobre + benefícios */}
      <section id="sobre" className="py-16">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2">
          <Image src="/img/frenteespaco.jpg" alt="Espaço da clínica" width={900} height={650} className="h-full max-h-[520px] w-full rounded-[2rem] object-cover shadow-soft" />
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blush-600">Sobre nós</p>
            <h2 className="mt-2 font-display text-3xl text-cocoa-900 sm:text-4xl">Excelência em estética e bem-estar</h2>
            <p className="mt-4 text-cocoa-700">
              Na {CLINICA.nome}, acreditamos que a verdadeira beleza vem de dentro. Combinamos técnicas
              avançadas com cuidado personalizado para oferecer resultados que respeitam sua pele, seu
              corpo e seu tempo.
            </p>
            <div className="mt-8 grid gap-5 sm:grid-cols-2">
              {BENEFICIOS.map((b) => (
                <div key={b.titulo} className="rounded-2xl bg-white p-5 shadow-sm">
                  <h3 className="font-semibold text-cocoa-900">{b.titulo}</h3>
                  <p className="mt-1 text-sm text-cocoa-700">{b.texto}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Experiência (sem depoimentos inventados) */}
      <section className="bg-cocoa-900 py-16 text-cream">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blush-300">A experiência</p>
          <h2 className="mt-2 max-w-2xl font-display text-3xl sm:text-4xl">Um ritual de cuidado, do agendamento ao pós-procedimento</h2>
          <ol className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              { n: "01", t: "Agende online", d: "Escolha o tratamento e o melhor horário em menos de um minuto, com confirmação pelo WhatsApp." },
              { n: "02", t: "Avaliação e tratamento", d: "A equipe avalia sua necessidade e conduz o procedimento com protocolo e higiene rigorosos." },
              { n: "03", t: "Orientação e retorno", d: "Você sai com cuidados claros para casa e, se fizer sentido, um plano de manutenção." },
            ].map((p) => (
              <li key={p.n} className="rounded-3xl bg-cocoa-800 p-6">
                <span className="font-display text-3xl text-blush-300">{p.n}</span>
                <h3 className="mt-3 text-lg font-semibold">{p.t}</h3>
                <p className="mt-1 text-sm text-cream/80">{p.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Galeria */}
      <section id="galeria" className="py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blush-600">Galeria</p>
          <h2 className="mt-2 font-display text-3xl text-cocoa-900 sm:text-4xl">Conheça nosso espaço</h2>
          <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-3">
            {GALERIA.map((g) => (
              <div key={g.src} className="relative h-56 overflow-hidden rounded-3xl lg:h-64">
                <Image src={g.src} alt={g.alt} fill className="object-cover transition duration-500 hover:scale-105" sizes="(max-width:1024px) 50vw, 33vw" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Agendamento + infos */}
      <section className="bg-blush-50 py-16">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-[1fr_380px]">
          <Booking />
          <aside className="space-y-6">
            <div className="rounded-3xl bg-white p-6 shadow-sm">
              <h3 className="font-display text-xl text-cocoa-900">Horário de atendimento</h3>
              <ul className="mt-3 space-y-2 text-sm text-cocoa-700">
                {CLINICA.horarios.map((h) => (
                  <li key={h.dias} className="flex justify-between gap-3"><span>{h.dias}</span><strong className="text-cocoa-900">{h.horario}</strong></li>
                ))}
              </ul>
            </div>
            <div className="rounded-3xl bg-white p-6 shadow-sm">
              <h3 className="font-display text-xl text-cocoa-900">Onde estamos</h3>
              <p className="mt-2 text-sm text-cocoa-700">{CLINICA.endereco}</p>
              <a
                className="mt-3 inline-block text-sm font-semibold text-blush-600 hover:underline"
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CLINICA.endereco)}`}
                target="_blank" rel="noreferrer"
              >
                Ver no mapa →
              </a>
            </div>
            <div className="rounded-3xl bg-sage-100 p-6">
              <h3 className="font-display text-xl text-cocoa-900">Dúvidas?</h3>
              <p className="mt-1 text-sm text-cocoa-700">Fale com a equipe e tire suas dúvidas antes de agendar.</p>
              <a
                href={`https://wa.me/${CLINICA.whatsapp}`}
                target="_blank" rel="noreferrer"
                className="mt-4 inline-block rounded-full bg-sage-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
              >
                Chamar no WhatsApp
              </a>
            </div>
          </aside>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <p className="text-center text-sm font-semibold uppercase tracking-[0.2em] text-blush-600">Perguntas frequentes</p>
          <h2 className="mt-2 text-center font-display text-3xl text-cocoa-900 sm:text-4xl">Dúvidas comuns</h2>
          <div className="mt-8 space-y-3">
            {FAQ.map((f) => (
              <details key={f.q} className="group rounded-2xl border border-blush-100 bg-white px-5 py-4">
                <summary className="cursor-pointer list-none font-semibold text-cocoa-900">{f.q}</summary>
                <p className="mt-2 text-sm text-cocoa-700">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-blush-100 bg-white py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-sm text-cocoa-700 sm:px-6 md:flex-row">
          <p className="font-display text-lg text-cocoa-900">Vida <span className="text-blush-600">Espaço Estética</span></p>
          <p>{CLINICA.endereco}</p>
          <a href="/admin" className="hover:text-blush-600">Área da equipe</a>
        </div>
      </footer>

      <a
        href={`https://wa.me/${CLINICA.whatsapp}`}
        target="_blank" rel="noreferrer" aria-label="Falar no WhatsApp"
        className="fixed bottom-5 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-sage-600 text-2xl text-white shadow-soft transition hover:scale-105"
      >
        ✆
      </a>
    </main>
  );
}
