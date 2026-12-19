"use client";

import { useState, type FormEvent } from "react";
import { Botao } from "@/components/ui/botao";
import { Card } from "@/components/ui/card";
import { Campo, classeControle } from "@/components/ui/campo";
import { CHAVES_PROBLEMAS, PROBLEMAS, ROTULOS_CRITERIOS } from "./problemas";
import { CRITERIOS_BAIRRO, CRITERIOS_IMOVEL } from "./regras";
import { avaliarSchema } from "./schema";
import { publicarAvaliacao, sugerirImoveis } from "./actions";

type Sugestao = Awaited<ReturnType<typeof sugerirImoveis>>[number];
type Notas = Record<string, number>;

export function FormularioAvaliacao() {
  const [local, setLocal] = useState({ nome: "", tipo: "condominio", bairro: "", cidade: "", uf: "", numero: "" });
  const [sugestoes, setSugestoes] = useState<Sugestao[]>([]);
  const [notas, setNotas] = useState<Notas>({});
  const [notasBairro, setNotasBairro] = useState<Notas>({});
  const [problemas, setProblemas] = useState<string[]>([]);
  const [recomenda, setRecomenda] = useState("");
  const [relato, setRelato] = useState("");
  const [saiuEm, setSaiuEm] = useState("");
  const [declarou, setDeclarou] = useState(false);
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [codigo, setCodigo] = useState<{ codigo: string; slug: string } | null>(null);

  const campoLocal = (k: keyof typeof local) => ({
    id: k, value: local[k], className: classeControle,
    onChange: (e: { target: { value: string } }) => setLocal({ ...local, [k]: e.target.value }),
  });

  async function aoEnviar(e: FormEvent) {
    e.preventDefault();
    setErro("");
    const lido = avaliarSchema.safeParse({
      ...local, notas, notasBairro, problemas, recomenda, relato,
      saiuEm: saiuEm || undefined, declarouSemVinculo: declarou,
    });
    if (!lido.success) return setErro(lido.error.issues[0]?.message ?? "Confira os campos.");
    setEnviando(true);
    const r = await publicarAvaliacao(lido.data);
    setEnviando(false);
    if (!r.ok) return setErro(r.erro);
    setCodigo({ codigo: r.codigo, slug: r.slug });
  }

  if (codigo) {
    return (
      <Card className="mx-auto max-w-xl space-y-3">
        <h1 className="text-2xl font-bold">Avaliação publicada</h1>
        <p>Ela já aparece no site, mas só entra na nota oficial depois da verificação.</p>
        <p>Seu código de verificação:</p>
        <p className="text-3xl font-bold tracking-widest" aria-label={`Código ${codigo.codigo.split("").join(" ")}`}>{codigo.codigo}</p>
        <p>
          Envie um comprovante de que você morou no imóvel (contrato ou conta) para o e-mail de verificação
          do site, escrevendo este código no assunto. O comprovante é apagado depois da conferência.
        </p>
        <a className="font-semibold underline" href={`/imoveis/${codigo.slug}`}>Ver a página do imóvel</a>
      </Card>
    );
  }

  return (
    <form onSubmit={aoEnviar} className="mx-auto max-w-2xl space-y-6" noValidate>
      <h1 className="text-2xl font-bold">Avaliar um imóvel</h1>

      <fieldset className="space-y-3">
        <legend className="text-lg font-bold">1. Onde foi</legend>
        <Campo id="nome" rotulo="Nome do prédio, condomínio ou rua">
          <input
            {...campoLocal("nome")}
            autoComplete="off"
            onChange={async (e) => {
              setLocal({ ...local, nome: e.target.value });
              setSugestoes(await sugerirImoveis(e.target.value));
            }}
          />
        </Campo>
        {sugestoes.length > 0 && (
          <ul aria-label="Imóveis já cadastrados" className="rounded-lg border border-borda">
            {sugestoes.map((s) => (
              <li key={`${s.nome}${s.bairro}${s.cidade}`}>
                <button
                  type="button" className="min-h-11 w-full px-3 text-left hover:bg-suave"
                  onClick={() => { setLocal({ ...local, nome: s.nome, tipo: s.tipo, bairro: s.bairro, cidade: s.cidade, uf: s.uf }); setSugestoes([]); }}
                >
                  {s.nome} · {s.bairro}, {s.cidade}/{s.uf}
                </button>
              </li>
            ))}
          </ul>
        )}
        <Campo id="tipo" rotulo="Tipo">
          <select {...campoLocal("tipo")}><option value="condominio">Prédio ou condomínio</option><option value="rua">Rua (casas)</option></select>
        </Campo>
        <Campo id="bairro" rotulo="Bairro"><input {...campoLocal("bairro")} /></Campo>
        <Campo id="cidade" rotulo="Cidade"><input {...campoLocal("cidade")} /></Campo>
        <Campo id="uf" rotulo="Estado (sigla)"><input {...campoLocal("uf")} maxLength={2} /></Campo>
        <Campo id="numero" rotulo="Número da casa ou do apartamento" dica="Só a administração vê. Nunca aparece no site.">
          <input {...campoLocal("numero")} maxLength={10} />
        </Campo>
        <Campo id="saiuEm" rotulo="Data em que saiu (opcional)" dica="Sem a data, o prazo de 24 meses conta da publicação.">
          <input id="saiuEm" type="date" value={saiuEm} onChange={(e) => setSaiuEm(e.target.value)} className={classeControle} />
        </Campo>
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="text-lg font-bold">2. Notas</legend>
        {CRITERIOS_IMOVEL.map((c) => (
          <SeletorNota key={c} rotulo={ROTULOS_CRITERIOS[c]} valor={notas[c]} aoMudar={(n) => setNotas({ ...notas, [c]: n })} />
        ))}
        <details>
          <summary className="min-h-11 cursor-pointer font-semibold">Infraestrutura do bairro (opcional)</summary>
          <div className="space-y-4 pt-3">
            {CRITERIOS_BAIRRO.map((c) => (
              <SeletorNota key={c} rotulo={ROTULOS_CRITERIOS[c]} valor={notasBairro[c]} aoMudar={(n) => setNotasBairro({ ...notasBairro, [c]: n })} />
            ))}
          </div>
        </details>
        <fieldset>
          <legend className="font-semibold">Problemas que você viveu</legend>
          {CHAVES_PROBLEMAS.map((p) => (
            <label key={p} className="flex min-h-11 items-center gap-2">
              <input
                type="checkbox" className="size-5" checked={problemas.includes(p)}
                onChange={(e) => setProblemas(e.target.checked ? [...problemas, p] : problemas.filter((x) => x !== p))}
              />
              {PROBLEMAS[p].rotulo}
            </label>
          ))}
        </fieldset>
      </fieldset>

      <fieldset className="space-y-3">
        <legend className="text-lg font-bold">3. Relato</legend>
        <Campo id="recomenda" rotulo="Você recomenda este imóvel?">
          <select id="recomenda" value={recomenda} onChange={(e) => setRecomenda(e.target.value)} className={classeControle}>
            <option value="">Escolha</option><option value="sim">Sim</option><option value="com_ressalvas">Com ressalvas</option><option value="nao">Não</option>
          </select>
        </Campo>
        <Campo id="relato" rotulo="Conte como foi morar lá" dica={`${relato.length}/600. Sem telefone, e-mail, link ou número do apartamento. Detalhes do relato podem identificar você, principalmente em imóvel com um só relato.`}>
          <textarea id="relato" rows={5} maxLength={600} value={relato} onChange={(e) => setRelato(e.target.value)} className={`${classeControle} py-2`} />
        </Campo>
        <label className="flex items-start gap-2">
          <input type="checkbox" className="mt-1 size-5" checked={declarou} onChange={(e) => setDeclarou(e.target.checked)} />
          Declaro que morei neste imóvel como locatário(a) e que não sou dono(a), parente do dono, corretor(a) nem funcionário(a) de imobiliária.
        </label>
      </fieldset>

      {erro && <p role="alert" className="font-semibold text-primaria">{erro}</p>}
      <Botao type="submit" disabled={enviando}>{enviando ? "Publicando..." : "Publicar avaliação"}</Botao>
    </form>
  );
}

function SeletorNota({ rotulo, valor, aoMudar }: { rotulo: string; valor?: number; aoMudar: (n: number) => void }) {
  return (
    <fieldset>
      <legend className="text-sm font-semibold">{rotulo}</legend>
      <div className="flex gap-2">
        {[1, 2, 3, 4, 5].map((n) => (
          <label key={n} className={`flex size-11 cursor-pointer items-center justify-center rounded-lg border has-focus-visible:outline-2 has-focus-visible:outline-primaria ${valor === n ? "border-primaria bg-primaria text-sobre-primaria" : "border-borda bg-cartao"}`}>
            <input type="radio" name={rotulo} value={n} checked={valor === n} onChange={() => aoMudar(n)} className="sr-only" />
            {n}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
