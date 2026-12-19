import { execFileSync } from "node:child_process";
import { expect, test, type Browser, type Page } from "@playwright/test";

// Exigem MySQL e Mailpit no ar (docker compose up -d) e `npm run db:migrate`.
const SENHA = "senha-de-teste-123";
const rodada = Date.now();
const email = (n: string) => `${n}-${rodada}@teste.local`;
const slug = `e2e-residencial-${rodada}-centro-e2e-cidade-e2e-xx`;
const CRITERIOS = ["Conservação do imóvel", "Vizinhança", "Condomínio", "Silêncio", "Segurança", "Localização", "Proprietário ou imobiliária", "Custo-benefício"];

const sql = (q: string) =>
  execFileSync("docker", ["exec", "antes-de-assinar-mysql-1", "mysql", "-uroot", "-proot_local", "antes_de_assinar", "-e", q]);

async function linkDoEmail(para: string) {
  for (let i = 0; i < 20; i++) {
    const busca = await (await fetch(`http://127.0.0.1:8025/api/v1/search?query=${encodeURIComponent(`to:${para}`)}`)).json();
    if (busca.messages?.length) {
      const msg = await (await fetch(`http://127.0.0.1:8025/api/v1/message/${busca.messages[0].ID}`)).json();
      return /https?:\/\/\S+/.exec(msg.Text)![0];
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`sem e-mail para ${para}`);
}

async function novaPessoa(browser: Browser, nome: string, admin = false): Promise<Page> {
  const page = await (await browser.newContext()).newPage();
  const e = email(nome);
  await page.goto("/cadastro");
  await page.getByLabel("Nome").fill(nome);
  await page.getByLabel("E-mail").fill(e);
  await page.getByLabel("Senha").fill(SENHA);
  await page.getByRole("button", { name: "Criar conta" }).click();
  await expect(page.getByRole("status")).toContainText("Enviamos um link");
  await page.goto(await linkDoEmail(e));
  if (admin) sql(`UPDATE user SET papel='admin' WHERE email='${e}'`);
  await page.goto("/entrar");
  await page.getByLabel("E-mail").fill(e);
  await page.getByLabel("Senha").fill(SENHA);
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page.getByRole("button", { name: "Sair" })).toBeVisible();
  return page;
}

test("buscar e ler: a busca da home leva à lista", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.getByLabel("Buscar imóvel, bairro ou cidade").fill("centro");
  await page.getByRole("button", { name: "Buscar" }).click();
  await expect(page).toHaveURL(/\/imoveis\?q=centro/);
});

test("conta comum não abre /moderacao", async ({ browser }) => {
  const comum = await novaPessoa(browser, "comum");
  expect((await comum.goto("/moderacao"))?.status()).toBe(404);
  const anonimo = await (await browser.newContext()).newPage();
  await anonimo.goto("/moderacao");
  await expect(anonimo).toHaveURL(/\/entrar/);
});

test("fluxos: avaliar, verificar, denunciar, ocultar, responder e confirmar", async ({ browser }) => {
  test.setTimeout(180_000);
  const autor = await novaPessoa(browser, "autor");
  const admin = await novaPessoa(browser, "admin", true);

  // 1. Cadastrar e avaliar
  await autor.goto("/avaliar");
  await autor.getByLabel("Nome do prédio, condomínio ou rua").fill(`E2E Residencial ${rodada}`);
  await autor.getByLabel("Bairro").fill("Centro E2E");
  await autor.getByLabel("Cidade").fill("Cidade E2E");
  await autor.getByLabel("Estado (sigla)").fill("XX");
  await autor.getByLabel("Número da casa ou do apartamento").fill("12");
  for (const c of CRITERIOS) await autor.getByRole("group", { name: c, exact: true }).getByText("4", { exact: true }).click();
  await autor.getByLabel("Barulho").check();
  await autor.getByLabel("Você recomenda este imóvel?").selectOption("sim");
  await autor.getByLabel("Conte como foi morar lá").fill("Relato de teste e2e.");
  await autor.getByLabel(/Declaro que morei/).check();
  await autor.getByRole("button", { name: "Publicar avaliação" }).click();
  await expect(autor.getByRole("heading", { name: "Avaliação publicada" })).toBeVisible();
  const codigo = (await autor.locator("p.tracking-widest").textContent())!.trim();

  await admin.goto(`/imoveis/${slug}`);
  await expect(admin.getByText("média provisória")).toBeVisible();
  await expect(admin.getByText("Relato de teste e2e.")).toBeVisible();
  await expect(admin.content()).resolves.not.toContain("nº 12");

  // 2. Verificar
  await admin.goto(`/moderacao?codigo=${codigo}`);
  await expect(admin.getByText("nº 12")).toBeVisible();
  await admin.getByPlaceholder("Motivo (obrigatório)").fill("comprovante conferido");
  await admin.getByRole("button", { name: "Aprovar" }).click();
  await expect(admin.getByText("nº 12")).toHaveCount(0); // saiu da fila
  await admin.goto(`/imoveis/${slug}`);
  await expect(admin.getByText("média provisória")).toHaveCount(0);
  await expect(admin.getByText("★ 4,0 de")).toBeVisible();

  // 3. Responder e confirmar (RN15)
  const dono = await novaPessoa(browser, "dono");
  await dono.goto(`/imoveis/${slug}/responder`);
  await dono.getByRole("button", { name: "Pedir para ser responsável" }).click();
  await expect(dono.getByText("Pedido enviado")).toBeVisible();
  await admin.goto("/moderacao");
  await admin.getByPlaceholder("Motivo (obrigatório)").last().fill("é o dono");
  await admin.getByRole("button", { name: "Aprovar" }).last().click();
  await expect(admin.getByText("quer responder por")).toHaveCount(0);
  await dono.goto(`/imoveis/${slug}/responder`);
  await dono.getByLabel("Resposta").fill("Barulho corrigido com nova vedação.");
  await dono.getByRole("button", { name: "Publicar resposta" }).click();
  await expect(dono.getByText("Resposta publicada.")).toBeVisible();
  await dono.goto(`/imoveis/${slug}`);
  await dono.getByRole("button", { name: "Confirmo: foi resolvido" }).click();
  await expect(dono.getByText("Só moradores verificados")).toBeVisible();
  await autor.goto(`/imoveis/${slug}`);
  await autor.getByRole("button", { name: "Confirmo: foi resolvido" }).click();
  await expect(autor.getByText("Confirmado.")).toBeVisible();
  await autor.reload();
  await expect(autor.getByText("✔ Problema resolvido")).toBeVisible();

  // 4. Denunciar e ocultar (RN16, RN17)
  const leitor = await novaPessoa(browser, "leitor");
  await leitor.goto(`/imoveis/${slug}`);
  await leitor.getByLabel("Motivo da denúncia").selectOption("ofensa");
  await expect(leitor.getByText("Denúncia enviada")).toBeVisible();
  await admin.goto("/moderacao");
  await expect(admin.getByText("1 denúncia(s)")).toBeVisible();
  await admin.getByPlaceholder("Motivo (obrigatório)").nth(1).fill("ofensivo");
  await admin.getByRole("button", { name: "Ocultar" }).click();
  await expect(admin.getByText("Feito.")).toBeVisible();
  await leitor.goto(`/imoveis/${slug}`);
  await expect(leitor.getByText("Relato de teste e2e.")).toHaveCount(0);
  await expect(leitor.getByText("Este imóvel ainda não tem avaliações")).toBeVisible();
});
