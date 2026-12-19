"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import { avaliacao } from "@/db/schema";
import { obterSessao } from "@/lib/sessao";

/** Só o autor apaga a própria avaliação. Notas, problemas, número e verificação saem em cascata. */
export async function apagarMinhaAvaliacao(avaliacaoId: unknown) {
  const s = await obterSessao();
  const i = z.number().int().positive().safeParse(avaliacaoId);
  if (!s || s.user.bloqueado || !i.success) return { ok: false, erro: "Não foi possível apagar." } as const;
  await db.delete(avaliacao).where(and(eq(avaliacao.id, i.data), eq(avaliacao.autorId, s.user.id)));
  revalidatePath("/minha-conta");
  revalidatePath("/imoveis", "layout");
  return { ok: true } as const;
}
