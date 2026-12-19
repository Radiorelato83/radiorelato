import Link from "next/link";

export default function AdvertiseCallout() {
  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-5 md:px-6" aria-label="Publicidade e parcerias">
      <Link
        href="/anuncie-conosco"
        className="group relative block overflow-hidden rounded-2xl border border-blue-900/10 bg-gradient-to-r from-blue-950 via-blue-900 to-slate-900 px-5 py-6 text-white shadow-lg transition duration-300 hover:-translate-y-0.5 hover:shadow-xl sm:px-8"
      >
        <span aria-hidden="true" className="absolute -right-10 -top-16 h-48 w-48 rounded-full border-[22px] border-white/10 transition-transform duration-700 group-hover:scale-110" />
        <span className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <span className="max-w-2xl">
            <span className="block text-xs font-black uppercase tracking-[0.2em] text-amber-300">Publicidade e parcerias</span>
            <span className="mt-2 block text-xl font-black leading-tight sm:text-2xl">Quer dar mais visibilidade à sua marca?</span>
            <span className="mt-2 block text-sm leading-6 text-blue-100">Conheça os nossos pacotes e encontre uma solução para o seu negócio.</span>
          </span>
          <span className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-full bg-red-600 px-6 py-3 text-sm font-black text-white transition group-hover:bg-red-500">
            Quero anunciar <span aria-hidden="true" className="ml-2">→</span>
          </span>
        </span>
      </Link>
    </section>
  );
}
