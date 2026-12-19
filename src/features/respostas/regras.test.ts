import { describe, expect, it } from "vitest";
import { calcularNota } from "../avaliacoes/regras";
import { podeConfirmar } from "./regras";

describe("respostas", () => {
  it("RN15: ninguém confirma a própria resposta", () => {
    expect(podeConfirmar({ usuarioId: "a", autorDaRespostaId: "a", moradorVerificado: true })).toBe(false);
  });
  it("RN15: exige morador verificado", () => {
    expect(podeConfirmar({ usuarioId: "a", autorDaRespostaId: "b", moradorVerificado: false })).toBe(false);
    expect(podeConfirmar({ usuarioId: "a", autorDaRespostaId: "b", moradorVerificado: true })).toBe(true);
  });
  it("RN14: resposta não muda a nota", () => {
    const agora = new Date("2026-12-18T00:00:00Z");
    const av = { notas: Array(8).fill(3), verificada: true, saiuEm: null, publicadaEm: agora };
    const comResposta = { ...av, resposta: "Já resolvemos tudo", resolvido: true };
    expect(calcularNota([comResposta], agora)).toEqual(calcularNota([av], agora));
  });
});
