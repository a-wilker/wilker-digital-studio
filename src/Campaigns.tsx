import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useStudio } from "./store";
import { channels, uid, type Campaign, type State } from "./domain";
import {
  activationIssues,
  connectChannel,
  currentAudit,
  hasCampaignResults,
  saveCampaign,
  simulate,
  toggleCampaign,
} from "./campaignRules";
import { Badge, Empty, Field, PageTitle, money } from "./ui";
export default function Campaigns() {
  const { state, commit } = useStudio();
  const [params, setParams] = useSearchParams();
  const supplied = state.creatives.find((c) => c.id === params.get("creative"));
  const existing = state.campaigns.find((c) => c.id === params.get("campaign"));
  function blank(): Campaign {
    const media = supplied || state.creatives[0];
    return {
      id: uid(),
      institutionId: media.institutionId,
      name: supplied ? supplied.headline : "",
      channel: "Meta",
      traffic: "Orgânico",
      budget: 0,
      audience: media.institutionId === "school" ? "Responsáveis" : "Adultos",
      copyId: media.copyId,
      creativeId: media.id,
      status: "Rascunho",
      revision: 1,
      checks: {
        consent: false,
        noSensitive: false,
        noStalking: false,
        truthful: false,
        ageAppropriate: false,
        platform: false,
      },
    };
  }
  const [form, setForm] = useState<Campaign>(existing || blank);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("");
  const [savedId, setSavedId] = useState(existing?.id || "");
  const hasResults = hasCampaignResults(state, form.id);
  function update(p: Partial<Campaign>) {
    setForm((f) => ({ ...f, ...p }));
    setSavedId("");
    setMessage("");
  }
  function perform(action: (s: State) => State, text: string) {
    setError("");
    try {
      if (commit(action)) {
        setMessage(text);
        return true;
      }
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Não foi possível concluir a ação.",
      );
    }
  }
  function edit(c: Campaign) {
    setForm({ ...c });
    setSavedId(c.id);
    setParams({ campaign: c.id });
    document
      .getElementById("campaign-form")
      ?.scrollIntoView({ behavior: "smooth" });
  }
  return (
    <div className="stack">
      <PageTitle
        title="Campanhas"
        description="Uma operação conectada, da ideia à veiculação simulada."
      />
      <div className="notice">
        Nenhum anúncio é publicado. Contas, ativação e resultados são simulações
        locais. Desconectar uma conta pausa suas campanhas ativas.
      </div>
      <section className="panel">
        <h2>Contas conectadas</h2>
        <div className="connections">
          {channels.map((ch) => (
            <div className="connection" key={ch}>
              <span className="channel-icon" aria-hidden="true">
                {ch.slice(0, 1)}
              </span>
              <div>
                <strong>{ch}</strong>
                <small>Conta educacional fictícia</small>
                <Badge tone={state.connections[ch] ? "success" : "neutral"}>
                  {state.connections[ch]
                    ? "Conectada · simulação"
                    : "Desconectada"}
                </Badge>
              </div>
              <button
                className="secondary"
                onClick={() =>
                  perform(
                    (s) => connectChannel(s, ch),
                    `Conexão de ${ch} atualizada.`,
                  )
                }
              >
                {state.connections[ch] ? "Desconectar" : "Conectar"} {ch}
              </button>
            </div>
          ))}
        </div>
      </section>
      {error && (
        <div className="notice error" role="alert">
          {error}
        </div>
      )}
      {message && (
        <div className="notice" role="status">
          {message}
        </div>
      )}
      <section id="campaign-form" className="panel">
        <div className="section-heading">
          <div>
            <h2>
              {state.campaigns.some((c) => c.id === form.id)
                ? "Editar campanha"
                : "Nova campanha"}
            </h2>
            <p className="muted">
              Salvar alterações invalida o parecer anterior e pausa a campanha
              ativa.
            </p>
          </div>
          <button
            className="secondary"
            onClick={() => {
              setForm(blank());
              setSavedId("");
              setParams({});
            }}
          >
            Nova campanha
          </button>
        </div>
        {hasResults && (
          <p className="muted">
            Instituição, canal e tipo de tráfego estão fixos para preservar o
            histórico de resultados. Crie outra campanha para mudar esses campos.
          </p>
        )}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const exists = state.campaigns.some((c) => c.id === form.id);
            if (
              perform(
                (s) => saveCampaign(s, form),
                exists
                  ? "Alterações salvas. Uma nova auditoria é necessária."
                  : "Campanha criada. Complete a auditoria para ativar.",
              )
            ) setSavedId(form.id);
          }}
        >
          <div className="form-grid">
            <Field label="Nome da campanha">
              <input
                value={form.name}
                required
                maxLength={100}
                onChange={(e) => update({ name: e.target.value })}
              />
            </Field>
            <Field label="Instituição">
              <select
                value={form.institutionId}
                disabled={hasResults}
                onChange={(e) => {
                  const copy = state.copies.find(
                    (c) => c.institutionId === e.target.value,
                  )!;
                  const media = state.creatives.find(
                    (c) => c.copyId === copy.id,
                  );
                  update({
                    institutionId: e.target.value,
                    copyId: copy.id,
                    creativeId: media?.id || "",
                    audience:
                      e.target.value === "school" ? "Responsáveis" : "Adultos",
                  });
                }}
              >
                {state.institutions.map((i) => (
                  <option key={i.id} value={i.id}>
                    {i.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Tipo de tráfego">
              <select
                value={form.traffic}
                disabled={hasResults}
                onChange={(e) =>
                  update({
                    traffic: e.target.value as Campaign["traffic"],
                    budget:
                      e.target.value === "Orgânico" ? 0 : form.budget || 500,
                  })
                }
              >
                <option>Orgânico</option>
                <option>Pago</option>
              </select>
            </Field>
            <Field label="Canal">
              <select
                value={form.channel}
                disabled={hasResults}
                onChange={(e) =>
                  update({ channel: e.target.value as Campaign["channel"] })
                }
              >
                {channels.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </Field>
            <Field label="Público da campanha">
              <select
                value={form.audience}
                onChange={(e) =>
                  update({ audience: e.target.value as Campaign["audience"] })
                }
              >
                <option>Adultos</option>
                <option>Responsáveis</option>
                <option>Menores</option>
              </select>
            </Field>
            {form.traffic === "Pago" && (
              <Field label="Orçamento total (R$)">
                <input
                  type="number"
                  min={1}
                  max={100000}
                  step="0.01"
                  value={form.budget}
                  required
                  onChange={(e) => update({ budget: Number(e.target.value) })}
                />
              </Field>
            )}
            <Field label="Copy vinculada">
              <select
                value={form.copyId}
                onChange={(e) =>
                  update({
                    copyId: e.target.value,
                    creativeId:
                      state.creatives.find((c) => c.copyId === e.target.value)
                        ?.id || "",
                  })
                }
              >
                {state.copies
                  .filter((c) => c.institutionId === form.institutionId)
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
              </select>
            </Field>
            <Field label="Criativo vinculado">
              <select
                value={form.creativeId}
                required
                onChange={(e) => update({ creativeId: e.target.value })}
              >
                <option value="">Selecione um criativo</option>
                {state.creatives
                  .filter(
                    (c) =>
                      c.institutionId === form.institutionId &&
                      c.copyId === form.copyId,
                  )
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.headline} · {c.type} · {c.ratio}
                    </option>
                  ))}
              </select>
            </Field>
          </div>
          <div className="actions">
            <button>Salvar campanha</button>
            {savedId && (
              <Link
                className="button secondary"
                to={`/app/auditoria?campaign=${savedId}`}
              >
                Auditar esta campanha
              </Link>
            )}
            <Link className="text-link" to={`/app/midia?copy=${form.copyId}`}>
              Criar outra peça
            </Link>
          </div>
        </form>
      </section>
      <section className="panel">
        <div className="section-heading">
          <h2>Seu plano em movimento</h2>
          <Field label="Filtrar campanhas por instituição">
            <select value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option value="">Todas</option>
              {state.institutions.map((i) => (
                <option key={i.id} value={i.id}>
                  {i.name}
                </option>
              ))}
            </select>
          </Field>
        </div>
        {!state.campaigns.length ? (
          <Empty>Crie sua primeira campanha acima.</Empty>
        ) : (
          <div className="campaign-list">
            {state.campaigns
              .filter((c) => !filter || c.institutionId === filter)
              .map((c) => {
                const a = currentAudit(state, c);
                const issues = activationIssues(state, c);
                const leads = state.leads.filter((l) => l.campaignId === c.id);
                return (
                  <article className="campaign-card" key={c.id}>
                    <div className="campaign-heading">
                      <div>
                        <h3>{c.name}</h3>
                        <p className="muted">
                          {
                            state.institutions.find(
                              (i) => i.id === c.institutionId,
                            )?.name
                          }
                        </p>
                      </div>
                      <Badge
                        tone={c.status === "Ativa" ? "success" : "neutral"}
                      >
                        {c.status}
                      </Badge>
                    </div>
                    <div className="metric-strip">
                      <span>
                        {c.channel} · {c.traffic}
                      </span>
                      <span>Orçamento {money(c.budget)}</span>
                      <span>
                        {leads.length} leads /{" "}
                        {leads.filter((l) => l.stage === "Matriculado").length}{" "}
                        matrículas
                      </span>
                      <span>Revisão {c.revision}</span>
                    </div>
                    <p className="mt-3">
                      <Badge
                        tone={
                          a?.favorable ? "success" : a ? "error" : "warning"
                        }
                      >
                        {a
                          ? a.favorable
                            ? "Parecer favorável"
                            : "Parecer desfavorável"
                          : "Auditoria pendente"}
                      </Badge>
                    </p>
                    <div className="actions">
                      <button className="secondary" onClick={() => edit(c)}>
                        Editar {c.name}
                      </button>
                      <Link
                        className="button secondary"
                        to={`/app/auditoria?campaign=${c.id}`}
                      >
                        Auditar
                      </Link>
                      <button
                        onClick={() =>
                          perform(
                            (s) => toggleCampaign(s, c.id),
                            c.status === "Ativa"
                              ? "Campanha pausada."
                              : "Campanha ativa na simulação. Nenhuma publicação externa foi realizada.",
                          )
                        }
                        disabled={c.status !== "Ativa" && issues.length > 0}
                      >
                        {c.status === "Ativa" ? "Pausar" : "Ativar"}
                      </button>
                      <button
                        className="secondary"
                        onClick={() =>
                          perform(
                            (s) => simulate(s, c.id),
                            "Ciclo simulado: 3 novos leads e 1 matrícula. O CRM foi atualizado.",
                          )
                        }
                        disabled={c.status !== "Ativa"}
                      >
                        Simular resultados
                      </button>
                    </div>
                    {c.status !== "Ativa" && issues.length > 0 && (
                      <p className="muted text-sm mt-3">
                        Ativação bloqueada: {issues.slice(0, 2).join(" ")}
                        {issues.length > 2
                          ? " Confira os demais itens na auditoria."
                          : ""}
                      </p>
                    )}
                  </article>
                );
              })}
          </div>
        )}
      </section>
    </div>
  );
}
