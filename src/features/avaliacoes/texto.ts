const PADROES = [
  /https?:\/\/|www\.|\b[a-z0-9-]+\.(com|net|org|br|io)\b/i, // link
  /[^\s@]+@[^\s@]+\.[^\s@]+/, // e-mail
  /(?:\+?55\s?)?\(?\d{2}\)?[\s.-]?9?\d{4}[\s.-]?\d{4}/, // telefone
  /\b(apto?\.?|apartamento|ap\.?|casa|bloco|unidade)\s*n?[ºo°.]?\s*\d+/i, // número do imóvel
];

/** RN11: true quando o texto traz telefone, e-mail, link ou número do imóvel. */
export function temDadosPessoais(texto: string): boolean {
  return PADROES.some((p) => p.test(texto));
}
