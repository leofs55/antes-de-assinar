export const CRITERIOS_IMOVEL = [
  "conservacao",
  "vizinhanca",
  "condominio",
  "silencio",
  "seguranca",
  "localizacao",
  "proprietario",
  "custo_beneficio",
] as const;

export const CRITERIOS_BAIRRO = [
  "transporte",
  "comercio",
  "saude",
  "escolas",
  "lazer",
  "ruas_iluminacao",
  "saneamento",
  "agua_energia",
  "internet_celular",
] as const;

const PRAZO_EM_MESES = 24;

export type AvaliacaoParaNota = {
  notas: number[];
  verificada: boolean;
  saiuEm: Date | null;
  publicadaEm: Date;
};

const media = (valores: number[]) =>
  valores.reduce((soma, v) => soma + v, 0) / valores.length;

/** RN04: conta meses de calendário desde a saída ou, sem ela, desde a publicação. */
export function foraDoPrazo(a: AvaliacaoParaNota, agora: Date): boolean {
  const base = a.saiuEm ?? a.publicadaEm;
  const meses =
    (agora.getUTCFullYear() - base.getUTCFullYear()) * 12 +
    agora.getUTCMonth() -
    base.getUTCMonth();
  return meses > PRAZO_EM_MESES;
}

/** RN02, RN03 e RN05. Receba só avaliações visíveis (RN17). */
export function calcularNota(avaliacoes: AvaliacaoParaNota[], agora: Date) {
  const mediaDe = (lista: AvaliacaoParaNota[]) =>
    lista.length ? media(lista.map((a) => media(a.notas))) : null;

  const validas = avaliacoes.filter((a) => a.verificada && !foraDoPrazo(a, agora));

  return {
    oficial: mediaDe(validas),
    provisoria: mediaDe(avaliacoes),
    verificadas: validas.length,
    total: avaliacoes.length,
  };
}
