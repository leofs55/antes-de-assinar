"use server";

import { randomBytes } from "node:crypto";
import { and, count, eq, gte, like, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import {
  avaliacao, avaliacaoNota, avaliacaoProblema, bairro, enderecoPrivado, imovel, verificacao,
} from "@/db/schema";
import { cifrar } from "@/lib/cifra";
import { env } from "@/lib/env";
import { obterSessao } from "@/lib/sessao";
import { slugify } from "@/lib/slug";
import { avaliarSchema } from "./schema";

type Resultado =
  | { ok: true; codigo: string; slug: string }
  | { ok: false; erro: string };

const LIMITE_POR_DIA = 5;
const ALFABETO = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const gerarCodigo = () =>
  Array.from(randomBytes(8), (b) => ALFABETO[b % ALFABETO.length]).join("");

export async function publicarAvaliacao(dados: unknown): Promise<Resultado> {
  const sessao = await obterSessao();
  if (!sessao || sessao.user.bloqueado) return { ok: false, erro: "Entre na sua conta para avaliar." };
  const autorId = sessao.user.id;

  const lido = avaliarSchema.safeParse(dados);
  if (!lido.success) return { ok: false, erro: lido.error.issues[0]?.message ?? "Dados inválidos." };
  const d = lido.data;

  const [{ recentes }] = await db
    .select({ recentes: count() })
    .from(avaliacao)
    .where(and(eq(avaliacao.autorId, autorId), gte(avaliacao.atualizadaEm, new Date(Date.now() - 864e5))));
  if (recentes >= LIMITE_POR_DIA) return { ok: false, erro: "Limite diário de publicações atingido. Tente amanhã." };

  const bairroSlug = slugify(d.bairro);
  const cidadeSlug = slugify(d.cidade);
  const nomeSlug = slugify(d.nome);
  const slug = `${nomeSlug}-${bairroSlug}-${cidadeSlug}-${d.uf.toLowerCase()}`;

  const resultado = await db.transaction(async (tx) => {
    await tx.insert(bairro)
      .values({ nome: d.bairro, slug: bairroSlug, cidade: d.cidade, cidadeSlug, uf: d.uf })
      .onDuplicateKeyUpdate({ set: { id: sql`id` } });
    const [b] = await tx.select({ id: bairro.id }).from(bairro)
      .where(and(eq(bairro.uf, d.uf), eq(bairro.cidadeSlug, cidadeSlug), eq(bairro.slug, bairroSlug)));

    await tx.insert(imovel)
      .values({ bairroId: b.id, tipo: d.tipo, nome: d.nome, nomeSlug, slug, busca: `${d.nome} ${d.bairro} ${d.cidade}` })
      .onDuplicateKeyUpdate({ set: { id: sql`id` } });
    const [im] = await tx.select({ id: imovel.id, slug: imovel.slug }).from(imovel)
      .where(and(eq(imovel.bairroId, b.id), eq(imovel.nomeSlug, nomeSlug)));

    const campos = {
      relato: d.relato,
      recomenda: d.recomenda,
      saiuEm: d.saiuEm ? new Date(`${d.saiuEm}T00:00:00Z`) : null,
      declarouSemVinculo: true,
      situacao: "publicada" as const,
    };
    const [existente] = await tx.select({ id: avaliacao.id }).from(avaliacao)
      .where(and(eq(avaliacao.imovelId, im.id), eq(avaliacao.autorId, autorId)));

    let avaliacaoId: number;
    let codigo: string;
    if (existente) {
      // RN08: avaliar de novo substitui a anterior.
      avaliacaoId = existente.id;
      await tx.update(avaliacao).set(campos).where(eq(avaliacao.id, avaliacaoId));
      await tx.delete(avaliacaoNota).where(eq(avaliacaoNota.avaliacaoId, avaliacaoId));
      await tx.delete(avaliacaoProblema).where(eq(avaliacaoProblema.avaliacaoId, avaliacaoId));
      await tx.delete(enderecoPrivado).where(eq(enderecoPrivado.avaliacaoId, avaliacaoId));
      const [v] = await tx.select({ codigo: verificacao.codigo }).from(verificacao)
        .where(eq(verificacao.avaliacaoId, avaliacaoId));
      codigo = v.codigo;
    } else {
      const [r] = await tx.insert(avaliacao).values({ ...campos, imovelId: im.id, autorId });
      avaliacaoId = r.insertId;
      codigo = gerarCodigo();
      await tx.insert(verificacao).values({ avaliacaoId, codigo });
    }

    await tx.insert(avaliacaoNota).values([
      ...Object.entries(d.notas).map(([criterio, nota]) => ({ avaliacaoId, grupo: "imovel" as const, criterio, nota })),
      ...Object.entries(d.notasBairro).map(([criterio, nota]) => ({ avaliacaoId, grupo: "bairro" as const, criterio, nota })),
    ]);
    if (d.problemas.length) {
      await tx.insert(avaliacaoProblema).values(d.problemas.map((problema) => ({ avaliacaoId, problema })));
    }
    await tx.insert(enderecoPrivado).values({ avaliacaoId, numeroCifrado: cifrar(d.numero, env.CHAVE_ENDERECO) });

    return { codigo, slug: im.slug };
  });

  revalidatePath(`/imoveis/${resultado.slug}`);
  revalidatePath("/imoveis");
  revalidatePath("/");
  return { ok: true, ...resultado };
}

/** Sugere imóveis já cadastrados para evitar duplicados. Só colunas públicas. */
export async function sugerirImoveis(termo: string) {
  const q = termo.trim().replace(/[%_\\]/g, "\\$&");
  if (q.length < 3) return [];
  return db
    .select({ nome: imovel.nome, tipo: imovel.tipo, bairro: bairro.nome, cidade: bairro.cidade, uf: bairro.uf })
    .from(imovel)
    .innerJoin(bairro, eq(bairro.id, imovel.bairroId))
    .where(like(imovel.busca, `%${q}%`))
    .limit(5);
}
