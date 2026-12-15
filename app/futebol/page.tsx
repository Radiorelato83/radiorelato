import type { Metadata } from "next";
import FootballCenter from "@/components/football/FootballCenter";
import { getFootballCenterData } from "@/lib/football/api-football";

export const metadata: Metadata = {
  title: "Central de Futebol | Rádio Relato",
  description: "Acompanhe jogos em directo, resultados e próximos encontros de futebol.",
};

export default async function FootballPage() {
  const data = await getFootballCenterData();
  return <FootballCenter data={data} />;
}
