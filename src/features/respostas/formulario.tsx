"use client";

import { useState, type FormEvent } from "react";
import { Botao } from "@/components/ui/botao";
import { Campo, classeControle } from "@/components/ui/campo";
import { PROBLEMAS } from "../avaliacoes/problemas";
import { pedirResponsabilidade, responder } from "./actions";

export function PedirResponsabilidade({ imovelId }: { imovelId: number }) {
  const [msg, setMsg] = useState("");
  return (
    <div className="space-y-2">
      <p>Peça para responder por este imóvel. A administração confere se você é dono(a) ou da imobiliária.</p>
      <Botao onClick={async () => {
        const r = await pedirResponsabilidade(imovelId);
        setMsg(r.ok ? "Pedido enviado. Aguarde a aprovação." : r.erro);
      }}>Pedir para ser responsável</Botao>
      <p role="status">{msg}</p>
    </div>
  );
}

export function FormResposta({ imovelId }: { imovelId: number }) {
  const [msg, setMsg] = useState("");
  async function aoEnviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const problema = String(f.get("problema") ?? "");
    const r = await responder({ imovelId, texto: String(f.get("texto") ?? ""), problema: problema || undefined });
    setMsg(r.ok ? "Resposta publicada." : r.erro);
  }
  return (
    <form onSubmit={aoEnviar} className="max-w-xl space-y-3">
      <Campo id="problema" rotulo="Sobre qual problema? (opcional)">
        <select id="problema" name="problema" className={classeControle}>
          <option value="">Resposta geral</option>
          {Object.entries(PROBLEMAS).map(([k, p]) => <option key={k} value={k}>{p.rotulo}</option>)}
        </select>
      </Campo>
      <Campo id="texto" rotulo="Resposta" dica="Até 600 caracteres. Não altera a nota.">
        <textarea id="texto" name="texto" rows={5} maxLength={600} className={`${classeControle} py-2`} />
      </Campo>
      <Botao type="submit">Publicar resposta</Botao>
      <p role="status">{msg}</p>
    </form>
  );
}
