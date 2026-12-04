import { test, expect } from "@playwright/test";

test("mudança de contexto exige gerar novamente a copy", async ({ page }) => {
  await page.goto("/#/login");
  await page.getByRole("button", { name: "Entrar na demonstração" }).click();
  await page.goto("/#/app/copy");
  await page.getByRole("button", { name: "Criar copy", exact: true }).click();
  await expect(page.getByLabel("Copy editável")).toBeVisible();
  await page.getByLabel("Oferta", { exact: true }).fill("Visita gratuita em dezembro");
  await expect(page.getByRole("button", { name: "Salvar copy", exact: true })).toHaveCount(0);
  await page.getByRole("button", { name: "Criar copy", exact: true }).click();
  await expect(page.getByLabel("Copy editável")).toContainText("Visita gratuita em dezembro");
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: "test-results/audit-copy.png", fullPage: true });
});

test("ações auxiliares, busca, prompt e exemplo de risco funcionam", async ({ page }) => {
  await page.goto("/#/login");
  await page.getByRole("button", { name: "Entrar na demonstração" }).click();
  await page.getByLabel("Buscar lead").fill("Pessoa fictícia 01");
  await expect(page.getByLabel("Etapa de Pessoa fictícia 01")).toBeVisible();
  await expect(page.getByLabel("Etapa de Pessoa fictícia 02")).toHaveCount(0);
  await page.goto("/#/app/copy");
  await page.getByRole("button", { name: "Montar prompt estruturado" }).click();
  await expect(page.getByLabel("Prompt / direção criativa")).toHaveValue(/Curso: Ensino médio/);
  await page.getByRole("button", { name: "Editar como nova versão" }).first().click();
  await expect(page.getByLabel("Copy editável")).toBeVisible();
  await page.getByRole("button", { name: "Salvar copy", exact: true }).click();
  await expect(page.getByRole("button", { name: "Copy salva", exact: true })).toBeDisabled();
  await page.goto("/#/app/auditoria?campaign=campaign-0");
  await page.getByText("Inspecionar copy vinculada", { exact: true }).click();
  await expect(page.locator("details[open] .result-text")).toBeVisible();
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Carregar exemplo de risco" }).click();
  await page.getByRole("button", { name: "Executar auditoria" }).click();
  await expect(page.getByText("Parecer desfavorável", { exact: true })).toBeVisible();
  page.once("dialog", (dialog) => dialog.dismiss());
  await page.getByRole("button", { name: "Restaurar demonstração", exact: true }).click();
  await expect(page.getByText("Parecer desfavorável", { exact: true })).toBeVisible();
});

test("edição preserva histórico e conexões pausam campanhas", async ({ page }) => {
  await page.goto("/#/login");
  await page.getByRole("button", { name: "Entrar na demonstração" }).click();
  await page.goto("/#/app/campanhas?campaign=campaign-0");
  for (const label of ["Instituição", "Canal", "Tipo de tráfego"])
    await expect(page.getByLabel(label, { exact: true })).toBeDisabled();
  await page.getByRole("button", { name: "Desconectar Meta", exact: true }).click();
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("wilker-studio:v1")!));
  expect(saved.campaigns.find((c: { id: string }) => c.id === "campaign-0").status).toBe("Pausada");
  await page.getByRole("button", { name: "Conectar Meta", exact: true }).click();
  await page.screenshot({ path: "test-results/audit-history.png", fullPage: true });
  await page.getByRole("button", { name: "Nova campanha", exact: true }).click();
  for (const label of ["Instituição", "Canal", "Tipo de tráfego"])
    await expect(page.getByLabel(label, { exact: true })).toBeEnabled();
});

test("prévia mantém proporção e conteúdo dentro da peça com textos longos", async ({ page }) => {
  await page.goto("/#/login");
  await page.getByRole("button", { name: "Entrar na demonstração" }).click();
  await page.goto("/#/app/copy");
  await page.getByLabel("Oferta", { exact: true }).fill("Conheça nossa formação profissional e participe de uma visita guiada para conversar com os professores, conhecer os laboratórios e planejar seu futuro.");
  await page.getByRole("button", { name: "Criar copy", exact: true }).click();
  await page.getByRole("button", { name: "Salvar copy", exact: true }).click();
  await page.getByRole("button", { name: "Criar mídia com esta copy" }).click();
  await page.getByLabel("Título da peça").fill("Uma formação completa para transformar seu futuro profissional com conhecimento, prática e confiança");
  for (const width of [375, 768, 1440]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.getByRole("button", { name: "Criar prévia", exact: true }).click();
    await expect(page.locator(".creative")).toBeVisible();
    const bounds = await page.locator(".creative").evaluate((el) => {
      const rect = el.getBoundingClientRect();
      const footer = el.querySelector(".creative-footer")!.getBoundingClientRect();
      return { ratio: rect.width / rect.height, contained: footer.bottom <= rect.bottom };
    });
    await page.locator(".creative").screenshot({ path: `test-results/audit-media-${width}.png` });
    expect(bounds.contained).toBe(true);
    expect(bounds.ratio).toBeCloseTo(1, 1);
  }
});
