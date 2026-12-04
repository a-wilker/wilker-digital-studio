import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useStudio } from "./store";
import { checks, type Checks } from "./domain";
import { auditCampaign, currentAudit, saveCampaign } from "./campaignRules";
import { Badge, Field, PageTitle, date } from "./ui";
export default function AuditPage() {
  const { state, commit } = useStudio();
  const [params, setParams] = useSearchParams();
  const id = params.get("campaign") || state.campaigns[0]?.id;
  const campaign = state.campaigns.find((c) => c.id === id);
  return (
    <div className="stack">
      <PageTitle
        title="Auditoria e conformidade"
        description="Antes de alcançar pessoas, cuide da relação com elas."
      />
      <div className="notice">
        Verificação pedagógica simulada de LGPD, ECA Digital, privacidade e
        diretrizes de mídia. Não é certificação jurídica nem substitui revisão
        profissional. As respostas são declarações do operador.
      </div>
      <Field label="Campanha em auditoria">
        <select
          value={campaign?.id || ""}
          onChange={(e) => setParams({ campaign: e.target.value })}
        >
          {state.campaigns.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </Field>
      {campaign ? (
        <AuditForm
          key={`${campaign.id}-${campaign.revision}`}
          id={campaign.id}
        />
      ) : (
        <p>Crie uma campanha no gestor antes de auditar.</p>
      )}
      <section className="panel">
        <h2>Histórico de pareceres e aceites</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Data</th>
                <th>Revisão</th>
                <th>Parecer</th>
                <th>Aceite</th>
                <th>Operador</th>
              </tr>
            </thead>
            <tbody>
              {state.audits
                .filter((a) => a.campaignId === id)
                .slice()
                .reverse()
                .map((a) => (
                  <tr key={a.id}>
                    <td>
                      {date(a.createdAt)}
                      <small className="table-sub">
                        {new Intl.DateTimeFormat("pt-BR", {
                          timeStyle: "medium",
                        }).format(new Date(a.createdAt))}
                      </small>
                    </td>
                    <td>{a.revision}</td>
                    <td>
                      <Badge tone={a.favorable ? "success" : "error"}>
                        {a.favorable ? "Favorável" : "Desfavorável"}
                      </Badge>
                    </td>
                    <td>{a.accepted ? "Registrado" : "Não registrado"}</td>
                    <td>{a.operator}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
        {!state.audits.some((a) => a.campaignId === id) && (
          <p className="muted">Nenhuma avaliação registrada.</p>
        )}
      </section>
      <button
        className="secondary"
        onClick={() => {
          if (
            campaign &&
            window.confirm(
              "Carregar um caso de risco nesta campanha? Ela será pausada e precisará de nova auditoria.",
            )
          )
            commit((s) =>
              saveCampaign(s, {
                ...campaign,
                checks: {
                  ...campaign.checks,
                  consent: false,
                  noStalking: false,
                },
              }),
            );
        }}
      >
        Carregar exemplo de risco
      </button>
    </div>
  );
}
function AuditForm({ id }: { id: string }) {
  const { state, commit } = useStudio();
  const c = state.campaigns.find((v) => v.id === id)!;
  const a = currentAudit(state, c);
  const [answers, setAnswers] = useState<Checks>({ ...c.checks });
  const [accepted, setAccepted] = useState(a?.accepted ?? false);
  const [message, setMessage] = useState("");
  const dirty = JSON.stringify(answers) !== JSON.stringify(c.checks);
  const copy = state.copies.find((v) => v.id === c.copyId);
  const media = state.creatives.find((v) => v.id === c.creativeId);
  function run() {
    if (
      commit((s) => {
        const next = dirty ? saveCampaign(s, { ...c, checks: answers }) : s;
        return auditCampaign(next, id, accepted);
      })
    ) {
      setMessage("Parecer e aceite registrados para a revisão atual.");
    }
  }
  return (
    <div className="grid-2">
      <section className="panel">
        <h2>Responsabilidade por escolha</h2>
        <p className="muted">
          {c.name} · revisão {c.revision} · {c.audience}
        </p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            run();
          }}
        >
          {(Object.keys(checks) as (keyof Checks)[]).map((key) => (
            <label className="check audit-check" key={key}>
              <input
                type="checkbox"
                checked={answers[key]}
                onChange={(e) =>
                  setAnswers((v) => ({ ...v, [key]: e.target.checked }))
                }
              />
              <span>
                {checks[key]}
                <small>
                  {
                    {
                      consent:
                        "LGPD · confirme a origem e a finalidade informadas.",
                      noSensitive:
                        "LGPD · não usar saúde, religião ou outros dados sensíveis para segmentação.",
                      noStalking:
                        "Privacidade · não monitorar ou perseguir pessoas indevidamente.",
                      truthful:
                        "Ética · benefícios e condições devem ser verificáveis.",
                      ageAppropriate:
                        "ECA Digital · neste MVP, campanhas escolares são dirigidas a responsáveis.",
                      platform:
                        "Mídia · TikTok usa vídeo 9:16 como regra didática local.",
                    }[key]
                  }
                </small>
              </span>
            </label>
          ))}
          <label className="check accept">
            <input
              type="checkbox"
              checked={accepted}
              onChange={(e) => setAccepted(e.target.checked)}
            />
            <span>
              Registro meu aceite de responsabilidade pelas informações
              declaradas.<small>O aceite não libera inconformidades.</small>
            </span>
          </label>
          <button>Executar auditoria</button>
        </form>
        {message && <p role="status">{message}</p>}
      </section>
      <div className="stack content-start">
        <section
          className={`panel verdict ${!dirty && a ? (a.favorable ? "approved" : "rejected") : ""}`}
        >
          <Badge
            tone={!dirty && a ? (a.favorable ? "success" : "error") : "warning"}
          >
            {dirty
              ? "Alterações ainda não avaliadas"
              : a
                ? a.favorable
                  ? "Parecer favorável"
                  : "Parecer desfavorável"
                : "Auditoria pendente"}
          </Badge>
          <h2 className="mt-4">
            {dirty
              ? "Execute uma nova avaliação."
              : a
                ? a.favorable
                  ? "Uma comunicação mais responsável."
                  : "Há pontos a corrigir."
                : "Toda campanha começa por uma revisão."}
          </h2>
          {!dirty && a ? (
            <>
              {a.issues.length ? (
                <ul className="issue-list">
                  {a.issues.map((issue) => (
                    <li key={issue}>{issue}</li>
                  ))}
                </ul>
              ) : (
                <p>
                  Nenhuma inconformidade nas regras demonstrativas desta
                  revisão.
                </p>
              )}
              <p>
                {a.accepted
                  ? "Aceite registrado pelo operador."
                  : "Aceite não registrado. Registre-o e execute a auditoria novamente antes de ativar."}
              </p>
            </>
          ) : (
            <p>
              Confira o checklist e registre um parecer para esta configuração.
            </p>
          )}
          <Link
            className="button secondary"
            to={`/app/campanhas?campaign=${id}`}
          >
            Voltar ao gestor
          </Link>
        </section>
        <section className="panel">
          <h3>O que está sendo avaliado</h3>
          <p>
            <strong>{c.channel}</strong> · {c.traffic} · Público: {c.audience}
          </p>
          <p>
            {media?.type} · {media?.ratio} · {media?.headline}
          </p>
          <details>
            <summary>Inspecionar copy vinculada</summary>
            <p className="result-text mt-3">
              {copy?.text || "Nenhuma copy vinculada."}
            </p>
          </details>
          <p className="muted mt-4">
            Modificar a campanha ou suas declarações invalida o parecer
            anterior. O histórico é preservado.
          </p>
        </section>
      </div>
    </div>
  );
}
