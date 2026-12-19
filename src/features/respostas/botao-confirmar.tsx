"use client";

import { useState } from "react";
import { Botao } from "@/components/ui/botao";
import { confirmarResolucao } from "./actions";

export function BotaoConfirmar({ respostaId }: { respostaId: number }) {
  const [msg, setMsg] = useState("");
  return (
    <div className="mt-2">
      <Botao variante="secundario" onClick={async () => {
        const r = await confirmarResolucao(respostaId);
        setMsg(r.ok ? "Confirmado. Obrigado." : r.erro);
      }}>Confirmo: foi resolvido</Botao>
      <span role="status" className="ml-2 text-sm">{msg}</span>
    </div>
  );
}
