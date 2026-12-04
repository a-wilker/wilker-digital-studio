import { it, expect } from "vitest";
import { seed, safeChecks } from "./domain";
import {
  activationIssues,
  auditCampaign,
  connectChannel,
  evaluateCampaign,
  saveCampaign,
  simulate,
  toggleCampaign,
} from "./campaignRules";
it("preserva atribuição de resultados ao editar campanhas", () => {
  const s = seed();
  const c = s.campaigns[0];
  for (const change of [{ institutionId: "college" }, { channel: "Google" as const }, { traffic: "Pago" as const }])
    expect(() => saveCampaign(s, { ...c, ...change })).toThrow("histórico");
  expect(saveCampaign(s, { ...c, name: "Título revisado" }).campaigns[0].name).toBe("Título revisado");
  const draft = s.campaigns[5];
  expect(saveCampaign(s, { ...draft, channel: "Meta" }).campaigns[5].channel).toBe("Meta");
});
it("inspeciona promessas também no conteúdo exibido pelo criativo", () => {
  const s = seed();
  const c = s.campaigns[0];
  s.creatives.find((p) => p.id === c.creativeId)!.headline = "Emprego garantido";
  expect(evaluateCampaign(s, c).join()).toContain("Promessa");
});
it("todas as campanhas ativas de demonstração têm configuração e parecer coerentes", () => {
  const s = seed();
  for (const c of s.campaigns.filter((c) => c.status === "Ativa"))
    expect(activationIssues(s, c)).toEqual([]);
});
it("aceite não contorna reprovação", () => {
  let s = seed();
  s = auditCampaign(s, "campaign-5", true);
  expect(s.audits.at(-1)?.favorable).toBe(false);
  expect(() => toggleCampaign(s, "campaign-5")).toThrow();
});
it("correção permite ativação e edição invalida o parecer", () => {
  let s = seed();
  const c = s.campaigns[5];
  s = saveCampaign(s, { ...c, checks: safeChecks() });
  s = auditCampaign(s, c.id, true);
  s = toggleCampaign(s, c.id);
  expect(s.campaigns[5].status).toBe("Ativa");
  s = saveCampaign(s, { ...s.campaigns[5], name: "Nova oferta" });
  expect(s.campaigns[5].status).toBe("Pausada");
  expect(() => toggleCampaign(s, c.id)).toThrow();
});
it("verifica peças, público e regra didática de canal", () => {
  const s = seed();
  const c = s.campaigns[0];
  expect(evaluateCampaign(s, { ...c, audience: "Menores" }).join()).toContain(
    "infantojuvenil",
  );
  expect(evaluateCampaign(s, { ...c, channel: "TikTok" }).join()).toContain(
    "9:16",
  );
  expect(evaluateCampaign(s, { ...c, creativeId: "missing" }).join()).toContain(
    "criativo",
  );
});
it("desconectar pausa e impede reativação", () => {
  let s = seed();
  s = connectChannel(s, "Meta");
  expect(s.campaigns[0].status).toBe("Pausada");
  expect(activationIssues(s, s.campaigns[0]).join()).toContain("Conecte");
});
it("simulação exige campanha ativa e respeita orçamento", () => {
  let s = seed();
  s = simulate(s, "campaign-0");
  expect(s.leads).toHaveLength(33);
  expect(s.metrics.at(-1)?.spend).toBe(0);
  expect(() => simulate(s, "campaign-5")).toThrow();
  s.campaigns[1].budget = 1;
  expect(() => simulate(s, "campaign-1")).toThrow("esgotado");
});
