import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Anuncie Connosco | Rádio Relato",
  description: "Conheça os pacotes de publicidade, patrocínio e parcerias comerciais da Rádio Relato.",
};

const packages = [
  {
    name: "Pequenos Negócios",
    price: "15.000 Kz",
    note: "Por mês",
    description: "Uma porta de entrada para divulgar produtos e serviços.",
    items: ["1 spot de 30 segundos por semana", "Identificação como anunciante", "1 publicação comercial nas redes sociais durante o mês"],
  },
  {
    name: "Marcas em Crescimento",
    price: "35.000 Kz",
    note: "Por mês",
    description: "Mais frequência e presença em diferentes plataformas.",
    items: ["Banner digital numa posição disponível", "2 spots de 30 segundos por semana", "2 menções em programas ou transmissões seleccionadas", "Divulgação nas redes sociais"],
  },
  {
    name: "Parceiro de Visibilidade",
    price: "75.000 Kz",
    note: "Por mês",
    description: "Uma presença reforçada na rádio e no portal.",
    items: ["Banner no portal", "3 spots de 30 segundos por semana", "4 menções em emissões seleccionadas", "Logótipo em cartazes de transmissões seleccionadas", "Associação a um programa, mediante disponibilidade"],
    featured: true,
  },
  {
    name: "Parceiro Estratégico",
    price: "150.000 Kz",
    note: "Por mês",
    description: "Uma solução abrangente para marcas que procuram maior exposição.",
    items: ["Destaque em espaços digitais disponíveis", "5 spots de 30 segundos por semana", "Menções durante transmissões", "Associação a momentos especiais, mediante acordo", "Destaque nos materiais gráficos", "Possibilidade de exclusividade por categoria"],
  },
];

const opportunities = [
  { title: "Publicidade no portal", text: "Banners na página inicial, notícias, Girabola e Modalidades." },
  { title: "Publicidade radiofónica", text: "Spots de 15, 30, 45 ou 60 segundos e menções comerciais." },
  { title: "Patrocínio de programas", text: "Associação da sua marca aos programas da Rádio Relato." },
  { title: "Momentos da transmissão", text: "Patrocínio do golo, intervalo, resultado final ou melhor jogador em campo." },
];

const whatsapp = "https://wa.me/244924390528?text=Ol%C3%A1%2C%20gostaria%20de%20receber%20uma%20proposta%20comercial%20da%20R%C3%A1dio%20Relato.";

export default function AnuncieConoscoPage() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <section className="relative isolate overflow-hidden bg-blue-950 text-white">
        <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(220,38,38,0.30),transparent_48%),linear-gradient(135deg,#102b50_0%,#07172f_65%,#030b18_100%)]" />
        <div aria-hidden="true" className="absolute -right-20 top-12 h-72 w-72 rounded-full border-[36px] border-white/5" />
        <div className="relative mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
          <div>
            <p className="text-sm font-black uppercase tracking-[0.24em] text-red-400">Publicidade e parcerias</p>
            <h1 className="mt-4 max-w-3xl text-4xl font-black leading-tight sm:text-5xl lg:text-6xl">
              A sua marca também pode <span className="text-amber-300">entrar em campo.</span>
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-blue-100">
              Divulgue os seus produtos e serviços através da rádio, das transmissões desportivas e das plataformas digitais da Rádio Relato.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a href="#pacotes" className="inline-flex min-h-12 items-center justify-center rounded-full bg-red-600 px-7 py-3 font-black text-white shadow-lg shadow-red-950/30 transition hover:-translate-y-0.5 hover:bg-red-500">
                Conhecer os pacotes <span aria-hidden="true" className="ml-2">↓</span>
              </a>
              <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center justify-center rounded-full border border-white/35 bg-white/10 px-7 py-3 font-bold text-white transition hover:bg-white hover:text-blue-950">
                Solicitar proposta personalizada
              </a>
            </div>
            <p className="mt-5 text-xs text-blue-200">Soluções para pequenos negócios, marcas em crescimento e parceiros estratégicos.</p>
          </div>
          <div className="rounded-3xl border border-white/15 bg-white/[0.08] p-6 shadow-2xl shadow-black/20 backdrop-blur-sm sm:p-8">
            <p className="text-xs font-black uppercase tracking-[0.2em] text-amber-300">Rádio • Digital • Desporto</p>
            <h2 className="mt-4 text-2xl font-black sm:text-3xl">A sua marca merece ser ouvida e vista.</h2>
            <div className="mt-7 grid grid-cols-2 gap-3">
              {["Spots na emissão", "Banners no portal", "Menções em directo", "Patrocínio de programas"].map((item) => (
                <div key={item} className="rounded-xl border border-white/10 bg-black/15 p-4 text-sm font-semibold text-blue-50">
                  <span className="mb-2 block h-1 w-8 rounded-full bg-red-500" />
                  {item}
                </div>
              ))}
            </div>
            <p className="mt-6 text-sm leading-6 text-blue-100/80">A publicidade não é exclusiva das grandes marcas. Temos soluções de entrada e propostas ajustadas aos objectivos de cada negócio.</p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-16">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-black uppercase tracking-[0.2em] text-red-600">Oportunidades comerciais</p>
          <h2 className="mt-3 text-3xl font-black text-blue-950 sm:text-4xl">Escolha como quer divulgar a sua marca</h2>
          <p className="mt-4 leading-7 text-slate-600">Combine diferentes formatos de publicidade e construa uma presença adequada ao seu orçamento e aos seus objectivos.</p>
        </div>
        <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {opportunities.map((item) => (
            <article key={item.title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-5 h-1.5 w-12 rounded-full bg-red-600" />
              <h3 className="text-lg font-black text-blue-950">{item.title}</h3>
              <p className="mt-3 text-sm leading-6 text-slate-600">{item.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="pacotes" className="scroll-mt-6 bg-white py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-sm font-black uppercase tracking-[0.2em] text-red-600">Pacotes comerciais</p>
            <h2 className="mt-3 text-3xl font-black text-blue-950 sm:text-4xl">Soluções para todos os bolsos</h2>
            <p className="mt-4 leading-7 text-slate-600">Comece com uma presença essencial ou escolha uma parceria com maior exposição. Também podemos preparar uma solução à medida.</p>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {packages.map((item) => (
              <article key={item.name} className={`relative flex flex-col rounded-2xl border p-6 shadow-sm ${item.featured ? "border-red-500 ring-2 ring-red-100" : "border-slate-200"}`}>
                {item.featured && <span className="absolute -top-3 left-5 rounded-full bg-red-600 px-3 py-1 text-[10px] font-black uppercase tracking-wider text-white">Mais abrangente</span>}
                <h3 className="text-xl font-black text-blue-950">{item.name}</h3>
                <p className="mt-2 min-h-12 text-sm leading-6 text-slate-600">{item.description}</p>
                <p className="mt-5 text-3xl font-black tracking-tight text-blue-950">{item.price}</p>
                <p className="text-xs font-semibold text-slate-500">{item.note}</p>
                <ul className="mt-6 flex-1 space-y-3 text-sm leading-6 text-slate-700">
                  {item.items.map((benefit) => <li key={benefit} className="flex gap-2"><span className="font-black text-red-600">✓</span><span>{benefit}</span></li>)}
                </ul>
                <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="mt-7 inline-flex min-h-11 items-center justify-center rounded-full bg-blue-950 px-5 py-3 text-sm font-bold text-white transition hover:bg-red-600">
                  Tenho interesse
                </a>
              </article>
            ))}
          </div>
          <p className="mx-auto mt-7 max-w-4xl text-center text-xs leading-5 text-slate-500">
            Tarifário indicativo de lançamento. A proposta final depende da disponibilidade dos espaços, duração do contrato e composição dos serviços. Produção de spots, deslocações e activações especiais podem ser orçamentadas separadamente. As menções em directo respeitam a independência editorial da Rádio Relato.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
          <div>
            <p className="text-sm font-black uppercase tracking-[0.2em] text-red-600">Momentos patrocinados</p>
            <h2 className="mt-3 text-3xl font-black text-blue-950">A sua marca junto da emoção do jogo</h2>
            <p className="mt-4 leading-7 text-slate-600">As transmissões permitem associar a marca a momentos especiais, com identificação comercial clara e sem interferir no relato ou na análise desportiva.</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              ["Golo patrocinado", "“Este momento do golo tem o apoio de [Marca].”"],
              ["Intervalo patrocinado", "“O intervalo desta partida tem o apoio de [Marca].”"],
              ["Resultado final", "“O resultado final chega até si com o apoio de [Marca].”"],
              ["Melhor jogador", "“A distinção de melhor jogador tem o patrocínio de [Marca].”"],
            ].map(([title, text]) => (
              <article key={title} className="rounded-xl border border-slate-200 bg-white p-5">
                <h3 className="font-black text-blue-950">{title}</h3>
                <p className="mt-2 text-sm italic leading-6 text-slate-600">{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-blue-950 px-5 py-14 text-white sm:px-8 sm:py-16">
        <div className="mx-auto max-w-5xl text-center">
          <p className="text-sm font-black uppercase tracking-[0.2em] text-amber-300">Vamos conversar?</p>
          <h2 className="mt-3 text-3xl font-black sm:text-4xl">Conte-nos o que pretende divulgar.</h2>
          <p className="mx-auto mt-4 max-w-2xl leading-7 text-blue-100">Se não encontrou o pacote ideal, a equipa comercial pode preparar uma proposta ajustada ao seu negócio, campanha ou instituição.</p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center justify-center rounded-full bg-red-600 px-7 py-3 font-black text-white transition hover:bg-red-500">Falar com a equipa comercial</a>
            <a href="mailto:radiorelato01@gmail.com?subject=Publicidade%20e%20parcerias%20-%20R%C3%A1dio%20Relato" className="inline-flex min-h-12 items-center justify-center rounded-full border border-white/30 px-7 py-3 font-bold text-white transition hover:bg-white hover:text-blue-950">Enviar e-mail</a>
          </div>
          <p className="mt-6 text-xs text-blue-200">Rádio Relato — Desporto com paixão e alma!</p>
          <Link href="/" className="mt-6 inline-block text-sm font-semibold text-blue-200 underline decoration-white/30 underline-offset-4 hover:text-white">Voltar à página inicial</Link>
        </div>
      </section>
    </main>
  );
}
