/** RN15: só morador verificado do imóvel confirma, e nunca a própria resposta. */
export function podeConfirmar(p: { usuarioId: string; autorDaRespostaId: string; moradorVerificado: boolean }) {
  return p.moradorVerificado && p.usuarioId !== p.autorDaRespostaId;
}
