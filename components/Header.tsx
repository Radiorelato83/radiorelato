"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

const menuItems = [
  { label: "Início", href: "/" },
  { label: "Notícias", href: "/noticias" },
  { label: "Programas", href: "/programas", id: "menu-programas" },
  { label: "Central de Futebol", href: "/futebol" },
  { label: "Liga Unitel Girabola", href: "/girabola" },
  { label: "Modalidades", href: "/modalidades" },
  { label: "Internacional", href: "/internacional" },
  { label: "Podcasts", href: "/podcasts" },
  { label: "Quem Somos", href: "/quem-somos", id: "menu-quem-somos" },
  { label: "Contactos", href: "/contactos", id: "menu-contactos" },
  { label: "Anuncie Connosco", href: "/anuncie-conosco" },
];

function isFestivePeriod() {
  const now = new Date();
  const month = now.getMonth();
  const day = now.getDate();

  return (month === 11 && day >= 22) || (month === 0 && day <= 6);
}

function ChristmasHeaderBanner() {
  return (
    <Link
      href="/"
      aria-label="Rádio Relato — Festas Felizes e um Próspero Ano Novo"
      className="group relative block w-full max-w-[1180px] overflow-hidden rounded-md border border-amber-200/25 bg-[#071b63] shadow-[0_4px_24px_rgba(0,0,0,0.28)]"
    >
      <div className="relative flex min-h-[104px] items-center justify-between gap-2 px-3 py-2 sm:min-h-[116px] sm:px-6 md:min-h-[132px] md:px-10">
        <div className="relative z-10 flex shrink-0 flex-col items-center justify-center sm:w-[150px]">
          <span className="font-black italic leading-none tracking-[-0.12em] text-white drop-shadow-[0_2px_3px_rgba(0,0,0,0.6)] text-[34px] sm:text-[44px] md:text-[52px]">
            RR
          </span>
          <span className="mt-1 text-[8px] font-bold tracking-[0.16em] text-amber-100 sm:text-[10px] md:text-xs">
            RÁDIO RELATO
          </span>
        </div>

        <div className="relative z-10 min-w-0 flex-1 text-center">
          <div className="mb-1 flex items-center justify-center gap-2 text-[8px] font-semibold uppercase tracking-[0.28em] text-blue-100/90 sm:text-[10px] md:text-xs">
            <span className="hidden sm:inline">✦</span>
            <span>Desporto com paixão e alma!</span>
            <span className="hidden sm:inline">✦</span>
          </div>
          <h1 className="whitespace-nowrap font-black uppercase leading-none tracking-[0.025em] text-[#fffaf0] drop-shadow-[0_3px_2px_rgba(0,0,0,0.65)] text-[clamp(19px,4.2vw,48px)]">
            Festas Felizes
          </h1>
          <p className="mt-1 whitespace-nowrap font-bold leading-tight text-[#f4c76a] drop-shadow-[0_2px_2px_rgba(0,0,0,0.65)] text-[clamp(10px,2.15vw,25px)]">
            e um Próspero Ano Novo!
          </p>
        </div>

        <div aria-hidden="true" className="relative z-10 flex w-[48px] shrink-0 items-center justify-center gap-1 sm:w-[112px] sm:gap-2">
          <span className="relative mt-2 inline-flex h-5 w-5 items-center justify-center rounded-full border border-amber-100/80 bg-gradient-to-br from-yellow-100 via-amber-400 to-amber-700 shadow-[0_0_13px_rgba(255,194,65,0.9)] animate-pulse sm:h-7 sm:w-7">
            <span className="absolute -top-2 h-2 w-2 rounded-t-sm bg-amber-200" />
          </span>
          <span className="relative -mt-3 hidden h-6 w-6 items-center justify-center rounded-full border border-blue-100/80 bg-gradient-to-br from-sky-100 via-blue-500 to-blue-900 shadow-[0_0_15px_rgba(65,166,255,0.95)] animate-pulse [animation-delay:500ms] sm:inline-flex sm:h-8 sm:w-8">
            <span className="absolute -top-2 h-2 w-2 rounded-t-sm bg-blue-100" />
          </span>
          <span className="relative mt-3 inline-flex h-5 w-5 items-center justify-center rounded-full border border-amber-100/80 bg-gradient-to-br from-yellow-100 via-amber-400 to-amber-700 shadow-[0_0_13px_rgba(255,194,65,0.9)] animate-pulse [animation-delay:900ms] sm:h-7 sm:w-7">
            <span className="absolute -top-2 h-2 w-2 rounded-t-sm bg-amber-200" />
          </span>
        </div>

        <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-80">
          <div className="absolute -left-8 top-1/2 h-20 w-1/3 -translate-y-1/2 rounded-full border-t border-amber-300/80 [transform:rotate(-7deg)]" />
          <div className="absolute -right-8 top-1/2 h-20 w-1/3 -translate-y-1/2 rounded-full border-t border-amber-300/80 [transform:rotate(7deg)]" />
          <span className="absolute left-[22%] top-3 text-xs text-blue-100/80 sm:text-base">✧</span>
          <span className="absolute bottom-3 left-[28%] text-xs text-amber-200 sm:text-base">✦</span>
          <span className="absolute right-[23%] top-3 text-xs text-amber-100 sm:text-base">✧</span>
          <span className="absolute bottom-3 right-[28%] text-xs text-blue-100/80 sm:text-base">✦</span>
          <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-amber-300/80 to-transparent" />
        </div>
      </div>
    </Link>
  );
}

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [shareMessage, setShareMessage] = useState("");
  const [showChristmasDecoration, setShowChristmasDecoration] = useState(false);

  useEffect(() => {
    setShowChristmasDecoration(isFestivePeriod());
  }, []);

  async function handleSharePage() {
    const pageUrl = window.location.href;
    const pageTitle = document.title || "Rádio Relato";

    if (navigator.share) {
      try {
        await navigator.share({
          title: pageTitle,
          text: "Acompanhe esta página na Rádio Relato.",
          url: pageUrl,
        });
        return;
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") return;
      }
    }

    try {
      await navigator.clipboard.writeText(pageUrl);
      setShareMessage("Link copiado!");
    } catch {
      setShareMessage("Não foi possível copiar o link.");
    }
  }

  return (
    <header className="relative z-[60] w-full overflow-hidden bg-blue-950 text-white shadow-md">
      <div className="flex flex-col items-center justify-center px-3 py-3 md:px-4 md:py-4">
        {showChristmasDecoration ? (
          <ChristmasHeaderBanner />
        ) : (
          <Link
            href="/"
            className="group relative flex flex-col items-center"
            aria-label="Rádio Relato - Página inicial"
            onClick={() => setMobileMenuOpen(false)}
          >
            <Image
              src="/logo-radio-relato.png"
              alt="Rádio Relato"
              width={250}
              height={200}
              priority
              className="h-auto w-[190px] transition-transform duration-300 group-hover:scale-[1.02] md:w-[220px]"
            />
            <span className="mt-1 text-center text-[13px] font-semibold italic tracking-[0.18em] text-blue-200 md:text-xs">
              Paixão pelo desporto!
            </span>
          </Link>
        )}

        <div className="mt-3 flex flex-col items-center gap-1">
          <button
            type="button"
            onClick={handleSharePage}
            className="inline-flex min-h-9 items-center gap-2 rounded-full border border-white/30 bg-white/10 px-4 py-2 text-xs font-bold text-white transition hover:bg-white hover:text-blue-950"
            aria-label="Partilhar o link desta página"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              className="h-4 w-4"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="18" cy="5" r="3" />
              <circle cx="6" cy="12" r="3" />
              <circle cx="18" cy="19" r="3" />
              <path d="m8.6 10.7 6.8-4.4M8.6 13.3l6.8 4.4" />
            </svg>
            Partilhar esta página
          </button>
          {shareMessage && (
            <span role="status" aria-live="polite" className="text-[11px] text-blue-200">
              {shareMessage}
            </span>
          )}
        </div>
      </div>

      <div className="border-t border-white/10 bg-blue-950/95">
        <nav className="mx-auto max-w-[1600px] px-4 lg:px-8" aria-label="Navegação principal">
          <div className="hidden items-center justify-center gap-5 whitespace-nowrap py-3 text-sm font-bold md:flex md:gap-6 md:text-base lg:gap-7">
            {menuItems.map((item) => (
              <Link key={item.href} href={item.href} id={item.id} className="shrink-0 transition-colors duration-200 hover:text-blue-300">
                {item.label}
              </Link>
            ))}
          </div>

          <div className="md:hidden">
            <button
              type="button"
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation"
              onClick={() => setMobileMenuOpen((open) => !open)}
              className="flex min-h-12 w-full items-center justify-between py-3 text-sm font-bold"
            >
              <span>{mobileMenuOpen ? "Fechar menu" : "Menu de navegação"}</span>
              <span className="flex h-8 w-8 items-center justify-center rounded border border-white/30 text-xl">
                {mobileMenuOpen ? "×" : "☰"}
              </span>
            </button>

            {mobileMenuOpen && (
              <div id="mobile-navigation" className="border-t border-white/15 pb-2">
                {menuItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    id={item.id}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex min-h-11 w-full items-center border-b border-white/10 px-3 py-3 text-sm font-semibold transition-colors hover:bg-white/10 hover:text-blue-200"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}
