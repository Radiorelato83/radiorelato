
import { createClient } from "@/lib/supabase/server";

type SectionConfig = {
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  description?: string;
  fontFamily?: string;
  titleSize?: number;
  subtitleSize?: number;
  bodySize?: number;
  titleColor?: string;
  textColor?: string;
  accentColor?: string;
  backgroundColor?: string;
  alignment?: "left" | "center" | "right";
  gradient?: boolean;
  overlayOpacity?: number;
};

const defaultConfig: SectionConfig = {
  eyebrow: "Rádio Relato",
  title: "Trumunu Online",
  subtitle: "Especial Jornada",
  description:
    "Acompanhe os grandes jogos na emissão da Rádio Relato.",
  fontFamily: "Arial",
  titleSize: 32,
  subtitleSize: 14,
  bodySize: 16,
  titleColor: "#172554",
  textColor: "#475569",
  accentColor: "#dc2626",
  backgroundColor: "#ffffff",
  alignment: "left",
  gradient: true,
  overlayOpacity: 35,
};

export default async function TrumunuPublicSection() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("transmission_section_settings")
    .select("config")
    .eq("id", true)
    .maybeSingle();

  if (error) {
    console.error("Erro ao carregar a secção Trumunu Online:", error.message);
  }

  const config: SectionConfig = {
    ...defaultConfig,
    ...(data?.config ?? {}),
  };

  const opacity = Math.min(
    100,
    Math.max(0, config.overlayOpacity ?? 35)
  ) / 100;

  const backgroundImage = config.gradient
    ? `linear-gradient(135deg, ${config.accentColor}${Math.round(opacity * 255)
        .toString(16)
        .padStart(2, "0")}, transparent)`
    : undefined;

  return (
    <section
      className="w-full py-10 md:py-14"
      style={{
        backgroundColor: config.backgroundColor,
        backgroundImage,
        fontFamily: config.fontFamily,
        textAlign: config.alignment,
      }}
    >
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        {config.eyebrow && (
          <p
            className="font-black uppercase tracking-[0.18em]"
            style={{ color: config.accentColor }}
          >
            {config.eyebrow}
          </p>
        )}

        {config.title && (
          <h2
            className="mt-2 font-black tracking-tight"
            style={{
              color: config.titleColor,
              fontSize: config.titleSize,
            }}
          >
            {config.title}
          </h2>
        )}

        {config.subtitle && (
          <p
            className="mt-2 font-bold uppercase tracking-wide"
            style={{
              color: config.accentColor,
              fontSize: config.subtitleSize,
            }}
          >
            {config.subtitle}
          </p>
        )}

        {config.description && (
          <p
            className="mx-auto mt-4 max-w-3xl leading-7"
            style={{
              color: config.textColor,
              fontSize: config.bodySize,
            }}
          >
            {config.description}
          </p>
        )}
      </div>
    </section>
  );
}
