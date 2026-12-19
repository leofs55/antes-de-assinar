import { randomBytes } from "node:crypto";
import { expect, it } from "vitest";
import { cifrar, decifrar } from "./cifra";

const chave = randomBytes(32).toString("base64");

it("RN10: cifra e decifra o número", () => {
  const c = cifrar("302", chave);
  expect(c).not.toContain("302");
  expect(decifrar(c, chave)).toBe("302");
});
