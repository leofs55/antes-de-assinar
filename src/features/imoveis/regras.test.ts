import { describe, expect, it } from "vitest";
import { analisarCriterios, checklistDaVisita, compararNotas } from "./regras";

describe("imoveis/regras", () => {
  it("separa pontos bons e de atenção", () => {
    expect(analisarCriterios({ silencio: 4.5, seguranca: 2.5, condominio: 3 })).toEqual({
      bons: ["silencio"], atencao: ["seguranca"],
    });
  });
  it("checklist sem repetir e ignorando desconhecidos", () => {
    expect(checklistDaVisita(["barulho", "barulho", "xyz"]).map((c) => c.problema)).toEqual(["barulho"]);
  });
  it("comparar: só aponta o melhor com a mesma situação de verificação", () => {
    expect(compararNotas(4, 3)).toBe("a");
    expect(compararNotas(3, 4)).toBe("b");
    expect(compararNotas(4, 4)).toBe("empate");
    expect(compararNotas(4, null)).toBeNull();
    expect(compararNotas(null, null)).toBeNull();
  });
});
