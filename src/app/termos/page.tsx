export const metadata = { title: "Termos de uso" };

export default function Page() {
  return (
    <article className="max-w-2xl space-y-3">
      <h1 className="text-2xl font-bold">Termos de uso e regras de publicação</h1>
      <p role="note" className="rounded-lg bg-aviso-fundo p-3 text-aviso">Rascunho. Precisa de revisão jurídica antes do lançamento.</p>
      <ul className="list-disc space-y-1 pl-5">
        <li>Avalie só imóveis onde você morou como locatário(a).</li>
        <li>Donos, parentes, corretores e funcionários de imobiliária não podem avaliar.</li>
        <li>Relate fatos. Não inclua telefone, e-mail, link nem número do imóvel.</li>
        <li>Relatos falsos, ofensivos ou que expõem dados de alguém são ocultados e o autor pode ser bloqueado.</li>
        <li>Cada pessoa tem uma avaliação por imóvel.</li>
      </ul>
    </article>
  );
}
