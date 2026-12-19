export const metadata = { title: "Privacidade" };

export default function Page() {
  return (
    <article className="max-w-2xl space-y-3">
      <h1 className="text-2xl font-bold">Política de privacidade</h1>
      <p role="note" className="rounded-lg bg-aviso-fundo p-3 text-aviso">Rascunho. Precisa de revisão jurídica antes do lançamento.</p>
      <p><strong>O que guardamos:</strong> nome, e-mail, suas avaliações e o número do imóvel (cifrado, visível só à administração).</p>
      <p><strong>O que não guardamos:</strong> comprovantes de moradia. Eles são apagados depois da conferência.</p>
      <p><strong>Seus direitos:</strong> em Minha conta você baixa seus dados, apaga avaliações e exclui a conta.</p>
      <p><strong>Remoção de conteúdo:</strong> use o canal de denúncia em cada relato. [Definir e-mail do responsável e prazo de resposta.]</p>
    </article>
  );
}
