/** Cada problema marcado gera uma dica no checklist da visita. */
export const PROBLEMAS = {
  infiltracao: { rotulo: "Infiltração ou mofo", dica: "Olhe tetos, cantos e atrás dos móveis. Cheire o ambiente." },
  barulho: { rotulo: "Barulho", dica: "Visite em horários diferentes, inclusive à noite." },
  pressao_agua: { rotulo: "Pouca pressão de água", dica: "Abra torneiras e chuveiro ao mesmo tempo." },
  eletrico: { rotulo: "Problema elétrico", dica: "Teste tomadas e interruptores e olhe o quadro de luz." },
  pragas: { rotulo: "Pragas", dica: "Procure sinais em armários, ralos e cozinha." },
  taxas_extras: { rotulo: "Taxas extras no condomínio", dica: "Peça o boleto do condomínio e a lista de taxas extras." },
  internet_sinal: { rotulo: "Internet ou sinal ruim", dica: "Teste o sinal do celular dentro do imóvel e pergunte quais provedores atendem." },
  alagamento: { rotulo: "Alagamento na rua", dica: "Pergunte aos vizinhos sobre dias de chuva forte." },
  caucao: { rotulo: "Caução difícil de reaver", dica: "Leia no contrato as regras de devolução da caução." },
} as const;

export type Problema = keyof typeof PROBLEMAS;
export const CHAVES_PROBLEMAS = Object.keys(PROBLEMAS) as [Problema, ...Problema[]];

export const ROTULOS_CRITERIOS: Record<string, string> = {
  conservacao: "Conservação do imóvel",
  vizinhanca: "Vizinhança",
  condominio: "Condomínio",
  silencio: "Silêncio",
  seguranca: "Segurança",
  localizacao: "Localização",
  proprietario: "Proprietário ou imobiliária",
  custo_beneficio: "Custo-benefício",
  transporte: "Transporte",
  comercio: "Comércio",
  saude: "Saúde",
  escolas: "Escolas",
  lazer: "Lazer",
  ruas_iluminacao: "Ruas e iluminação",
  saneamento: "Saneamento",
  agua_energia: "Água e energia",
  internet_celular: "Internet e celular",
};
