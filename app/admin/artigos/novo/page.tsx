


"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";
import ImageLibraryPicker from "../ImageLibraryPicker";
import ArticleAudioUploader from "../ArticleAudioUploader";

type Category = {
  id: string;
  name: string;
};

export default function NovaNoticiaPage() {
  const router = useRouter();

  const [categorias, setCategorias] = useState<Category[]>([]);
  const [titulo, setTitulo] = useState("");
  const [slug, setSlug] = useState("");
  const [resumo, setResumo] = useState("");
  const [conteudo, setConteudo] = useState("");
  const [tipoAutor, setTipoAutor] = useState("redacao");
  const [nomeAutor, setNomeAutor] = useState("");
  const [imagem, setImagem] = useState("");
  const [audio, setAudio] = useState("");
  const [categoriaId, setCategoriaId] = useState("");
  const [destacar, setDestacar] = useState(false);
  const [heroOrder, setHeroOrder] = useState("");
  const [erro, setErro] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [loading, setLoading] = useState(false);
  const [verificando, setVerificando] = useState(true);

  useEffect(() => {
    let activo = true;

    async function inicializar() {
      const supabase = createClient();

      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (!activo) return;

      if (authError || !user) {
        router.replace("/admin/login");
        return;
      }

      const { data: perfil, error: perfilError } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .maybeSingle();

      if (!activo) return;

      if (perfilError || perfil?.role !== "admin") {
        router.replace("/admin/login?error=sem-permissao");
        return;
      }

      const { data, error: categoriasError } = await supabase
        .from("categories")
        .select("id, name")
        .order("sort_order", { ascending: true });

      if (!activo) return;

      if (categoriasError) {
        setErro(
          `Não foi possível carregar as categorias: ${categoriasError.message}`
        );
      } else {
        setCategorias(data ?? []);
      }

      setVerificando(false);
    }

    void inicializar();

    return () => {
      activo = false;
    };
  }, [router]);

  function gerarSlug(valor: string) {
    return valor
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  async function guardarRascunho(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErro("");
    setMensagem("");

    if (!titulo.trim() || !conteudo.trim()) {
      setErro("O título e o conteúdo são obrigatórios.");
      return;
    }

    const slugFinal = gerarSlug(slug || titulo);

    if (!slugFinal) {
      setErro("Introduza um título válido para gerar o endereço da notícia.");
      return;
    }

    if (destacar && !["1", "2", "3"].includes(heroOrder)) {
      setErro("Seleccione a posição do destaque: 1.º, 2.º ou 3.º.");
      return;
    }

    setLoading(true);

    try {
      const supabase = createClient();

      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        router.replace("/admin/login");
        return;
      }

      const { data: perfil, error: perfilError } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .maybeSingle();

      if (perfilError || perfil?.role !== "admin") {
        setErro("A sua conta não tem autorização para criar notícias.");
        return;
      }

      const { data: existente, error: consultaError } = await supabase
        .from("articles")
        .select("id")
        .eq("slug", slugFinal)
        .maybeSingle();

      if (consultaError) {
        setErro(
          `Não foi possível validar o endereço: ${consultaError.message}`
        );
        return;
      }

      if (existente) {
        setErro("Este endereço já está a ser utilizado. Altere o slug.");
        return;
      }

      if (destacar) {
        const {
          count,
          error: destaquesError,
        } = await supabase
          .from("articles")
          .select("id", { count: "exact", head: true })
          .eq("is_featured", true);

        if (destaquesError) {
          setErro(
            `Não foi possível verificar os destaques: ${destaquesError.message}`
          );
          return;
        }

        if ((count ?? 0) >= 3) {
          setErro(
            "Já existem três artigos destacados. Retire primeiro o destaque de outro artigo."
          );
          return;
        }

        const { data: ocupante, error: ordemError } = await supabase
          .from("articles")
          .select("id, title")
          .eq("is_featured", true)
          .eq("hero_order", Number(heroOrder))
          .limit(1)
          .maybeSingle();

        if (ordemError) {
          setErro(
            `Não foi possível verificar a posição: ${ordemError.message}`
          );
          return;
        }

        if (ocupante) {
          setErro(
            `A posição ${heroOrder} já está ocupada pelo artigo "${ocupante.title}". Escolha outra posição.`
          );
          return;
        }
      }

      const { error: insertError } = await supabase
        .from("articles")
        .insert({
          title: titulo.trim(),
          slug: slugFinal,
          excerpt: resumo.trim() || null,
          content: conteudo.trim(),
          author_name:
            tipoAutor === "redacao"
              ? "Redacção Rádio Relato"
              : nomeAutor.trim() || null,
          image_url: imagem.trim() || null,
          audio_url: audio.trim() || null,
          category_id: categoriaId || null,
          author_id: user.id,
          status: "draft",
          is_featured: destacar,
          hero_order: destacar ? Number(heroOrder) : null,
        });

      if (insertError) {
        setErro(
          `Não foi possível guardar a notícia: ${insertError.message}`
        );
        return;
      }

      setMensagem("Rascunho guardado com sucesso.");
      router.push("/admin/artigos");
      router.refresh();
    } catch {
      setErro("Ocorreu um erro inesperado ao guardar a notícia.");
    } finally {
      setLoading(false);
    }
  }

  if (verificando) {
    return (
      <main className="min-h-screen bg-slate-100 p-8">
        <p className="text-slate-700">
          A verificar o acesso administrativo...
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-8">
      <div className="mx-auto max-w-4xl">
        <Link
          href="/admin/artigos"
          className="text-sm font-medium text-blue-800 underline"
        >
          Voltar aos artigos
        </Link>

        <div className="mb-8 mt-5">
          <h1 className="text-3xl font-bold text-slate-900">
            Nova notícia
          </h1>
          <p className="mt-2 text-slate-600">
            Preencha os dados para criar um novo artigo.
          </p>
        </div>

        <form
          onSubmit={guardarRascunho}
          className="space-y-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <div>
            <label htmlFor="titulo" className="mb-2 block font-medium">
              Título *
            </label>
            <input
              id="titulo"
              type="text"
              required
              value={titulo}
              onChange={(event) => setTitulo(event.target.value)}
              placeholder="Título da notícia"
              className="w-full rounded-lg border border-slate-300 px-3 py-3"
            />
          </div>

          <div>
            <label htmlFor="slug" className="mb-2 block font-medium">
              Endereço da notícia (slug)
            </label>
            <input
              id="slug"
              value={slug}
              onChange={(event) => setSlug(event.target.value)}
              placeholder="Gerado automaticamente a partir do título"
              className="w-full rounded-lg border border-slate-300 px-3 py-3"
            />
          </div>

          <div>
            <label htmlFor="resumo" className="mb-2 block font-medium">
              Resumo
            </label>
            <textarea
              id="resumo"
              rows={3}
              maxLength={500}
              value={resumo}
              onChange={(event) => setResumo(event.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-3"
            />
          </div>

          <div>
            <label htmlFor="tipoAutor" className="mb-2 block font-medium">
              Autoria
            </label>
            <select
              id="tipoAutor"
              value={tipoAutor}
              onChange={(event) => setTipoAutor(event.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-3"
            >
              <option value="redacao">Redacção Rádio Relato</option>
              <option value="autor">Nome do jornalista / colaborador</option>
            </select>
            {tipoAutor === "autor" && (
              <input
                type="text"
                maxLength={120}
                value={nomeAutor}
                onChange={(event) => setNomeAutor(event.target.value)}
                placeholder="Nome do autor"
                className="mt-3 w-full rounded-lg border border-slate-300 px-3 py-3"
              />
            )}
          </div>

          <div>
            <label htmlFor="conteudo" className="mb-2 block font-medium">
              Conteúdo *
            </label>
            <textarea
              id="conteudo"
              required
              rows={12}
              value={conteudo}
              onChange={(event) => setConteudo(event.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-3"
            />
          </div>

          <div className="space-y-3">
            <label className="block font-medium">
              Imagem do artigo
            </label>

            <ImageLibraryPicker
              value={imagem}
              onChange={setImagem}
            />

            <div>
              <label
                htmlFor="imagem"
                className="mb-2 block text-sm font-medium"
              >
                Ou introduza manualmente o endereço da imagem
              </label>
              <input
                id="imagem"
                type="text"
                value={imagem}
                onChange={(event) => setImagem(event.target.value)}
                placeholder="Endereço da imagem"
                className="w-full rounded-lg border border-slate-300 px-3 py-3"
              />
            </div>
          </div>

          <ArticleAudioUploader
            value={audio}
            onChange={setAudio}
          />

          <div>
            <label htmlFor="categoria" className="mb-2 block font-medium">
              Categoria
            </label>
            <select
              id="categoria"
              value={categoriaId}
              onChange={(event) => setCategoriaId(event.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-3"
            >
              <option value="">Sem categoria</option>
              {categorias.map((categoria) => (
                <option key={categoria.id} value={categoria.id}>
                  {categoria.name}
                </option>
              ))}
            </select>

            {categorias.length === 0 && (
              <p className="mt-1 text-xs text-amber-700">
                Ainda não existem categorias cadastradas no Supabase.
              </p>
            )}
          </div>

          <div className="rounded-lg border border-slate-300 bg-slate-50 p-4">
            <div className="flex items-center gap-3">
              <input
                id="destacar"
                type="checkbox"
                checked={destacar}
                onChange={(event) => {
                  setDestacar(event.target.checked);
                  if (!event.target.checked) setHeroOrder("");
                }}
                className="h-5 w-5 accent-blue-900"
              />
              <label htmlFor="destacar" className="font-medium text-slate-800">
                Destacar este artigo na página inicial
              </label>
            </div>

            {destacar && (
              <div className="mt-4">
                <label
                  htmlFor="heroOrder"
                  className="mb-2 block font-medium"
                >
                  Posição do destaque *
                </label>
                <select
                  id="heroOrder"
                  required
                  value={heroOrder}
                  onChange={(event) => setHeroOrder(event.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-3"
                >
                  <option value="">Seleccione a posição</option>
                  <option value="1">1.º destaque</option>
                  <option value="2">2.º destaque</option>
                  <option value="3">3.º destaque</option>
                </select>
                <p className="mt-2 text-sm text-slate-600">
                  A posição será validada antes de guardar. Cada artigo
                  destacado deve ocupar uma posição diferente.
                </p>
              </div>
            )}
          </div>

          {mensagem && (
            <p role="status" className="text-sm text-green-700">
              {mensagem}
            </p>
          )}

          {erro && (
            <p role="alert" className="text-sm text-red-700">
              {erro}
            </p>
          )}

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={loading}
              className="rounded-lg bg-blue-950 px-5 py-3 font-semibold text-white disabled:opacity-60"
            >
              {loading ? "A guardar..." : "Guardar rascunho"}
            </button>

            <Link
              href="/admin/artigos"
              className="rounded-lg border border-slate-300 px-5 py-3 font-semibold text-slate-700"
            >
              Cancelar
            </Link>
          </div>
        </form>
      </div>
    </main>
  );
}