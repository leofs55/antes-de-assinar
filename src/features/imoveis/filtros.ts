import { z } from "zod";
import { CHAVES_PROBLEMAS } from "../avaliacoes/problemas";
import type { Filtros } from "./consultas";

const esquema = z.object({
  q: z.string().trim().max(100).optional().catch(undefined),
  cidade: z.string().max(80).optional().catch(undefined),
  bairro: z.string().max(80).optional().catch(undefined),
  verificados: z.literal("1").optional().catch(undefined),
  resolvido: z.literal("1").optional().catch(undefined),
  notaMin: z.coerce.number().min(1).max(5).optional().catch(undefined),
  semProblema: z.enum(CHAVES_PROBLEMAS).optional().catch(undefined),
  recomenda: z.enum(["sim", "com_ressalvas", "nao"]).optional().catch(undefined),
  ordem: z.enum(["relevancia", "melhor_nota", "mais_avaliados"]).optional().catch(undefined),
  pagina: z.coerce.number().int().min(1).max(1000).optional().catch(undefined),
});

/** Lê os filtros da URL. Valor inválido vira "sem filtro", nunca erro. */
export function lerFiltros(sp: Record<string, string | string[] | undefined>): Filtros {
  const bruto = Object.fromEntries(Object.entries(sp).map(([k, v]) => [k, Array.isArray(v) ? v[0] : v]));
  const r = esquema.parse(bruto);
  return { ...r, verificados: r.verificados === "1", resolvido: r.resolvido === "1" };
}
