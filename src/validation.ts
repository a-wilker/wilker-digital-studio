import { channels, checks, seed, stages, type State } from "./domain";
// Validate stored records before rendering. No new schema dependency is needed for this MVP.
function shape(value: unknown, example: unknown): boolean {
  if (Array.isArray(example))
    return Array.isArray(value) && value.every((v) => typeof v === "string");
  if (typeof example === "number")
    return typeof value === "number" && Number.isFinite(value) && value >= 0;
  if (typeof example === "string") return typeof value === "string";
  if (typeof example === "boolean") return typeof value === "boolean";
  if (example && typeof example === "object" && !Array.isArray(example))
    return (
      !!value &&
      typeof value === "object" &&
      Object.entries(example).every(([key, v]) =>
        shape((value as Record<string, unknown>)[key], v),
      )
    );
  return false;
}
export function validState(value: unknown): value is State {
  if (!value || typeof value !== "object") return false;
  const s = value as State;
  const example = seed();
  const keys = [
    "institutions",
    "leads",
    "copies",
    "creatives",
    "campaigns",
    "metrics",
    "audits",
  ] as const;
  if (s.version !== 1 || !shape(s.connections, example.connections))
    return false;
  for (const key of keys) {
    const items = s[key];
    if (
      !Array.isArray(items) ||
      !items.every((item) => shape(item, example[key][0]))
    )
      return false;
    if (new Set(items.map((i) => i.id)).size !== items.length) return false;
  }
  if (!s.institutions.length || !s.copies.length || !s.creatives.length)
    return false;
  const institution = (id: string) => s.institutions.some((i) => i.id === id),
    campaign = (id: string) => s.campaigns.some((c) => c.id === id);
  const date = (v: string) => !Number.isNaN(Date.parse(v));
  return (
    s.institutions.every(
      (i) =>
        s.copies.some((c) => c.institutionId === i.id) &&
        s.creatives.some((c) => c.institutionId === i.id),
    ) &&
    s.copies.every((c) => institution(c.institutionId)) &&
    s.creatives.every(
      (c) =>
        institution(c.institutionId) &&
        s.copies.some(
          (p) => p.id === c.copyId && p.institutionId === c.institutionId,
        ) &&
        ["Imagem", "Vídeo"].includes(c.type) &&
        ["1:1", "9:16"].includes(c.ratio) &&
        c.duration > 0,
    ) &&
    s.campaigns.every(
      (c) =>
        institution(c.institutionId) &&
        channels.includes(c.channel) &&
        ["Orgânico", "Pago"].includes(c.traffic) &&
        ["Rascunho", "Ativa", "Pausada"].includes(c.status) &&
        ["Adultos", "Responsáveis", "Menores"].includes(c.audience) &&
        Number.isInteger(c.revision) &&
        c.revision > 0 &&
        Object.keys(checks).every(
          (k) => typeof c.checks[k as keyof typeof checks] === "boolean",
        ),
    ) &&
    s.leads.every(
      (l) =>
        ["Comercial", "Aluno"].includes(l.kind) &&
        stages.includes(l.stage) &&
        date(l.createdAt) &&
        date(l.lastContact) &&
        (l.kind === "Comercial" ||
          (institution(l.institutionId) && campaign(l.campaignId))),
    ) &&
    s.metrics.every(
      (m) => campaign(m.campaignId) && date(m.date) && m.renewed <= m.eligible,
    ) &&
    s.audits.every(
      (a) =>
        campaign(a.campaignId) &&
        date(a.createdAt) &&
        Array.isArray(a.issues) &&
        a.issues.every((i) => typeof i === "string"),
    )
  );
}
