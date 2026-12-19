import { z } from "zod";
import { CHAVES_PROBLEMAS } from "./problemas";
import { CRITERIOS_BAIRRO, CRITERIOS_IMOVEL } from "./regras";
import { temDadosPessoais } from "./texto";

const nota = z.number().int().min(1).max(5);

/** Usado no formulário e na action: a mesma regra nos dois lados. */
export const avaliarSchema = z.object({
  nome: z.string().trim().min(3, "Informe o nome do prédio, condomínio ou rua.").max(120),
  tipo: z.enum(["condominio", "rua"]),
  bairro: z.string().trim().min(2, "Informe o bairro.").max(80),
  cidade: z.string().trim().min(2, "Informe a cidade.").max(80),
  uf: z.string().trim().length(2, "Use a sigla do estado.").toUpperCase(),
  numero: z.string().trim().min(1, "Informe o número.").max(10),
  notas: z.record(z.enum(CRITERIOS_IMOVEL), nota, { error: "Dê nota a todos os critérios." }),
  notasBairro: z.partialRecord(z.enum(CRITERIOS_BAIRRO), nota),
  problemas: z.array(z.enum(CHAVES_PROBLEMAS)),
  recomenda: z.enum(["sim", "com_ressalvas", "nao"], { error: "Diga se recomenda." }),
  relato: z
    .string()
    .trim()
    .max(600, "Máximo de 600 caracteres.")
    .refine((t) => !temDadosPessoais(t), "Retire telefone, e-mail, link ou número do imóvel do texto."),
  saiuEm: z.iso.date().optional(),
  declarouSemVinculo: z.literal(true, { error: "Confirme a declaração." }),
});

export type AvaliarEntrada = z.infer<typeof avaliarSchema>;
