// Dados FICTÍCIOS só para desenvolvimento. Nunca rode em produção.
import "dotenv/config";
import mysql from "mysql2/promise";

if (process.env.NODE_ENV === "production") throw new Error("seed não roda em produção");
const c = await mysql.createConnection(process.env.DATABASE_URL);
await c.query("INSERT IGNORE INTO bairro (nome, slug, cidade, cidade_slug, uf) VALUES ('Centro (fictício)', 'centro-ficticio', 'Cidade Exemplo', 'cidade-exemplo', 'XX')");
const [[b]] = await c.query("SELECT id FROM bairro WHERE slug = 'centro-ficticio'");
for (let i = 1; i <= 20; i++) {
  await c.query(
    "INSERT IGNORE INTO imovel (bairro_id, tipo, nome, nome_slug, slug, busca) VALUES (?, 'condominio', ?, ?, ?, ?)",
    [b.id, `Edifício Fictício ${i}`, `edificio-ficticio-${i}`, `edificio-ficticio-${i}-centro-ficticio-cidade-exemplo-xx`, `Edifício Fictício ${i} Centro (fictício) Cidade Exemplo`],
  );
}
console.log("seed fictício aplicado (sem avaliações: elas exigem usuários reais de teste)");
await c.end();
