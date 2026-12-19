import { expect, it } from "vitest";
import { slugify } from "./slug";

it("remove acentos e símbolos", () => {
  expect(slugify("  Jardim América / SP ")).toBe("jardim-america-sp");
});
