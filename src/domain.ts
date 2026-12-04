export const channels = ["Meta", "Google", "TikTok", "LinkedIn"] as const;
export type Channel = (typeof channels)[number];
export const stages = [
  "Novo",
  "Em contato",
  "Inscrito",
  "Matriculado",
] as const;
export type Stage = (typeof stages)[number];
export type Institution = {
  id: string;
  name: string;
  kind: string;
  course: string;
  ticket: number;
};
export type Lead = {
  id: string;
  name: string;
  institutionId: string;
  campaignId: string;
  kind: "Aluno" | "Comercial";
  interest: string;
  stage: Stage;
  interactions: number;
  lastContact: string;
  createdAt: string;
};
export type Copy = {
  id: string;
  institutionId: string;
  title: string;
  course: string;
  type: string;
  objective: string;
  audience: string;
  trigger: string;
  offer: string;
  price: string;
  conditions: string;
  guarantee: string;
  prompt: string;
  text: string;
};
export type Creative = {
  id: string;
  institutionId: string;
  copyId: string;
  type: "Imagem" | "Vídeo";
  ratio: "1:1" | "9:16";
  duration: number;
  objective: string;
  headline: string;
};
export const checks = {
  consent: "Origem e permissão de uso dos dados declaradas",
  noSensitive: "Sem segmentação por dados sensíveis",
  noStalking: "Sem perseguição ou invasão de privacidade",
  truthful: "Oferta verdadeira, sem promessa de emprego garantido",
  ageAppropriate: "Conteúdo adequado à idade e comunicação responsável",
  platform: "Formato e conteúdo compatíveis com o canal",
};
export type Checks = Record<keyof typeof checks, boolean>;
export type Audit = {
  id: string;
  campaignId: string;
  revision: number;
  createdAt: string;
  favorable: boolean;
  issues: string[];
  accepted: boolean;
  operator: string;
};
export type Campaign = {
  id: string;
  institutionId: string;
  name: string;
  channel: Channel;
  traffic: "Orgânico" | "Pago";
  budget: number;
  audience: "Adultos" | "Responsáveis" | "Menores";
  copyId: string;
  creativeId: string;
  status: "Rascunho" | "Ativa" | "Pausada";
  revision: number;
  checks: Checks;
};
export type Metric = {
  id: string;
  campaignId: string;
  date: string;
  spend: number;
  eligible: number;
  renewed: number;
  engagement: number;
};
export type State = {
  version: 1;
  institutions: Institution[];
  leads: Lead[];
  copies: Copy[];
  creatives: Creative[];
  campaigns: Campaign[];
  metrics: Metric[];
  audits: Audit[];
  connections: Record<Channel, boolean>;
};
export const uid = () => crypto.randomUUID();
export const safeChecks = (): Checks => ({
  consent: true,
  noSensitive: true,
  noStalking: true,
  truthful: true,
  ageAppropriate: true,
  platform: true,
});
export function seed(now = new Date()): State {
  const ago = (n: number) =>
    new Date(now.getTime() - n * 86400000).toISOString();
  const institutions: Institution[] = [
    {
      id: "school",
      name: "Colégio Horizonte do Saber",
      kind: "Escola",
      course: "Ensino médio 2027",
      ticket: 850,
    },
    {
      id: "college",
      name: "Faculdade Nova Trilha",
      kind: "Faculdade",
      course: "Graduação em Tecnologia",
      ticket: 650,
    },
    {
      id: "course",
      name: "Instituto Impulso Profissional",
      kind: "Curso profissionalizante",
      course: "Curso de Design Digital",
      ticket: 480,
    },
  ];
  const copies: Copy[] = institutions.map((i) => ({
    id: `copy-${i.id}`,
    institutionId: i.id,
    title: `Conheça ${i.course}`,
    course: i.course,
    type: "Anúncio",
    objective: "Conversão",
    audience: i.id === "school" ? "Responsáveis" : "Adultos",
    trigger: "Autoridade",
    offer: "Conheça a proposta pedagógica",
    price: "Consulte condições",
    conditions: "Sujeito à disponibilidade de turmas",
    guarantee: "Sem promessa de resultado",
    prompt: "Apresente a proposta pedagógica com transparência.",
    text: `Seu próximo capítulo começa aqui. Conheça ${i.course} em ${i.name}. Converse com nossa equipe e descubra uma formação alinhada aos seus objetivos. Consulte condições e turmas disponíveis.`,
  }));
  const creatives: Creative[] = copies.map((c) => ({
    id: `media-${c.institutionId}`,
    institutionId: c.institutionId,
    copyId: c.id,
    type: c.institutionId === "course" ? "Vídeo" : "Imagem",
    ratio: c.institutionId === "course" ? "9:16" : "1:1",
    duration: 15,
    objective: "Conversão",
    headline: c.title,
  }));
  const campaigns: Campaign[] = Array.from({ length: 6 }, (_, i) => ({
    id: `campaign-${i}`,
    institutionId: institutions[i % 3].id,
    name: [
      `Matrículas 2027`,
      `Seu futuro em tecnologia`,
      `Profissão em movimento`,
      `Visite nossa escola`,
      `Segunda graduação`,
      `Nova turma de design`,
    ][i],
    channel: channels[i % 4],
    traffic: i % 3 === 0 ? "Orgânico" : "Pago",
    budget: i % 3 === 0 ? 0 : 1200,
    copyId: copies[i % 3].id,
    creativeId: creatives[i % 3].id,
    status: i === 5 ? "Rascunho" : i === 4 ? "Pausada" : "Ativa",
    audience: i % 3 === 0 ? "Responsáveis" : "Adultos",
    revision: 1,
    checks:
      i === 5
        ? { ...safeChecks(), consent: false, truthful: false }
        : safeChecks(),
  }));
  const leads: Lead[] = Array.from({ length: 30 }, (_, i) => ({
    id: `lead-${i}`,
    name: `Pessoa fictícia ${String(i + 1).padStart(2, "0")}`,
    institutionId: institutions[i % 3].id,
    campaignId: `campaign-${i % 5}`,
    kind: "Aluno" as const,
    interest: institutions[i % 3].course,
    stage: stages[i % 4],
    interactions: i % 6,
    lastContact: ago(i % 14),
    createdAt: ago(i % 28),
  })).map((l) => ({
    ...l,
    institutionId: campaigns.find((c) => c.id === l.campaignId)!.institutionId,
    interest: institutions.find(
      (i) =>
        i.id === campaigns.find((c) => c.id === l.campaignId)!.institutionId,
    )!.course,
  }));
  const metrics: Metric[] = campaigns
    .filter((c) => c.status !== "Rascunho")
    .flatMap((c, i) =>
      [0, 7, 14, 21].map((day, j) => ({
        id: `metric-${i}-${j}`,
        campaignId: c.id,
        date: ago(day),
        spend: c.traffic === "Pago" ? 80 + i * 8 : 0,
        eligible: 20,
        renewed: 14 + i,
        engagement: 60 + i * 5,
      })),
    );
  const audits: Audit[] = campaigns
    .filter((c) => c.status !== "Rascunho")
    .map((c) => ({
      id: `audit-${c.id}`,
      campaignId: c.id,
      revision: 1,
      createdAt: ago(29),
      favorable: true,
      issues: [],
      accepted: true,
      operator: "Operador de demonstração",
    }));
  return {
    version: 1,
    institutions,
    leads,
    copies,
    creatives,
    campaigns,
    metrics,
    audits,
    connections: { Meta: true, Google: true, TikTok: true, LinkedIn: true },
  };
}
export type Filter = { institution: string; campaign: string; days: number };
export function selectData(s: State, f: Filter, now = Date.now()) {
  const campaigns = s.campaigns.filter(
    (c) =>
      (!f.institution || c.institutionId === f.institution) &&
      (!f.campaign || c.id === f.campaign),
  );
  const ids = new Set(campaigns.map((c) => c.id));
  const start = new Date(now);
  start.setDate(start.getDate() - (f.days - 1));
  start.setHours(0, 0, 0, 0);
  const inPeriod = (d: string) => {
    const timestamp = new Date(d).getTime();
    return timestamp >= start.getTime() && timestamp <= now;
  };
  return {
    campaigns,
    leads: s.leads.filter(
      (l) =>
        l.kind === "Aluno" && ids.has(l.campaignId) && inPeriod(l.createdAt),
    ),
    metrics: s.metrics.filter((m) => ids.has(m.campaignId) && inPeriod(m.date)),
  };
}
export function totals(s: State, f: Filter, now = Date.now()) {
  const { leads, metrics } = selectData(s, f, now);
  const enrolled = leads.filter((l) => l.stage === "Matriculado").length;
  const spend = metrics.reduce((n, m) => n + m.spend, 0);
  const revenue = leads
    .filter((l) => l.stage === "Matriculado")
    .reduce(
      (n, l) =>
        n + (s.institutions.find((i) => i.id === l.institutionId)?.ticket ?? 0),
      0,
    );
  const eligible = metrics.reduce((n, m) => n + m.eligible, 0),
    renewed = metrics.reduce((n, m) => n + m.renewed, 0);
  return {
    leads: leads.length,
    enrolled,
    spend,
    revenue,
    conversion: leads.length ? (enrolled / leads.length) * 100 : null,
    roi: spend ? ((revenue - spend) / spend) * 100 : null,
    cost: enrolled ? spend / enrolled : null,
    retention: eligible ? (renewed / eligible) * 100 : null,
  };
}
export function score(l: Lead, now = Date.now()) {
  if (l.stage === "Matriculado") return 100;
  const stale = (now - new Date(l.lastContact).getTime()) / 86400000 > 7;
  return Math.max(
    5,
    Math.min(
      95,
      15 + l.interactions * 8 + stages.indexOf(l.stage) * 20 - (stale ? 20 : 0),
    ),
  );
}
