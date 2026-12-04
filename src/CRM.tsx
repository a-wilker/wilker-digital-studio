import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend,
} from "recharts";
import { useStudio } from "./store";
import {
  channels,
  score,
  selectData,
  stages,
  totals,
  type Stage,
} from "./domain";
import { Badge, Empty, Field, PageTitle, money, number, date } from "./ui";
export default function CRM() {
  const { state, commit } = useStudio();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const institution = params.get("institution") || "";
  const campaign = params.get("campaign") || "";
  const days = params.get("days") === "7" ? 7 : 30;
  const setInstitution = (id: string) =>
    setParams((p) => {
      p.set("institution", id);
      p.delete("campaign");
      return p;
    });
  const setCampaign = (id: string) =>
    setParams((p) => {
      p.set("campaign", id);
      return p;
    });
  const setDays = (n: number) =>
    setParams((p) => {
      p.set("days", String(n));
      return p;
    });
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState("");
  const filter = { institution, campaign, days };
  const now = Date.now();
  const selected = selectData(state, filter, now);
  const t = totals(state, filter, now);
  const pct = (n: number | null) => (n === null ? "Sem base" : `${number(n)}%`);
  const trend = Array.from({ length: Math.min(days, 30) }, (_, i) => {
    const d = new Date(now);
    d.setDate(d.getDate() - (Math.min(days, 30) - 1 - i));
    const key = d.toLocaleDateString("en-CA");
    const leads = selected.leads.filter(
      (l) => new Date(l.createdAt).toLocaleDateString("en-CA") === key,
    );
    return {
      day: new Intl.DateTimeFormat("pt-BR", {
        day: "2-digit",
        month: "2-digit",
      }).format(d),
      Leads: leads.length,
      Matrículas: leads.filter((l) => l.stage === "Matriculado").length,
    };
  });
  const funnel = stages.map((stage) => ({
    name: stage,
    Leads: selected.leads.filter((l) => l.stage === stage).length,
  }));
  const candidates = selected.leads.filter((l) => l.stage !== "Matriculado");
  const average = candidates.length
    ? candidates.reduce((n, l) => n + score(l), 0) / candidates.length
    : null;
  const risk = !selected.metrics.length
    ? "Sem dados de retenção"
    : selected.metrics.some((m) => m.engagement < 70)
      ? "Atenção ao vínculo"
      : "Acompanhamento regular";
  const filtered = selected.leads.filter((l) =>
    l.name.toLocaleLowerCase().includes(query.toLocaleLowerCase()),
  );
  return (
    <div className="stack">
      <PageTitle
        title="CRM e inteligência"
        description="Cada contato é uma possibilidade. Acompanhe a jornada até a matrícula."
      >
        <Badge>Dados fictícios · IA por regras</Badge>
      </PageTitle>
      <div className="filters">
        <Field label="Instituição">
          <select
            value={institution}
            onChange={(e) => {
              setInstitution(e.target.value);
            }}
          >
            <option value="">Todas as instituições</option>
            {state.institutions.map((i) => (
              <option key={i.id} value={i.id}>
                {i.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Campanha">
          <select
            value={campaign}
            onChange={(e) => setCampaign(e.target.value)}
          >
            <option value="">Todas as campanhas</option>
            {state.campaigns
              .filter((c) => !institution || c.institutionId === institution)
              .map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
          </select>
        </Field>
        <Field label="Período de captação">
          <select
            value={days}
            onChange={(e) => setDays(Number(e.target.value))}
          >
            <option value={7}>Últimos 7 dias</option>
            <option value={30}>Últimos 30 dias</option>
          </select>
        </Field>
      </div>
      <div className="stats">
        {[
          ["Leads captados", t.leads, "Potenciais alunos"],
          ["Matrículas", t.enrolled, "Etapa confirmada no funil"],
          ["Conversão", pct(t.conversion), "Matrículas / leads"],
          ["Investimento", money(t.spend), "Verba simulada de mídia"],
        ].map(([label, value, note]) => (
          <div className="stat" key={label}>
            <p>{label}</p>
            <strong>{value}</strong>
            <small>{note}</small>
          </div>
        ))}
      </div>
      <div className="metric-strip">
        <span>
          ROI demonstrativo <strong>{pct(t.roi)}</strong>
        </span>
        <span>
          Custo por matrícula{" "}
          <strong>{t.cost === null ? "Sem base" : money(t.cost)}</strong>
        </span>
        <span>
          Receita atribuída <strong>{money(t.revenue)}</strong>
        </span>
        <span>
          Retenção <strong>{pct(t.retention)}</strong>
        </span>
      </div>
      <div className="grid-2">
        <section className="panel">
          <h2>Interesse que se transforma</h2>
          <p className="muted">
            {t.leads} leads e {t.enrolled} matrículas na coorte selecionada.
          </p>
          <div
            className="chart"
            role="img"
            aria-label={`Evolução: ${t.leads} leads e ${t.enrolled} matrículas`}
          >
            <ResponsiveContainer>
              <AreaChart data={trend}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="day" minTickGap={30} tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} width={30} />
                <Tooltip />
                <Legend />
                <Area
                  type="monotone"
                  dataKey="Leads"
                  stroke="#087f8c"
                  fill="#087f8c"
                  fillOpacity={0.12}
                />
                <Area
                  type="monotone"
                  dataKey="Matrículas"
                  stroke="#9b6b16"
                  fill="#e9b44c"
                  fillOpacity={0.2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>
        <section className="panel">
          <h2>Onde estão as oportunidades</h2>
          <p className="muted">Etapas atuais dos leads captados no período.</p>
          <div
            className="chart"
            role="img"
            aria-label={funnel.map((f) => `${f.name}: ${f.Leads}`).join(", ")}
          >
            <ResponsiveContainer>
              <BarChart data={funnel} layout="vertical">
                <CartesianGrid horizontal={false} strokeDasharray="3 3" />
                <XAxis type="number" allowDecimals={false} />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={90}
                  tick={{ fontSize: 12 }}
                />
                <Tooltip />
                <Bar dataKey="Leads" fill="#087f8c" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>
      <section className="insight panel">
        <div>
          <Badge>Inteligência explicável · simulação</Badge>
          <h2>O próximo passo pode estar nos seus dados.</h2>
          <p>
            Intenção estimada dos leads em aberto:{" "}
            <strong>{pct(average)}</strong>. Projeção ilustrativa:{" "}
            {number(candidates.reduce((n, l) => n + score(l) / 100, 0))}{" "}
            matrículas adicionais entre {candidates.length} leads em aberto.
            Priorize quem já interagiu e está próximo da inscrição.
          </p>
          <p className="muted">
            Regra: base 15 + 8 por interação + 20 por etapa; menos 20 após 7
            dias sem contato. Limitada a 5–95%. É um score demonstrativo, não
            uma probabilidade validada.
          </p>
          <p>
            <strong>{risk}.</strong> Engajamento abaixo de 70 no conjunto
            fictício indica oportunidade de contato; acompanhe também a taxa de
            rematrícula.
          </p>
        </div>
        <button
          onClick={() =>
            navigate(
              `/app/copy?institution=${institution || selected.campaigns[0]?.institutionId || state.institutions[0].id}`,
            )
          }
        >
          Criar campanha com esta recomendação
        </button>
      </section>
      <section className="panel">
        <div className="section-heading">
          <div>
            <h2>Relacionamentos em movimento</h2>
            <p className="muted">
              Atualize uma etapa e veja os indicadores responderem.
            </p>
          </div>
          <Field label="Buscar lead">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Nome fictício…"
            />
          </Field>
        </div>
        {message && <p role="status">{message}</p>}
        {filtered.length ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Lead fictício</th>
                  <th>Instituição</th>
                  <th>Interações</th>
                  <th>Intenção</th>
                  <th>Etapa</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((l) => (
                  <tr key={l.id}>
                    <td>
                      {l.name}
                      <small className="table-sub">
                        Captado em {date(l.createdAt)}
                      </small>
                    </td>
                    <td>
                      {
                        state.institutions.find((i) => i.id === l.institutionId)
                          ?.name
                      }
                    </td>
                    <td>{l.interactions}</td>
                    <td>{score(l)}%</td>
                    <td>
                      <select
                        aria-label={`Etapa de ${l.name}`}
                        value={l.stage}
                        onChange={(e) => {
                          if (
                            commit((s) => ({
                              ...s,
                              leads: s.leads.map((v) =>
                                v.id === l.id
                                  ? { ...v, stage: e.target.value as Stage }
                                  : v,
                              ),
                            }))
                          )
                            setMessage("Etapa salva. Indicadores atualizados.");
                        }}
                      >
                        {stages.map((v) => (
                          <option key={v}>{v}</option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty>
            Nenhum lead neste filtro. Selecione outro período ou simule
            resultados em Campanhas.
          </Empty>
        )}
      </section>
      <section className="panel">
        <h2>Desempenho por canal</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Canal</th>
                <th>Leads</th>
                <th>Matrículas</th>
                <th>Investimento</th>
              </tr>
            </thead>
            <tbody>
              {channels.map((ch) => {
                const ids = new Set(
                  selected.campaigns
                    .filter((c) => c.channel === ch)
                    .map((c) => c.id),
                );
                const leads = selected.leads.filter((l) =>
                  ids.has(l.campaignId),
                );
                return (
                  <tr key={ch}>
                    <td>{ch}</td>
                    <td>{leads.length}</td>
                    <td>
                      {leads.filter((l) => l.stage === "Matriculado").length}
                    </td>
                    <td>
                      {money(
                        selected.metrics
                          .filter((m) => ids.has(m.campaignId))
                          .reduce((n, m) => n + m.spend, 0),
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
      <section className="panel">
        <h2>Campanhas neste recorte</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Campanha</th>
                <th>Status</th>
                <th>Leads</th>
                <th>Matrículas</th>
                <th>Investimento</th>
              </tr>
            </thead>
            <tbody>
              {selected.campaigns.map((c) => {
                const leads = selected.leads.filter(
                  (l) => l.campaignId === c.id,
                );
                return (
                  <tr key={c.id}>
                    <td>
                      <Link
                        className="text-link"
                        to={`/app/campanhas?campaign=${c.id}`}
                      >
                        {c.name}
                      </Link>
                    </td>
                    <td>{c.status}</td>
                    <td>{leads.length}</td>
                    <td>
                      {leads.filter((l) => l.stage === "Matriculado").length}
                    </td>
                    <td>
                      {money(
                        selected.metrics
                          .filter((m) => m.campaignId === c.id)
                          .reduce((n, m) => n + m.spend, 0),
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
      <section className="panel">
        <h2>Oportunidades comerciais da agência</h2>
        <p className="muted">
          Solicitações da Home. Não entram nos indicadores de alunos.
        </p>
        {state.leads.filter((l) => l.kind === "Comercial").length ? (
          state.leads
            .filter((l) => l.kind === "Comercial")
            .map((l) => (
              <div className="list-row" key={l.id}>
                <strong>{l.name}</strong>
                <p>{l.interest}</p>
                <Badge>{l.stage}</Badge>
              </div>
            ))
        ) : (
          <Empty>
            As solicitações de proposta da página comercial aparecerão aqui.
          </Empty>
        )}
      </section>
      <p className="muted text-sm">
        ROI = (receita atribuída − investimento) / investimento. Receita
        ilustrativa de uma mensalidade por matrícula; não é lucro líquido.
        Retenção = rematrículas / elegíveis nas coortes fictícias do período. As
        métricas refletem a etapa atual dos leads captados no intervalo.
      </p>
    </div>
  );
}
