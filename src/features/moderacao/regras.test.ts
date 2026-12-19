import { describe, expect, it } from "vitest";
import { calcularAlertas, type AvaliacaoModeracao } from "./regras";

const agora = new Date("2026-12-18T00:00:00Z");
const av = (id: number, extra: Partial<AvaliacaoModeracao> = {}): AvaliacaoModeracao => ({
  id, imovelId: 1, autorId: `u${id}`, relato: `texto ${id}`, media: 3, verificada: false, publicadaEm: agora, ...extra,
});

describe("calcularAlertas (RN18)", () => {
  it("3 notas altas sem verificação no imóvel em 30 dias", () => {
    const r = calcularAlertas([1, 2, 3].map((i) => av(i, { media: 5 })), agora);
    expect(r.some((a) => a.tipo === "notas_altas_sem_verificacao" && a.avaliacaoIds.length === 3)).toBe(true);
  });
  it("2 notas altas não bastam", () => {
    const r = calcularAlertas([1, 2].map((i) => av(i, { media: 5 })), agora);
    expect(r.some((a) => a.tipo === "notas_altas_sem_verificacao")).toBe(false);
  });
  it("texto repetido no mesmo imóvel", () => {
    const r = calcularAlertas([av(1, { relato: "Ótimo!" }), av(2, { relato: "ótimo!" })], agora);
    expect(r.some((a) => a.tipo === "texto_repetido")).toBe(true);
  });
  it("conta com um único relato de nota alta", () => {
    expect(calcularAlertas([av(1, { media: 5 })], agora).map((a) => a.tipo)).toContain("conta_unica_nota_alta");
  });
  it("dados pessoais no texto", () => {
    expect(calcularAlertas([av(1, { relato: "ligue 11 91234-5678" })], agora).map((a) => a.tipo)).toContain("dados_pessoais");
  });
});
