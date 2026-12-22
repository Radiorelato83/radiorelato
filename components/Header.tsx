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
      {showChristmasDecoration && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-1 overflow-hidden bg-gradient-to-r from-red-500 via-amber-300 to-green-500"
        />
      )}

      <div className="flex flex-col items-center justify-center px-4 py-4 md:py-5">
        <Link
          href="/"
          className="group relative flex flex-col items-center"
          aria-label="Rádio Relato - Página inicial"
          onClick={() => setMobileMenuOpen(false)}
        >
          {showChristmasDecoration && (
            <svg
              aria-hidden="true"
              viewBox="0 0 120 82"
              className="pointer-events-none absolute left-1/2 top-[-24px] z-10 h-[54px] w-[78px] -translate-x-1/2 -rotate-[10deg] drop-shadow-md md:top-[-29px] md:h-[62px] md:w-[90px]"
            >
              <defs>
                <linearGradient id="santa-red" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#ff4545" />
                  <stop offset="0.55" stopColor="#d7192d" />
                  <stop offset="1" stopColor="#9f1022" />
                </linearGradient>
                <linearGradient id="santa-fur" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#ffffff" />
                  <stop offset="1" stopColor="#e8e8e8" />
                </linearGradient>
              </defs>
              <path
                d="M10 61C15 42 26 18 49 8C67 0 87 8 100 24C108 34 108 43 112 49C88 48 63 54 43 68Z"
                fill="url(#santa-red)"
                stroke="#991326"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              <path
                d="M35 55C43 37 57 24 76 20C67 29 62 39 61 50"
                fill="none"
                stroke="#ff7777"
                strokeWidth="3"
                strokeLinecap="round"
                opacity=".55"
              />
              <path
                d="M7 57C32 55 70 43 108 43C115 43 118 49 112 54C82 55 43 68 13 69C5 69 2 62 7 57Z"
                fill="url(#santa-fur)"
                stroke="#dedede"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
              <path d="M9 59C34 57 70 47 107 46" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" opacity=".9" />
              <circle cx="12" cy="68" r="10" fill="url(#santa-fur)" stroke="#dedede" strokeWidth="1.2" />
            </svg>
          )}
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

        {showChristmasDecoration && (
          <div className="mt-2 flex items-center justify-center gap-2 text-center text-[11px] font-semibold tracking-wide text-amber-200 md:text-xs">
            <span aria-hidden="true" className="animate-pulse text-white">✦</span>
            <span>A Rádio Relato deseja-lhe Festas Felizes!</span>
            <span aria-hidden="true" className="animate-pulse text-white">✦</span>
          </div>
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
