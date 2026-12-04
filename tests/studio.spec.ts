import { test, expect } from "@playwright/test";
test("Home, login e navegação responsiva", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await expect(
    page.getByRole("heading", { name: /O próximo capítulo/ }),
  ).toBeVisible();
  for (const width of [375, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 1000 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBeTruthy();
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({
      path: `test-results/home-${width}.png`,
      fullPage: true,
    });
  }
  await page.getByRole("link", { name: "Entrar no Studio" }).click();
  await page.getByRole("button", { name: "Entrar na demonstração" }).click();
  await expect(
    page.getByRole("heading", { name: "CRM e inteligência" }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "CRM e inteligência" }),
  ).toBeVisible();
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({
    path: "test-results/base-desktop.png",
    fullPage: true,
  });
  await page.getByRole("button", { name: "Sair", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Entrar na demonstração" }),
  ).toBeVisible();
  expect(errors).toEqual([]);
});
test("Proposta comercial, funil e filtros persistem", async ({ page }) => {
  await page.goto("/");
  await page
    .getByLabel("Instituição", { exact: true })
    .fill("Escola de demonstração");
  await page
    .getByRole("button", { name: "Solicitar proposta", exact: true })
    .click();
  await expect(
    page.getByText("Proposta registrada no CRM demonstrativo."),
  ).toBeVisible();
  await page.getByRole("link", { name: "Entrar no Studio" }).click();
  await page.getByRole("button", { name: "Entrar na demonstração" }).click();
  await expect(
    page.getByText("Escola de demonstração", { exact: true }),
  ).toBeVisible();
  await page
    .getByLabel("Etapa de Pessoa fictícia 01")
    .selectOption("Matriculado");
  await page.reload();
  await expect(page.getByLabel("Etapa de Pessoa fictícia 01")).toHaveValue(
    "Matriculado",
  );
  await page.getByLabel("Instituição", { exact: true }).selectOption("school");
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({
    path: "test-results/crm-desktop.png",
    fullPage: true,
  });
  await page.setViewportSize({ width: 375, height: 900 });
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({
    path: "test-results/crm-mobile.png",
    fullPage: true,
  });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBeTruthy();
});
test("Copy e mídia mantêm contexto e geram versões", async ({ page }) => {
  await page.goto("/#/login");
  await page.getByRole("button", { name: "Entrar na demonstração" }).click();
  await page
    .getByRole("button", { name: "Criar campanha com esta recomendação" })
    .click();
  await page.getByLabel("Título interno").fill("Campanha de teste integrada");
  await page.getByLabel("Tipo de texto").selectOption("Roteiro para Reels");
  await page
    .getByLabel("Oferta", { exact: true })
    .fill("Visita guiada à instituição");
  await page.getByRole("button", { name: "Criar copy", exact: true }).click();
  await expect(page.getByLabel("Copy editável")).toContainText("Cena 3");
  await page.getByRole("button", { name: "Salvar copy", exact: true }).click();
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({
    path: "test-results/copy-desktop.png",
    fullPage: true,
  });
  await page.getByRole("button", { name: "Criar mídia com esta copy" }).click();
  await expect(page.getByLabel("Título da peça")).toHaveValue(
    "Campanha de teste integrada",
  );
  await page.getByLabel("Tipo de mídia").selectOption("Vídeo");
  await page.getByLabel("Formato", { exact: true }).selectOption("9:16");
  await page.getByRole("button", { name: "Criar prévia", exact: true }).click();
  await page.getByRole("button", { name: "Reproduzir prévia" }).click();
  await expect(
    page.getByRole("button", { name: "Pausar prévia" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Pausar prévia" }).click();
  await page
    .getByRole("button", { name: "Salvar criativo", exact: true })
    .click();
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({
    path: "test-results/media-desktop.png",
    fullPage: true,
  });
  await page.setViewportSize({ width: 375, height: 900 });
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({
    path: "test-results/media-mobile.png",
    fullPage: true,
  });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBeTruthy();
  await page.reload();
  await expect(
    page
      .getByRole("heading", {
        name: "Campanha de teste integrada",
        exact: true,
      })
      .last(),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Abrir como nova peça" })
    .first()
    .click();
  await page
    .getByRole("button", { name: "Salvar criativo", exact: true })
    .click();
  await page.getByRole("button", { name: "Usar em campanha" }).click();
  await expect(page.getByLabel("Nome da campanha")).toHaveValue(
    "Campanha de teste integrada",
  );
  await expect(
    page.getByLabel("Copy vinculada").locator("option:checked"),
  ).toHaveText("Campanha de teste integrada");
  await page
    .getByRole("button", { name: "Salvar campanha", exact: true })
    .click();
  await expect(
    page.getByRole("link", { name: "Auditar esta campanha" }),
  ).toBeVisible();
});
test("Campanha é bloqueada, corrigida, ativada e invalida ao editar", async ({
  page,
}) => {
  await page.goto("/#/login");
  await page.getByRole("button", { name: "Entrar na demonstração" }).click();
  await page.goto("/#/app/campanhas");
  await page.getByLabel("Nome da campanha").fill("Matrículas teste completo");
  await page.getByLabel("Tipo de tráfego").selectOption("Pago");
  await page.getByLabel("Orçamento total (R$)").fill("300");
  await page
    .getByRole("button", { name: "Salvar campanha", exact: true })
    .click();
  const card = page
    .locator("article")
    .filter({
      has: page.getByRole("heading", {
        name: "Matrículas teste completo",
        exact: true,
      }),
    });
  await expect(
    card.getByRole("button", { name: "Ativar", exact: true }),
  ).toBeDisabled();
  await page.getByRole("link", { name: "Auditar esta campanha" }).click();
  await page.getByRole("checkbox", { name: /Registro meu aceite/ }).check();
  await page.getByRole("button", { name: "Executar auditoria" }).click();
  await expect(
    page.getByText("Parecer desfavorável", { exact: true }),
  ).toBeVisible();
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({
    path: "test-results/audit-rejected.png",
    fullPage: true,
  });
  for (const checkbox of await page.getByRole("checkbox").all())
    await checkbox.check();
  await page.getByRole("button", { name: "Executar auditoria" }).click();
  await expect(
    page.getByText("Parecer favorável", { exact: true }),
  ).toBeVisible();
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({
    path: "test-results/audit-approved.png",
    fullPage: true,
  });
  await page.getByRole("link", { name: "Voltar ao gestor" }).click();
  await card.getByRole("button", { name: "Ativar", exact: true }).click();
  await expect(card.getByText("Ativa", { exact: true })).toBeVisible();
  await card.getByRole("button", { name: "Simular resultados" }).click();
  await expect(card.getByText("3 leads / 1 matrículas")).toBeVisible();
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({
    path: "test-results/campaigns-desktop.png",
    fullPage: true,
  });
  await page.getByLabel("Nome da campanha").fill("Matrículas teste revisado");
  await page
    .getByRole("button", { name: "Salvar campanha", exact: true })
    .click();
  const revised = page
    .locator("article")
    .filter({
      has: page.getByRole("heading", {
        name: "Matrículas teste revisado",
        exact: true,
      }),
    });
  await expect(revised.getByText("Pausada", { exact: true })).toBeVisible();
  await expect(
    revised.getByRole("button", { name: "Ativar", exact: true }),
  ).toBeDisabled();
  await page.reload();
  await expect(revised.getByText("Pausada", { exact: true })).toBeVisible();
  await page.setViewportSize({ width: 375, height: 900 });
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({
    path: "test-results/campaigns-mobile.png",
    fullPage: true,
  });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBeTruthy();
});
test("Armazenamento corrompido exige restauração explícita", async ({
  page,
}) => {
  await page.addInitScript(() => {
    if (!sessionStorage.getItem("corruption-tested")) {
      localStorage.setItem("wilker-studio:v1", "{invalid");
      sessionStorage.setItem("corruption-tested", "yes");
    }
  });
  await page.goto("/");
  await expect(page.getByRole("alert")).toContainText("modo de leitura");
  expect(
    await page.evaluate(() => localStorage.getItem("wilker-studio:v1")),
  ).toBe("{invalid");
  page.once("dialog", (dialog) => dialog.accept());
  await page
    .getByRole("button", { name: "Restaurar demonstração", exact: true })
    .first()
    .click();
  await expect(page.getByRole("alert")).toHaveCount(0);
  expect(
    await page.evaluate(
      () => JSON.parse(localStorage.getItem("wilker-studio:v1")!).version,
    ),
  ).toBe(1);
});
test("Falha de gravação não anuncia sucesso nem altera o funil", async ({
  page,
}) => {
  await page.goto("/#/login");
  await page.getByRole("button", { name: "Entrar na demonstração" }).click();
  await page.evaluate(() => {
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (key === "wilker-studio:v1")
        throw new DOMException("Quota exceeded", "QuotaExceededError");
      return original.call(this, key, value);
    };
  });
  await page
    .getByLabel("Etapa de Pessoa fictícia 01")
    .selectOption("Matriculado");
  await expect(page.getByRole("alert")).toContainText(
    "Não foi possível salvar",
  );
  await expect(page.getByLabel("Etapa de Pessoa fictícia 01")).toHaveValue(
    "Novo",
  );
  await expect(
    page.getByText("Etapa salva. Indicadores atualizados."),
  ).toHaveCount(0);
});
test("Todas as telas responsivas, com labels e sem erros de execução", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/#/login");
  await page.getByRole("button", { name: "Entrar na demonstração" }).click();
  for (const route of ["crm", "copy", "midia", "campanhas", "auditoria"]) {
    for (const width of [375, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 1000 });
      await page.goto(`/#/app/${route}`);
      await page.waitForLoadState("networkidle");
      await expect(page.locator("h1")).toBeVisible();
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        `${route} ${width}`,
      ).toBeTruthy();
      expect(
        await page
          .locator("input,select,textarea")
          .evaluateAll((nodes) =>
            nodes.every(
              (n) =>
                !!n.getAttribute("aria-label") ||
                (n as HTMLInputElement).labels!.length > 0,
            ),
          ),
      ).toBeTruthy();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({
        path: `test-results/final-${route}-${width}.png`,
        fullPage: true,
      });
    }
  }
  await page.setViewportSize({ width: 375, height: 900 });
  await page.getByRole("button", { name: "Alternar menu" }).click();
  await expect(
    page.getByRole("link", { name: "CRM e inteligência", exact: true }),
  ).toBeVisible();
  await page
    .getByRole("link", { name: "CRM e inteligência", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "CRM e inteligência" }),
  ).toBeVisible();
  expect(errors).toEqual([]);
});
