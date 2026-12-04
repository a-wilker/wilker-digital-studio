import {
  checks,
  uid,
  type State,
  type Campaign,
  type Lead,
  type Audit,
  type Channel,
} from "./domain";
export function evaluateCampaign(s: State, c: Campaign): string[] {
  const issues: string[] = [];
  const copy = s.copies.find((p) => p.id === c.copyId);
  const creative = s.creatives.find((p) => p.id === c.creativeId);
  if (!c.name.trim()) issues.push("Informe o nome da campanha.");
  if (!s.institutions.some((i) => i.id === c.institutionId))
    issues.push("Selecione uma instituição válida.");
  if (!copy || copy.institutionId !== c.institutionId || !copy.text.trim())
    issues.push("Vincule uma copy válida da mesma instituição.");
  if (
    !creative ||
    creative.institutionId !== c.institutionId ||
    creative.copyId !== c.copyId
  )
    issues.push("Vincule um criativo produzido com a copy selecionada.");
  if (c.traffic === "Pago" && (!Number.isFinite(c.budget) || c.budget <= 0))
    issues.push("Defina um orçamento positivo para tráfego pago.");
  for (const key of Object.keys(checks) as (keyof typeof checks)[])
    if (!c.checks[key])
      issues.push(`${checks[key]}: revise e confirme esta condição.`);
  if (c.audience === "Menores")
    issues.push(
      "Proteção infantojuvenil: neste MVP, redirecione a comunicação educacional para responsáveis.",
    );
  if (
    [copy?.text, copy?.course, copy?.offer, creative?.headline].some((text) =>
      /emprego garantido|renda garantida|100% de aprovação/i.test(text || ""),
    )
  )
    issues.push(
      "Promessa de resultado detectada na copy ou no criativo. Crie uma versão sem garantia de emprego, renda ou aprovação.",
    );
  if (
    c.channel === "TikTok" &&
    creative &&
    (creative.type !== "Vídeo" || creative.ratio !== "9:16")
  )
    issues.push(
      "Regra didática de formato: use vídeo 9:16 para TikTok neste demonstrador.",
    );
  return issues;
}
export function currentAudit(s: State, c: Campaign) {
  return [...s.audits]
    .reverse()
    .find((a) => a.campaignId === c.id && a.revision === c.revision);
}
export function activationIssues(s: State, c: Campaign) {
  const issues = evaluateCampaign(s, c);
  const a = currentAudit(s, c);
  if (!s.connections[c.channel])
    issues.push(`Conecte a conta simulada de ${c.channel}.`);
  if (!a?.favorable)
    issues.push("Execute uma auditoria favorável para a revisão atual.");
  if (!a?.accepted)
    issues.push("Registre o aceite de responsabilidade na auditoria atual.");
  return issues;
}
export function hasCampaignResults(s: State, id: string) {
  return (
    s.leads.some((l) => l.campaignId === id) ||
    s.metrics.some((m) => m.campaignId === id)
  );
}
export function saveCampaign(s: State, c: Campaign): State {
  const old = s.campaigns.find((v) => v.id === c.id);
  if (
    old && hasCampaignResults(s, c.id) &&
    (old.institutionId !== c.institutionId || old.channel !== c.channel || old.traffic !== c.traffic)
  )
    throw Error(
      "Instituição, canal e tipo de tráfego preservam o histórico desta campanha. Crie outra campanha para mudar esses campos.",
    );
  const saved = {
    ...c,
    budget: c.traffic === "Orgânico" ? 0 : c.budget,
    revision: old ? old.revision + 1 : 1,
    status:
      old?.status === "Ativa"
        ? ("Pausada" as const)
        : old?.status || ("Rascunho" as const),
  };
  return {
    ...s,
    campaigns: old
      ? s.campaigns.map((v) => (v.id === c.id ? saved : v))
      : [...s.campaigns, saved],
  };
}
export function auditCampaign(s: State, id: string, accepted: boolean): State {
  const c = s.campaigns.find((v) => v.id === id);
  if (!c) throw Error("Campanha não encontrada.");
  const issues = evaluateCampaign(s, c);
  const a: Audit = {
    id: uid(),
    campaignId: id,
    revision: c.revision,
    createdAt: new Date().toISOString(),
    favorable: !issues.length,
    issues,
    accepted,
    operator: "Operador de demonstração",
  };
  return {
    ...s,
    audits: [...s.audits, a],
    campaigns: s.campaigns.map((v) =>
      v.id === id && (!a.favorable || !a.accepted) && v.status === "Ativa"
        ? { ...v, status: "Pausada" }
        : v,
    ),
  };
}
export function toggleCampaign(s: State, id: string): State {
  const c = s.campaigns.find((v) => v.id === id);
  if (!c) throw Error("Campanha não encontrada.");
  if (c.status !== "Ativa") {
    const issues = activationIssues(s, c);
    if (issues.length) throw Error(issues.join(" "));
  }
  return {
    ...s,
    campaigns: s.campaigns.map((v) =>
      v.id === id
        ? { ...v, status: v.status === "Ativa" ? "Pausada" : "Ativa" }
        : v,
    ),
  };
}
export function connectChannel(s: State, ch: Channel): State {
  const connected = !s.connections[ch];
  return {
    ...s,
    connections: { ...s.connections, [ch]: connected },
    campaigns: s.campaigns.map((c) =>
      !connected && c.channel === ch && c.status === "Ativa"
        ? { ...c, status: "Pausada" }
        : c,
    ),
  };
}
export function simulate(s: State, id: string): State {
  const c = s.campaigns.find((v) => v.id === id);
  if (!c || c.status !== "Ativa")
    throw Error("Ative a campanha antes de simular resultados.");
  const issues = activationIssues(s, c);
  if (issues.length) throw Error(issues.join(" "));
  const spent = s.metrics
    .filter((m) => m.campaignId === id)
    .reduce((n, m) => n + m.spend, 0);
  const spend =
    c.traffic === "Pago" ? Math.min(75, Math.max(0, c.budget - spent)) : 0;
  if (c.traffic === "Pago" && !spend)
    throw Error(
      "Orçamento demonstrativo esgotado. Ajuste o orçamento e audite novamente.",
    );
  const now = new Date().toISOString();
  const institution = s.institutions.find((i) => i.id === c.institutionId)!;
  const leads: Lead[] = Array.from({ length: 3 }, (_, i) => ({
    id: uid(),
    name: `Contato simulado ${s.leads.filter((l) => l.kind === "Aluno").length + i + 1}`,
    institutionId: c.institutionId,
    campaignId: id,
    kind: "Aluno",
    interest: institution.course,
    stage: i === 2 ? "Matriculado" : "Novo",
    interactions: i + 1,
    lastContact: now,
    createdAt: now,
  }));
  return {
    ...s,
    leads: [...s.leads, ...leads],
    metrics: [
      ...s.metrics,
      {
        id: uid(),
        campaignId: id,
        date: now,
        spend,
        eligible: 0,
        renewed: 0,
        engagement: 75,
      },
    ],
  };
}
