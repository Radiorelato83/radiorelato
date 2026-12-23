"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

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

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [shareMessage, setShareMessage] = useState("");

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
      <div className="flex flex-col items-center justify-center bg-blue-950">
        <div className="relative flex h-[170px] w-full items-center justify-center overflow-hidden bg-blue-950 md:h-[230px]">
          <Image
            src="/noticias/image_6b77b949.jpg"
            alt="Rádio Relato — Festas Felizes e um Próspero Ano Novo"
            width={1024}
            height={1024}
            priority
            className="h-full w-auto max-w-full object-contain"
            sizes="100vw"
          />
          <div className="pointer-events-none absolute left-1/2 top-[43%] flex h-[18%] w-[94%] max-w-[460px] -translate-x-1/2 items-center justify-center border-y border-amber-300/80 bg-[#06265f]/95 px-1 text-center text-[clamp(7px,2.3vw,16px)] font-extrabold tracking-wide text-amber-200 shadow-md whitespace-nowrap">
            Festas Felizes e um Próspero Ano Novo!
          </div>
        </div>

        <div className="flex flex-col items-center gap-1 px-3 pb-3">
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
