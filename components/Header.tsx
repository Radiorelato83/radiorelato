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
              viewBox="0 0 64 44"
              className="pointer-events-none absolute left-1/2 top-[-13px] z-10 h-[34px] w-[48px] -translate-x-1/2 -rotate-[12deg] drop-shadow-md md:top-[-16px] md:h-[39px] md:w-[55px]"
            >
              <path
                d="M7 32C15 25 21 12 31 6C39 1 48 5 52 13C56 20 53 26 56 31L7 32Z"
                fill="#D92332"
                stroke="#A81422"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
              <path
                d="M5 31C18 27 39 26 58 30C61 31 61 36 57 37C40 34 21 35 7 37C2 37 1 33 5 31Z"
                fill="#FFFFFF"
                stroke="#E5E7EB"
                strokeWidth="1"
              />
              <circle cx="51" cy="8" r="5.5" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="1" />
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
