import type { Metadata } from "next";
import FootballCenter from "@/components/football/FootballCenter";
import { getFootballCenterData } from "@/lib/football/api-football";

export const metadata: Metadata = {
  title: "Central do Futebol | Rádio Relato",
  description: "Acompanhe jogos, resultados, classificações e os principais campeonatos de futebol.",
  openGraph: {
    title: "Central do Futebol | Rádio Relato",
    description: "Acompanhe jogos, resultados, classificações e os principais campeonatos de futebol.",
    url: "/futebol",
    siteName: "Rádio Relato",
    images: [
      {
        url: "/central-do-futebol.png",
        width: 1648,
        height: 928,
        alt: "Central do Futebol — Rádio Relato",
      },
    ],
    locale: "pt_AO",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Central do Futebol | Rádio Relato",
    description: "Acompanhe jogos, resultados, classificações e os principais campeonatos de futebol.",
    images: ["/central-do-futebol.png"],
  },
};

export default async function FootballPage() {
  const data = await getFootballCenterData();
  return <FootballCenter data={data} />;
}
