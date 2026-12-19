"use client";

import { useState } from "react";
import { denunciar } from "./actions";

export function BotaoDenunciar({ avaliacaoId }: { avaliacaoId: number }) {
  const [msg, setMsg] = useState("");
  return (
    <div className="mt-2 text-sm">
      <label className="mr-2">
        <span className="sr-only">Motivo da denúncia</span>
        <select
          className="min-h-11 rounded-lg border border-borda bg-cartao px-2" defaultValue=""
          onChange={async (e) => {
            if (!e.target.value) return;
            const r = await denunciar({ avaliacaoId, motivo: e.target.value });
            setMsg(r.ok ? "Denúncia enviada. Obrigado." : r.erro);
          }}
        >
          <option value="">Denunciar relato...</option>
          <option value="vinculo">Autor tem vínculo com o imóvel</option>
          <option value="informacao_falsa">Informação falsa</option>
          <option value="dados_pessoais">Expõe dados de alguém</option>
          <option value="ofensa">Ofensa</option>
        </select>
      </label>
      <span role="status">{msg}</span>
    </div>
  );
}
