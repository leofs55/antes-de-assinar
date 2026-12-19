import { describe, expect, it } from "vitest";
import { calcularNota, type AvaliacaoParaNota } from "./regras";

const agora = new Date("2026-12-18T00:00:00Z");

const avaliacao = (
  nota: number,
  extra: Partial<AvaliacaoParaNota> = {},
): AvaliacaoParaNota => ({
  notas: Array(8).fill(nota),
  verificada: true,
  saiuEm: null,
  publicadaEm: agora,
  ...extra,
});

describe("calcularNota", () => {
  it("RN03: só moradores verificados entram na nota oficial", () => {
    const r = calcularNota([avaliacao(4), avaliacao(1, { verificada: false })], agora);
    expect(r.oficial).toBe(4);
    expect(r.provisoria).toBe(2.5);
  });

  it("RN04: vale até 24 meses depois da saída", () => {
    const noLimite = avaliacao(5, { saiuEm: new Date("2024-12-01T00:00:00Z") });
    const vencida = avaliacao(1, { saiuEm: new Date("2024-11-30T00:00:00Z") });
    expect(calcularNota([noLimite, vencida], agora).oficial).toBe(5);
  });

  it("RN05: sem verificada não há nota oficial", () => {
    const r = calcularNota([avaliacao(3, { verificada: false })], agora);
    expect(r.oficial).toBeNull();
    expect(r.provisoria).toBe(3);
  });

  it("imóvel sem avaliação não quebra", () => {
    expect(calcularNota([], agora)).toEqual({
      oficial: null,
      provisoria: null,
      verificadas: 0,
      total: 0,
    });
  });
});
