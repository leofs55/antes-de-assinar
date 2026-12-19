import { and, avg, count, desc, eq, like } from "drizzle-orm";
import { db } from "@/db";
import {
  avaliacao, avaliacaoNota, denuncia, enderecoPrivado, imovel, responsavelImovel, user, verificacao,
} from "@/db/schema";
import { decifrar } from "@/lib/cifra";
import { env } from "@/lib/env";
import { calcularAlertas } from "./regras";

/** Só para páginas de admin: é aqui que o número do imóvel é decifrado (RN10). */
export async function filaVerificacao(codigo?: string) {
  const linhas = await db
    .select({
      avaliacaoId: avaliacao.id, codigo: verificacao.codigo, imovel: imovel.nome, autorId: avaliacao.autorId,
      publicadaEm: avaliacao.publicadaEm, numeroCifrado: enderecoPrivado.numeroCifrado,
    })
    .from(verificacao)
    .innerJoin(avaliacao, eq(avaliacao.id, verificacao.avaliacaoId))
    .innerJoin(imovel, eq(imovel.id, avaliacao.imovelId))
    .leftJoin(enderecoPrivado, eq(enderecoPrivado.avaliacaoId, avaliacao.id))
    .where(and(eq(verificacao.situacao, "pendente"), codigo ? like(verificacao.codigo, `${codigo.toUpperCase().replace(/[%_\\]/g, "")}%`) : undefined))
    .orderBy(avaliacao.publicadaEm)
    .limit(50);
  return linhas.map(({ numeroCifrado, ...l }) => ({ ...l, numero: numeroCifrado ? decifrar(numeroCifrado, env.CHAVE_ENDERECO) : null }));
}

export async function filaDenuncias() {
  return db
    .select({
      avaliacaoId: avaliacao.id, autorId: avaliacao.autorId, relato: avaliacao.relato, situacao: avaliacao.situacao,
      imovel: imovel.nome, total: count(denuncia.id),
    })
    .from(denuncia)
    .innerJoin(avaliacao, eq(avaliacao.id, denuncia.avaliacaoId))
    .innerJoin(imovel, eq(imovel.id, avaliacao.imovelId))
    .where(eq(denuncia.situacao, "aberta"))
    .groupBy(avaliacao.id, imovel.id)
    .orderBy(desc(count(denuncia.id)))
    .limit(50);
}

export async function pedidosResponsavel() {
  return db
    .select({ imovelId: imovel.id, imovel: imovel.nome, usuarioId: user.id, email: user.email })
    .from(responsavelImovel)
    .innerJoin(imovel, eq(imovel.id, responsavelImovel.imovelId))
    .innerJoin(user, eq(user.id, responsavelImovel.usuarioId))
    .where(eq(responsavelImovel.situacao, "pendente"))
    .limit(50);
}

export async function alertasDeFraude() {
  const linhas = await db
    .select({
      id: avaliacao.id, imovelId: avaliacao.imovelId, autorId: avaliacao.autorId, relato: avaliacao.relato,
      publicadaEm: avaliacao.publicadaEm, situacaoVerificacao: verificacao.situacao, media: avg(avaliacaoNota.nota),
    })
    .from(avaliacao)
    .innerJoin(user, and(eq(user.id, avaliacao.autorId), eq(user.bloqueado, false)))
    .innerJoin(avaliacaoNota, and(eq(avaliacaoNota.avaliacaoId, avaliacao.id), eq(avaliacaoNota.grupo, "imovel")))
    .leftJoin(verificacao, eq(verificacao.avaliacaoId, avaliacao.id))
    .where(eq(avaliacao.situacao, "publicada"))
    .groupBy(avaliacao.id, verificacao.situacao)
    .orderBy(desc(avaliacao.publicadaEm))
    .limit(2000);
  return calcularAlertas(
    linhas.map((l) => ({
      id: l.id, imovelId: l.imovelId, autorId: l.autorId, relato: l.relato, publicadaEm: l.publicadaEm,
      media: Number(l.media), verificada: l.situacaoVerificacao === "aprovada",
    })),
    new Date(),
  );
}
