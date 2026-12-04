import { expect, it } from "vitest";
import { seed } from "./domain";
import { buildPrompt, generateCopy } from "./generation";
it("gera formatos distintos com oferta, contexto e prompt", () => {
  const c = seed().copies[0];
  const ad = generateCopy(
    { ...c, prompt: "Tom acolhedor", price: "R$ 500" },
    "Escola Exemplo",
  );
  expect(ad).toContain("Escola Exemplo");
  expect(ad).toContain("R$ 500");
  expect(ad).toContain("Tom acolhedor");
  expect(
    generateCopy({ ...c, type: "Roteiro para Reels" }, "Escola"),
  ).toContain("Cena 3");
  expect(generateCopy({ ...c, type: "Post orgânico" }, "Escola")).toContain(
    "#Educação",
  );
  expect(buildPrompt(c, "Escola")).toContain(c.course);
});
