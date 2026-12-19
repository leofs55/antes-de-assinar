"use client";

import { Botao } from "@/components/ui/botao";

export default function Erro({ reset }: { error: Error; reset: () => void }) {
  return (
    <div role="alert" className="space-y-3">
      <h1 className="text-xl font-bold">Algo deu errado</h1>
      <p>Não foi possível carregar esta página. Tente de novo.</p>
      <Botao onClick={reset}>Tentar de novo</Botao>
    </div>
  );
}
