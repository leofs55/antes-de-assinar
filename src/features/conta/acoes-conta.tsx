"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Botao } from "@/components/ui/botao";
import { authClient } from "@/lib/auth-client";
import { apagarMinhaAvaliacao } from "./actions";

export function ApagarAvaliacao({ id }: { id: number }) {
  const router = useRouter();
  return (
    <Botao variante="secundario" onClick={async () => {
      if (!confirm("Apagar esta avaliação? Não dá para desfazer.")) return;
      await apagarMinhaAvaliacao(id);
      router.refresh();
    }}>Apagar</Botao>
  );
}

export function ExcluirConta() {
  const router = useRouter();
  const [msg, setMsg] = useState("");
  return (
    <div>
      <Botao variante="secundario" onClick={async () => {
        if (!confirm("Excluir sua conta e todas as suas avaliações? Não dá para desfazer.")) return;
        const r = await authClient.deleteUser();
        if (r.error) return setMsg(r.error.message ?? "Não foi possível excluir. Entre de novo e tente outra vez.");
        router.push("/");
        router.refresh();
      }}>Excluir minha conta</Botao>
      <p role="status">{msg}</p>
    </div>
  );
}
