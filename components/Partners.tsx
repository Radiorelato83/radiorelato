
type Partner = {
  id: string;
  name: string;
  description: string | null;
  logo_url: string;
  website_url: string | null;
};

import { createClient } from "@/lib/supabase/server";

export default async function Partners() {
  const supabase = await createClient();

  const { data: partners, error } = await supabase
    .from("partners")
    .select("id, name, description, logo_url, website_url")
    .eq("is_active", true)
    .order("display_order", { ascending: true });

  if (error) {
    console.error("Erro ao carregar parceiros:", error.message);
  }

  const activePartners = (partners ?? []) as Partner[];

  if (activePartners.length === 0) return null;

  return (
    <section className="bg-white py-12 md:py-16">
      <div className="mx-auto w-full max-w-[1600px] px-4 md:px-6 lg:px-8">
        <div className="mb-8 text-center">
          <p className="text-sm font-black uppercase tracking-[0.18em] text-red-600">
            Rede Rádio Relato
          </p>

          <h2 className="mt-2 text-3xl font-black tracking-tight text-blue-950 md:text-4xl">
            Parceiros
          </h2>

          <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-gray-500 md:text-base">
            Marcas e entidades que fazem parte da nossa rede e contribuem
            para o crescimento da Rádio Relato.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {activePartners.map((partner, index) => {
            const content = (
              <>
                <div className="relative flex h-[155px] items-center justify-center overflow-hidden px-3">
                  <div
                    className={`absolute left-0 top-0 h-1 w-full ${
                      index % 2 === 0 ? "bg-blue-900" : "bg-red-600"
                    }`}
                  />

                  <img
                    src={partner.logo_url}
                    alt={partner.name}
                    loading="lazy"
                    className="max-h-[130px] max-w-full object-contain"
                  />
                </div>

                <div className="border-t border-gray-200 bg-white px-4 py-3 text-center">
                  <h3 className="text-sm font-black text-blue-950">
                    {partner.name}
                  </h3>

                  {partner.description && (
                    <p className="mt-1 text-xs leading-5 text-gray-500">
                      {partner.description}
                    </p>
                  )}
                </div>
              </>
            );

            return partner.website_url ? (
              <a
                key={partner.id}
                href={partner.website_url}
                target="_blank"
                rel="noopener noreferrer"
                className="group overflow-hidden rounded-2xl border border-gray-200 bg-slate-100 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-blue-300 hover:shadow-lg"
              >
                {content}
              </a>
            ) : (
              <div
                key={partner.id}
                className="group overflow-hidden rounded-2xl border border-gray-200 bg-slate-100 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-blue-300 hover:shadow-lg"
              >
                {content}
              </div>
            );
          })}
        </div>

        <div className="mt-8 text-center">
          <p className="text-xs font-medium text-gray-400">
            A Rádio Relato valoriza parcerias que aproximam o desporto,
            a comunicação e o mundo empresarial.
          </p>
        </div>
      </div>
    </section>
  );
}
