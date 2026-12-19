"use client";

import { useState } from "react";
import { Botao } from "@/components/ui/botao";
import { bloquearAutor, decidirDenuncias, decidirResponsavel, decidirVerificacao, ocultarAvaliacao } from "./actions";

type Props =
  | { tipo: "verificacao"; id: number }
  | { tipo: "denuncia"; id: number }
  | { tipo: "ocultar"; id: number; oculta: boolean }
  | { tipo: "bloquear"; usuarioId: string }
  | { tipo: "responsavel"; imovelId: number; usuarioId: string };

const BOTOES: Record<Props["tipo"], [string, string]> = {
  verificacao: ["Aprovar", "Recusar"], denuncia: ["Procedente", "Improcedente"],
  ocultar: ["Ocultar", "Reexibir"], bloquear: ["Bloquear autor", "Desbloquear"], responsavel: ["Aprovar", "Recusar"],
};

export function AcaoModeracao(p: Props) {
  const [motivo, setMotivo] = useState("");
  const [msg, setMsg] = useState("");
  const [sim, nao] = BOTOES[p.tipo];

  async function executar(primeira: boolean) {
    const r =
      p.tipo === "verificacao" ? await decidirVerificacao(p.id, primeira, motivo)
      : p.tipo === "denuncia" ? await decidirDenuncias(p.id, primeira, motivo)
      : p.tipo === "ocultar" ? await ocultarAvaliacao(p.id, primeira, motivo)
      : p.tipo === "bloquear" ? await bloquearAutor(p.usuarioId, primeira, motivo)
      : await decidirResponsavel(p.imovelId, p.usuarioId, primeira, motivo);
    setMsg(r.ok ? "Feito." : r.erro);
  }

  return (
    <div className="mt-2 flex flex-wrap items-center gap-2">
      <label className="sr-only" htmlFor={`m-${p.tipo}-${"id" in p ? p.id : p.usuarioId}`}>Motivo</label>
      <input
        id={`m-${p.tipo}-${"id" in p ? p.id : p.usuarioId}`} value={motivo} onChange={(e) => setMotivo(e.target.value)}
        placeholder="Motivo (obrigatório)" className="min-h-11 flex-1 rounded-lg border border-borda bg-cartao px-3"
      />
      <Botao type="button" onClick={() => executar(true)}>{sim}</Botao>
      <Botao type="button" variante="secundario" onClick={() => executar(false)}>{nao}</Botao>
      <span role="status" className="text-sm">{msg}</span>
    </div>
  );
}
