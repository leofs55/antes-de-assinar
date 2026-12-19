export const metadata = { title: "Como funciona" };

export default function Page() {
  return (
    <article className="max-w-2xl space-y-3">
      <h1 className="text-2xl font-bold">Como funciona</h1>
      <p>Quem já morou conta como foi. Quem vai alugar lê antes de assinar.</p>
      <p>A <strong>nota oficial</strong> usa só avaliações de moradores verificados, feitas ou encerradas nos últimos 24 meses. Sem verificação, mostramos uma média provisória, identificada como tal.</p>
      <p>Para verificar, você envia um comprovante com o código da avaliação, por fora do site. O comprovante é apagado depois da conferência.</p>
      <p>O número da casa ou do apartamento é obrigatório, mas só a administração vê. Seu nome nunca aparece.</p>
      <p>O responsável pelo imóvel pode responder. A resposta aparece à parte e nunca muda a nota.</p>
    </article>
  );
}
