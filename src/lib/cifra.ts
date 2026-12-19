import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

/** RN10: AES-256-GCM. Formato salvo: iv.tag.dados, em base64. */
export function cifrar(texto: string, chave: string): string {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", Buffer.from(chave, "base64"), iv);
  const dados = Buffer.concat([c.update(texto, "utf8"), c.final()]);
  return [iv, c.getAuthTag(), dados].map((b) => b.toString("base64")).join(".");
}

export function decifrar(valor: string, chave: string): string {
  const [iv, tag, dados] = valor.split(".").map((p) => Buffer.from(p, "base64"));
  const d = createDecipheriv("aes-256-gcm", Buffer.from(chave, "base64"), iv);
  d.setAuthTag(tag);
  return Buffer.concat([d.update(dados), d.final()]).toString("utf8");
}
