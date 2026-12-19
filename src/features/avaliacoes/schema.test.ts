import { describe, expect, it } from "vitest";
import { avaliarSchema } from "./schema";
import { CRITERIOS_IMOVEL } from "./regras";

const base = {
  nome: "Edifício Aurora", tipo: "condominio", bairro: "Centro", cidade: "Curitiba", uf: "pr",
  numero: "12", notas: Object.fromEntries(CRITERIOS_IMOVEL.map((c) => [c, 4])), notasBairro: {},
  problemas: [], recomenda: "sim", relato: "Bom lugar.", declarouSemVinculo: true,
};

describe("avaliarSchema", () => {
  it("aceita avaliação válida e normaliza a UF", () => {
    const r = avaliarSchema.safeParse(base);
    expect(r.success && r.data.uf).toBe("PR");
  });
  it("RN01: exige as 8 notas", () => {
    expect(avaliarSchema.safeParse({ ...base, notas: { conservacao: 4 } }).success).toBe(false);
  });
  it("RN09: exige a declaração", () => {
    expect(avaliarSchema.safeParse({ ...base, declarouSemVinculo: false }).success).toBe(false);
  });
  it("RN11: rejeita telefone e texto longo", () => {
    expect(avaliarSchema.safeParse({ ...base, relato: "ligue 11 91234-5678" }).success).toBe(false);
    expect(avaliarSchema.safeParse({ ...base, relato: "a".repeat(601) }).success).toBe(false);
  });
});
