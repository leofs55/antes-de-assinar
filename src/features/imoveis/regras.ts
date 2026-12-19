import { PROBLEMAS, type Problema } from "../avaliacoes/problemas";

/** Pontos bons (média >= 4) e de atenção (média <= 2,5), por critério. Receba médias de verificados. */
export function analisarCriterios(medias: Record<string, number>) {
  const lista = Object.entries(medias);
  return {
    bons: lista.filter(([, m]) => m >= 4).map(([c]) => c),
    atencao: lista.filter(([, m]) => m <= 2.5).map(([c]) => c),
  };
}

/** Checklist da visita: uma dica por problema relatado, sem repetir. */
export function checklistDaVisita(problemasRelatados: string[]) {
  const unicos = [...new Set(problemasRelatados)].filter((p): p is Problema => p in PROBLEMAS);
  return unicos.map((p) => ({ problema: p, rotulo: PROBLEMAS[p].rotulo, dica: PROBLEMAS[p].dica }));
}

/** Comparação: só aponta o melhor quando os dois têm, ou os dois não têm, nota oficial. */
export function compararNotas(a: number | null, b: number | null): "a" | "b" | "empate" | null {
  if ((a === null) !== (b === null)) return null;
  if (a === null || b === null || a === b) return a === null ? null : "empate";
  return a > b ? "a" : "b";
}
