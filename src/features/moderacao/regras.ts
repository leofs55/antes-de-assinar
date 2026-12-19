import { temDadosPessoais } from "../avaliacoes/texto";

export type AvaliacaoModeracao = {
  id: number; imovelId: number; autorId: string; relato: string;
  media: number; verificada: boolean; publicadaEm: Date;
};
export type Alerta = {
  tipo: "notas_altas_sem_verificacao" | "texto_repetido" | "conta_unica_nota_alta" | "dados_pessoais";
  avaliacaoIds: number[];
};

const NOTA_ALTA = 4.5;
const DIAS = 30;

/** RN18. Receba só avaliações visíveis. */
export function calcularAlertas(avs: AvaliacaoModeracao[], agora: Date): Alerta[] {
  const alertas: Alerta[] = [];
  const grupos = <K>(chave: (a: AvaliacaoModeracao) => K, lista = avs) => {
    const m = new Map<K, AvaliacaoModeracao[]>();
    for (const a of lista) m.set(chave(a), [...(m.get(chave(a)) ?? []), a]);
    return [...m.values()];
  };

  const recentes = avs.filter((a) => !a.verificada && a.media >= NOTA_ALTA && +agora - +a.publicadaEm <= DIAS * 864e5);
  for (const g of grupos((a) => a.imovelId, recentes)) {
    if (g.length >= 3) alertas.push({ tipo: "notas_altas_sem_verificacao", avaliacaoIds: g.map((a) => a.id) });
  }
  const comTexto = avs.filter((a) => a.relato.trim());
  for (const g of grupos((a) => `${a.imovelId}|${a.relato.trim().toLowerCase()}`, comTexto)) {
    if (g.length >= 2) alertas.push({ tipo: "texto_repetido", avaliacaoIds: g.map((a) => a.id) });
  }
  for (const g of grupos((a) => a.autorId)) {
    if (g.length === 1 && g[0].media >= NOTA_ALTA) alertas.push({ tipo: "conta_unica_nota_alta", avaliacaoIds: [g[0].id] });
  }
  for (const a of comTexto) {
    if (temDadosPessoais(a.relato)) alertas.push({ tipo: "dados_pessoais", avaliacaoIds: [a.id] });
  }
  return alertas;
}
