import { sql } from "drizzle-orm";
import {
  boolean,
  char,
  check,
  date,
  index,
  int,
  mysqlEnum,
  mysqlTable,
  primaryKey,
  text,
  timestamp,
  tinyint,
  unique,
  varchar,
} from "drizzle-orm/mysql-core";
import { user } from "./auth";

const id = () => int("id").autoincrement().primaryKey();
const criadoEm = () => timestamp("criado_em").notNull().defaultNow();
const usuario = (coluna: string) => varchar(coluna, { length: 36 });

export const bairro = mysqlTable(
  "bairro",
  {
    id: id(),
    nome: varchar("nome", { length: 80 }).notNull(),
    slug: varchar("slug", { length: 80 }).notNull(),
    cidade: varchar("cidade", { length: 80 }).notNull(),
    cidadeSlug: varchar("cidade_slug", { length: 80 }).notNull(),
    uf: char("uf", { length: 2 }).notNull(),
  },
  (t) => [unique("bairro_unico").on(t.uf, t.cidadeSlug, t.slug)],
);

export const imovel = mysqlTable(
  "imovel",
  {
    id: id(),
    bairroId: int("bairro_id").notNull().references(() => bairro.id),
    tipo: mysqlEnum("tipo", ["condominio", "rua"]).notNull(),
    nome: varchar("nome", { length: 120 }).notNull(),
    // Nome normalizado: impede cadastrar o mesmo imóvel duas vezes no bairro.
    nomeSlug: varchar("nome_slug", { length: 120 }).notNull(),
    // Usado na URL pública.
    slug: varchar("slug", { length: 200 }).notNull().unique(),
    busca: varchar("busca", { length: 400 }).notNull(),
    criadoEm: criadoEm(),
  },
  (t) => [unique("imovel_unico").on(t.bairroId, t.nomeSlug)],
);

export const avaliacao = mysqlTable(
  "avaliacao",
  {
    id: id(),
    imovelId: int("imovel_id").notNull().references(() => imovel.id),
    autorId: usuario("autor_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    relato: varchar("relato", { length: 600 }).notNull().default(""),
    recomenda: mysqlEnum("recomenda", ["sim", "com_ressalvas", "nao"]).notNull(),
    saiuEm: date("saiu_em", { mode: "date" }),
    declarouSemVinculo: boolean("declarou_sem_vinculo").notNull(),
    situacao: mysqlEnum("situacao", ["publicada", "oculta"])
      .notNull()
      .default("publicada"),
    publicadaEm: timestamp("publicada_em").notNull().defaultNow(),
    atualizadaEm: timestamp("atualizada_em").notNull().defaultNow().onUpdateNow(),
  },
  (t) => [
    unique("avaliacao_unica").on(t.imovelId, t.autorId),
    index("avaliacao_recentes").on(t.situacao, t.publicadaEm),
  ],
);

const avaliacaoId = () =>
  int("avaliacao_id")
    .notNull()
    .references(() => avaliacao.id, { onDelete: "cascade" });

export const avaliacaoNota = mysqlTable(
  "avaliacao_nota",
  {
    avaliacaoId: avaliacaoId(),
    grupo: mysqlEnum("grupo", ["imovel", "bairro"]).notNull(),
    criterio: varchar("criterio", { length: 40 }).notNull(),
    nota: tinyint("nota").notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.avaliacaoId, t.grupo, t.criterio] }),
    check("nota_de_1_a_5", sql`${t.nota} between 1 and 5`),
  ],
);

export const avaliacaoProblema = mysqlTable(
  "avaliacao_problema",
  {
    avaliacaoId: avaliacaoId(),
    problema: varchar("problema", { length: 40 }).notNull(),
  },
  (t) => [primaryKey({ columns: [t.avaliacaoId, t.problema] })],
);

export const enderecoPrivado = mysqlTable("endereco_privado", {
  avaliacaoId: avaliacaoId().primaryKey(),
  numeroCifrado: varchar("numero_cifrado", { length: 255 }).notNull(),
});

export const verificacao = mysqlTable("verificacao", {
  avaliacaoId: avaliacaoId().primaryKey(),
  codigo: varchar("codigo", { length: 12 }).notNull().unique(),
  situacao: mysqlEnum("situacao", ["pendente", "aprovada", "recusada"])
    .notNull()
    .default("pendente"),
  decididaPor: usuario("decidida_por").references(() => user.id, {
    onDelete: "set null",
  }),
  decididaEm: timestamp("decidida_em"),
});

export const responsavelImovel = mysqlTable(
  "responsavel_imovel",
  {
    imovelId: int("imovel_id").notNull().references(() => imovel.id),
    usuarioId: usuario("usuario_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    situacao: mysqlEnum("situacao", ["pendente", "aprovado", "recusado"])
      .notNull()
      .default("pendente"),
    criadoEm: criadoEm(),
  },
  (t) => [primaryKey({ columns: [t.imovelId, t.usuarioId] })],
);

export const resposta = mysqlTable(
  "resposta",
  {
    id: id(),
    imovelId: int("imovel_id").notNull().references(() => imovel.id),
    autorId: usuario("autor_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    // Nulo quando é uma resposta geral.
    problema: varchar("problema", { length: 40 }),
    texto: varchar("texto", { length: 600 }).notNull(),
    situacao: mysqlEnum("situacao", ["publicada", "oculta"])
      .notNull()
      .default("publicada"),
    criadoEm: criadoEm(),
  },
  (t) => [index("resposta_imovel").on(t.imovelId, t.situacao)],
);

export const confirmacaoResolucao = mysqlTable(
  "confirmacao_resolucao",
  {
    respostaId: int("resposta_id")
      .notNull()
      .references(() => resposta.id, { onDelete: "cascade" }),
    avaliacaoId: avaliacaoId(),
    criadoEm: criadoEm(),
  },
  (t) => [primaryKey({ columns: [t.respostaId, t.avaliacaoId] })],
);

export const denuncia = mysqlTable(
  "denuncia",
  {
    id: id(),
    avaliacaoId: avaliacaoId(),
    autorId: usuario("autor_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    motivo: mysqlEnum("motivo", [
      "vinculo",
      "informacao_falsa",
      "dados_pessoais",
      "ofensa",
    ]).notNull(),
    situacao: mysqlEnum("situacao", ["aberta", "procedente", "improcedente"])
      .notNull()
      .default("aberta"),
    criadoEm: criadoEm(),
  },
  (t) => [
    unique("denuncia_unica").on(t.avaliacaoId, t.autorId),
    index("denuncia_fila").on(t.situacao, t.criadoEm),
  ],
);

export const registroModeracao = mysqlTable("registro_moderacao", {
  id: id(),
  moderadorId: usuario("moderador_id").references(() => user.id, {
    onDelete: "set null",
  }),
  acao: varchar("acao", { length: 40 }).notNull(),
  alvoTipo: varchar("alvo_tipo", { length: 40 }).notNull(),
  alvoId: varchar("alvo_id", { length: 36 }).notNull(),
  motivo: text("motivo").notNull(),
  criadoEm: criadoEm(),
});
