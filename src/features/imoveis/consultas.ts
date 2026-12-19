import { and, desc, eq, inArray, sql, type SQL } from "drizzle-orm";
import { db } from "@/db";
import {
  avaliacao, avaliacaoNota, avaliacaoProblema, bairro, confirmacaoResolucao, imovel, resposta, user, verificacao,
} from "@/db/schema";
import { calcularNota } from "../avaliacoes/regras";
import { analisarCriterios, checklistDaVisita } from "./regras";

const POR_PAGINA = 12;

/** RN03/RN04 em SQL: verificada e com até 24 meses de calendário desde a saída (ou publicação). */
const dentroDoPrazo = sql`(v.situacao = 'aprovada' AND ((YEAR(UTC_TIMESTAMP()) - YEAR(COALESCE(a.saiu_em, a.publicada_em))) * 12 + MONTH(UTC_TIMESTAMP()) - MONTH(COALESCE(a.saiu_em, a.publicada_em))) <= 24)`;

export type Filtros = {
  q?: string; cidade?: string; bairro?: string; verificados?: boolean; notaMin?: number;
  semProblema?: string; recomenda?: string; resolvido?: boolean;
  ordem?: "relevancia" | "melhor_nota" | "mais_avaliados"; pagina?: number;
};

export type ItemLista = {
  slug: string; nome: string; tipo: string; bairro: string; cidade: string; uf: string;
  oficial: number | null; provisoria: number | null; total: number; verificadas: number;
};

const num = (v: unknown) => (v === null || v === undefined ? null : Number(v));

export async function listarImoveis(f: Filtros) {
  const onde: SQL[] = [];
  if (f.q) onde.push(sql`i.busca LIKE ${`%${f.q.replace(/[%_\\]/g, "\\$&")}%`}`);
  if (f.cidade) onde.push(sql`b.cidade_slug = ${f.cidade}`);
  if (f.bairro) onde.push(sql`b.slug = ${f.bairro}`);
  if (f.semProblema) {
    onde.push(sql`NOT EXISTS (SELECT 1 FROM avaliacao a2 JOIN avaliacao_problema p ON p.avaliacao_id = a2.id WHERE a2.imovel_id = i.id AND a2.situacao = 'publicada' AND p.problema = ${f.semProblema})`);
  }
  if (f.recomenda) {
    onde.push(sql`EXISTS (SELECT 1 FROM avaliacao a3 WHERE a3.imovel_id = i.id AND a3.situacao = 'publicada' AND a3.recomenda = ${f.recomenda})`);
  }
  if (f.resolvido) {
    onde.push(sql`EXISTS (SELECT 1 FROM resposta r JOIN confirmacao_resolucao c ON c.resposta_id = r.id WHERE r.imovel_id = i.id AND r.situacao = 'publicada')`);
  }
  const tendo: SQL[] = [];
  if (f.verificados) tendo.push(sql`verificadas > 0`);
  if (f.notaMin) tendo.push(sql`oficial >= ${f.notaMin}`);

  const ordem = {
    relevancia: sql`verificadas DESC, total DESC, nome`,
    melhor_nota: sql`oficial IS NULL, oficial DESC, nome`,
    mais_avaliados: sql`total DESC, nome`,
  }[f.ordem ?? "relevancia"];

  const interna = sql`
    SELECT i.slug, i.nome, i.tipo, b.nome AS bairro, b.cidade, b.uf,
      AVG(CASE WHEN ${dentroDoPrazo} THEN n.nota END) AS oficial,
      AVG(n.nota) AS provisoria,
      COUNT(DISTINCT a.id) AS total,
      COUNT(DISTINCT CASE WHEN ${dentroDoPrazo} THEN a.id END) AS verificadas
    FROM imovel i
    JOIN bairro b ON b.id = i.bairro_id
    LEFT JOIN (avaliacao a JOIN \`user\` u ON u.id = a.autor_id AND u.bloqueado = 0)
      ON a.imovel_id = i.id AND a.situacao = 'publicada'
    LEFT JOIN verificacao v ON v.avaliacao_id = a.id
    LEFT JOIN avaliacao_nota n ON n.avaliacao_id = a.id AND n.grupo = 'imovel'
    WHERE ${onde.length ? sql.join(onde, sql` AND `) : sql`1 = 1`}
    GROUP BY i.id, b.id
    ${tendo.length ? sql`HAVING ${sql.join(tendo, sql` AND `)}` : sql``}`;

  const pagina = Math.max(1, f.pagina ?? 1);
  const [[linhas], [contagem]] = await Promise.all([
    db.execute(sql`${interna} ORDER BY ${ordem} LIMIT ${POR_PAGINA} OFFSET ${(pagina - 1) * POR_PAGINA}`),
    db.execute(sql`SELECT COUNT(*) AS c FROM (${interna}) t`),
  ]) as unknown as [[Record<string, unknown>[]], [{ c: unknown }[]]];

  const itens: ItemLista[] = (linhas as Record<string, unknown>[]).map((r) => ({
    slug: String(r.slug), nome: String(r.nome), tipo: String(r.tipo), bairro: String(r.bairro),
    cidade: String(r.cidade), uf: String(r.uf), oficial: num(r.oficial), provisoria: num(r.provisoria),
    total: Number(r.total), verificadas: Number(r.verificadas),
  }));
  const total = Number((contagem as unknown as { c: unknown }[])[0]?.c ?? 0);
  return { itens, total, paginas: Math.max(1, Math.ceil(total / POR_PAGINA)), pagina };
}

/** Avaliações visíveis (RN17): publicadas e de autor não bloqueado. Nunca expõe o autor. */
async function avaliacoesVisiveis(imovelId: number) {
  return db
    .select({
      id: avaliacao.id, relato: avaliacao.relato, recomenda: avaliacao.recomenda,
      saiuEm: avaliacao.saiuEm, publicadaEm: avaliacao.publicadaEm, verificacao: verificacao.situacao,
    })
    .from(avaliacao)
    .innerJoin(user, and(eq(user.id, avaliacao.autorId), eq(user.bloqueado, false)))
    .leftJoin(verificacao, eq(verificacao.avaliacaoId, avaliacao.id))
    .where(and(eq(avaliacao.imovelId, imovelId), eq(avaliacao.situacao, "publicada")));
}

export async function obterImovel(slug: string) {
  const [im] = await db
    .select({
      id: imovel.id, slug: imovel.slug, nome: imovel.nome, tipo: imovel.tipo,
      bairro: bairro.nome, bairroSlug: bairro.slug, cidade: bairro.cidade, cidadeSlug: bairro.cidadeSlug, uf: bairro.uf,
    })
    .from(imovel).innerJoin(bairro, eq(bairro.id, imovel.bairroId)).where(eq(imovel.slug, slug));
  if (!im) return null;

  const avs = await avaliacoesVisiveis(im.id);
  const ids = avs.map((a) => a.id);
  const [notas, problemas, respostas] = ids.length
    ? await Promise.all([
        db.select().from(avaliacaoNota).where(inArray(avaliacaoNota.avaliacaoId, ids)),
        db.select().from(avaliacaoProblema).where(inArray(avaliacaoProblema.avaliacaoId, ids)),
        listarRespostas(im.id),
      ])
    : [[], [], await listarRespostas(im.id)];

  const notasDe = (id: number) => notas.filter((n) => n.avaliacaoId === id && n.grupo === "imovel").map((n) => n.nota);
  const paraNota = avs.map((a) => ({
    notas: notasDe(a.id), verificada: a.verificacao === "aprovada", saiuEm: a.saiuEm, publicadaEm: a.publicadaEm,
  }));
  const agora = new Date();
  const resumo = calcularNota(paraNota.filter((a) => a.notas.length), agora);

  // Médias por critério, só de verificados dentro do prazo (pontos bons e de atenção).
  const validas = new Set(
    avs.filter((a, i) => paraNota[i].verificada && calcularNota([paraNota[i]], agora).oficial !== null).map((a) => a.id),
  );
  const porCriterio = (grupo: "imovel" | "bairro", soValidas: boolean) => {
    const acc: Record<string, number[]> = {};
    for (const n of notas) {
      if (n.grupo === grupo && (!soValidas || validas.has(n.avaliacaoId))) (acc[n.criterio] ??= []).push(n.nota);
    }
    return Object.fromEntries(Object.entries(acc).map(([c, v]) => [c, v.reduce((s, x) => s + x, 0) / v.length]));
  };
  const criterios = porCriterio("imovel", resumo.oficial !== null);
  const relatos = avs
    .filter((a) => a.relato)
    .map((a) => ({ id: a.id, relato: a.relato, recomenda: a.recomenda, verificada: a.verificacao === "aprovada", publicadaEm: a.publicadaEm }))
    .sort((x, y) => Number(y.verificada) - Number(x.verificada) || +y.publicadaEm - +x.publicadaEm);

  return {
    imovel: im, resumo, criterios, bairro: porCriterio("bairro", false),
    ...analisarCriterios(criterios),
    checklist: checklistDaVisita(problemas.map((p) => p.problema)),
    relatos, respostas,
  };
}

export async function listarRespostas(imovelId: number) {
  const linhas = await db
    .select({ id: resposta.id, problema: resposta.problema, texto: resposta.texto, criadoEm: resposta.criadoEm })
    .from(resposta)
    .where(and(eq(resposta.imovelId, imovelId), eq(resposta.situacao, "publicada")))
    .orderBy(desc(resposta.criadoEm));
  if (!linhas.length) return [];
  const conf = await db
    .select({ respostaId: confirmacaoResolucao.respostaId })
    .from(confirmacaoResolucao)
    .where(inArray(confirmacaoResolucao.respostaId, linhas.map((l) => l.id)));
  return linhas.map((l) => ({ ...l, resolvido: conf.some((c) => c.respostaId === l.id) }));
}

export async function ultimosRelatos(limite = 3) {
  return db
    .select({
      relato: avaliacao.relato, recomenda: avaliacao.recomenda, verificacao: verificacao.situacao,
      slug: imovel.slug, nome: imovel.nome, bairro: bairro.nome, cidade: bairro.cidade,
    })
    .from(avaliacao)
    .innerJoin(user, and(eq(user.id, avaliacao.autorId), eq(user.bloqueado, false)))
    .innerJoin(imovel, eq(imovel.id, avaliacao.imovelId))
    .innerJoin(bairro, eq(bairro.id, imovel.bairroId))
    .leftJoin(verificacao, eq(verificacao.avaliacaoId, avaliacao.id))
    .where(and(eq(avaliacao.situacao, "publicada"), sql`${avaliacao.relato} <> ''`))
    .orderBy(desc(avaliacao.publicadaEm))
    .limit(limite);
}

/** RN06: ranking só com nota oficial. Filtra por UF/cidade/bairro quando informado. */
export async function rankingBairros(limite = 5, escopo?: { uf: string; cidadeSlug: string }) {
  const [linhas] = (await db.execute(sql`
    SELECT b.nome, b.slug, b.cidade, b.cidade_slug AS cidadeSlug, b.uf,
      AVG(n.nota) AS oficial, COUNT(DISTINCT a.id) AS verificadas
    FROM bairro b
    JOIN imovel i ON i.bairro_id = b.id
    JOIN avaliacao a ON a.imovel_id = i.id AND a.situacao = 'publicada'
    JOIN \`user\` u ON u.id = a.autor_id AND u.bloqueado = 0
    JOIN verificacao v ON v.avaliacao_id = a.id
    JOIN avaliacao_nota n ON n.avaliacao_id = a.id AND n.grupo = 'imovel'
    WHERE ${dentroDoPrazo} ${escopo ? sql`AND b.uf = ${escopo.uf} AND b.cidade_slug = ${escopo.cidadeSlug}` : sql``}
    GROUP BY b.id ORDER BY oficial DESC LIMIT ${limite}`)) as unknown as [Record<string, unknown>[]];
  return linhas.map((r) => ({
    nome: String(r.nome), slug: String(r.slug), cidade: String(r.cidade), cidadeSlug: String(r.cidadeSlug),
    uf: String(r.uf), oficial: Number(r.oficial), verificadas: Number(r.verificadas),
  }));
}

export async function obterBairro(uf: string, cidadeSlug: string, slug: string) {
  const [b] = await db.select().from(bairro)
    .where(and(eq(bairro.uf, uf.toUpperCase()), eq(bairro.cidadeSlug, cidadeSlug), eq(bairro.slug, slug)));
  if (!b) return null;
  // RN07: junta os relatos de todos os imóveis do bairro; critério sem resposta fica sem valor.
  const [infra] = (await db.execute(sql`
    SELECT n.criterio, AVG(n.nota) AS media
    FROM avaliacao_nota n
    JOIN avaliacao a ON a.id = n.avaliacao_id AND a.situacao = 'publicada'
    JOIN \`user\` u ON u.id = a.autor_id AND u.bloqueado = 0
    JOIN imovel i ON i.id = a.imovel_id AND i.bairro_id = ${b.id}
    WHERE n.grupo = 'bairro' GROUP BY n.criterio`)) as unknown as [{ criterio: string; media: unknown }[]];
  const lista = await listarImoveis({ bairro: slug, cidade: cidadeSlug, ordem: "melhor_nota" });
  return {
    bairro: b,
    infra: Object.fromEntries(infra.map((r) => [r.criterio, Number(r.media)])) as Record<string, number>,
    imoveis: lista.itens.filter((i) => i.uf === b.uf),
  };
}
