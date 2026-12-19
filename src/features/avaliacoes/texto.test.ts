import { describe, expect, it } from "vitest";
import { temDadosPessoais } from "./texto";

describe("temDadosPessoais (RN11)", () => {
  it.each([
    "me ligue (11) 91234-5678",
    "falar com joao@email.com",
    "veja www.site.com.br",
    "morei no apto 302",
    "casa nº 45",
  ])("detecta: %s", (t) => expect(temDadosPessoais(t)).toBe(true));

  it("aceita relato limpo", () => {
    expect(temDadosPessoais("Prédio silencioso, mas com infiltração no inverno.")).toBe(false);
  });
});
