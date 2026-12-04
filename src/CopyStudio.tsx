import { useUnsavedChanges } from "./useUnsavedChanges";
import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useStudio } from "./store";
import { type Copy, uid } from "./domain";
import { buildPrompt, generateCopy } from "./generation";
import { Badge, Empty, Field, PageTitle } from "./ui";
export default function CopyStudio() {
  const { state, commit } = useStudio();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const initial =
    state.institutions.find((i) => i.id === params.get("institution")) ||
    state.institutions[0];
  const [form, setForm] = useState<Copy>({
    id: "",
    institutionId: initial.id,
    title: `Conheça ${initial.course}`,
    course: initial.course,
    type: "Anúncio",
    objective: "Conversão",
    audience: initial.id === "school" ? "Responsáveis" : "Adultos",
    trigger: "Autoridade",
    offer: "Inscrições para a próxima turma",
    price: "Consulte condições",
    conditions: "Sujeito à disponibilidade de vagas",
    guarantee: "Sem promessa de emprego ou resultado",
    prompt: "Tom acolhedor, objetivo e orientado ao futuro.",
    text: "",
  });
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [saved, setSaved] = useState("");
  useUnsavedChanges(!!form.text && !saved);
  function change(key: keyof Copy, value: string) {
    setForm((f) => ({
      ...f,
      [key]: value,
      ...(key !== "text" && key !== "title" ? { text: "" } : {}),
    }));
    setSaved("");
    setMessage("");
  }
  const institution = state.institutions.find(
    (i) => i.id === form.institutionId,
  )!;
  async function generate() {
    setBusy(true);
    setSaved("");
    setMessage("");
    await new Promise((r) => setTimeout(r, 350));
    setForm((f) => ({
      ...f,
      text: generateCopy(
        f,
        state.institutions.find((i) => i.id === f.institutionId)!.name,
      ),
    }));
    setBusy(false);
    setMessage("Sugestão gerada por regras locais. Revise antes de salvar.");
  }
  function save() {
    const id = uid();
    if (commit((s) => ({ ...s, copies: [...s.copies, { ...form, id }] }))) {
      setSaved(id);
      setMessage("Copy salva na biblioteca.");
    }
  }
  return (
    <div className="stack">
      <PageTitle
        title="Copy e story"
        description="Palavras que abrem caminhos. Crie mensagens com contexto educacional."
      />
      <div className="notice">
        IA simulada por templates. Nenhum serviço externo é chamado. O prompt é
        incorporado como direção criativa; não há interpretação por um modelo de
        linguagem.
      </div>
      <div className="grid-2">
        <section className="panel">
          <h2>O contexto vem primeiro</h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void generate();
            }}
          >
            <div className="form-grid">
              <div className="span-2">
                <Field label="Instituição">
                  <select
                    value={form.institutionId}
                    onChange={(e) => {
                      const i = state.institutions.find(
                        (i) => i.id === e.target.value,
                      )!;
                      setForm((f) => ({
                        ...f,
                        institutionId: i.id,
                        course: i.course,
                        title: `Conheça ${i.course}`,
                        audience:
                          i.id === "school" ? "Responsáveis" : "Adultos",
                        text: "",
                      }));
                      setSaved("");
                    }}
                  >
                    {state.institutions.map((i) => (
                      <option value={i.id} key={i.id}>
                        {i.name}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>
              <Field label="Título interno">
                <input
                  value={form.title}
                  maxLength={90}
                  required
                  onChange={(e) => change("title", e.target.value)}
                />
              </Field>
              <Field label="Curso ou formação">
                <input
                  value={form.course}
                  maxLength={100}
                  required
                  onChange={(e) => change("course", e.target.value)}
                />
              </Field>
              <Field label="Tipo de texto">
                <select
                  value={form.type}
                  onChange={(e) => change("type", e.target.value)}
                >
                  {["Anúncio", "Post orgânico", "Roteiro para Reels"].map(
                    (v) => (
                      <option key={v}>{v}</option>
                    ),
                  )}
                </select>
              </Field>
              <Field label="Objetivo">
                <select
                  value={form.objective}
                  onChange={(e) => change("objective", e.target.value)}
                >
                  {["Conversão", "Tráfego", "Engajamento"].map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
              </Field>
              <Field label="Público">
                <select
                  value={form.audience}
                  onChange={(e) => change("audience", e.target.value)}
                >
                  <option>Adultos</option>
                  <option>Responsáveis</option>
                </select>
              </Field>
              <Field label="Gatilho mental">
                <select
                  value={form.trigger}
                  onChange={(e) => change("trigger", e.target.value)}
                >
                  {[
                    "Nenhum",
                    "Autoridade",
                    "Prova social",
                    "Urgência",
                    "Escassez",
                  ].map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
              </Field>
              <Field label="Oferta">
                <input
                  required
                  value={form.offer}
                  maxLength={150}
                  onChange={(e) => change("offer", e.target.value)}
                />
              </Field>
              <Field label="Preço">
                <input
                  value={form.price}
                  maxLength={80}
                  onChange={(e) => change("price", e.target.value)}
                />
              </Field>
              <Field label="Condições">
                <input
                  value={form.conditions}
                  maxLength={180}
                  onChange={(e) => change("conditions", e.target.value)}
                />
              </Field>
              <Field label="Garantia">
                <input
                  value={form.guarantee}
                  maxLength={180}
                  onChange={(e) => change("guarantee", e.target.value)}
                />
              </Field>
            </div>
            <Field label="Prompt / direção criativa">
              <textarea
                value={form.prompt}
                maxLength={1000}
                required
                onChange={(e) => change("prompt", e.target.value)}
              />
            </Field>
            <div className="actions">
              <button
                type="button"
                className="secondary"
                onClick={() =>
                  change("prompt", buildPrompt(form, institution.name))
                }
              >
                Montar prompt estruturado
              </button>
              <button disabled={busy}>
                {busy ? "Criando…" : "Criar copy"}
              </button>
            </div>
          </form>
        </section>
        <div className="stack content-start">
          <section className="panel">
            <Badge>Texto para revisão</Badge>
            <h2 className="mt-4">A mensagem ganha forma.</h2>
            {form.text ? (
              <>
                <Field label="Copy editável">
                  <textarea
                    className="copy-result"
                    value={form.text}
                    maxLength={5000}
                    onChange={(e) => change("text", e.target.value)}
                  />
                </Field>
                <div className="actions mt-4">
                  <button
                    disabled={!form.text.trim() || !!saved}
                    onClick={save}
                  >
                    {saved ? "Copy salva" : "Salvar copy"}
                  </button>
                  {saved && (
                    <button
                      className="secondary"
                      onClick={() => navigate(`/app/midia?copy=${saved}`)}
                    >
                      Criar mídia com esta copy
                    </button>
                  )}
                </div>
              </>
            ) : (
              <Empty>
                Preencha o contexto e clique em “Criar copy”. O texto aparecerá
                aqui para edição.
              </Empty>
            )}
            {message && (
              <p role="status" className="mt-4">
                {message}
              </p>
            )}
          </section>
          <section className="panel">
            <h3>Biblioteca de mensagens</h3>
            <p className="muted">
              Reutilize uma mensagem como nova versão. Peças já vinculadas a
              campanhas não são alteradas.
            </p>
            {state.copies
              .filter((c) => c.institutionId === form.institutionId)
              .slice(-5)
              .reverse()
              .map((c) => (
                <div className="list-row" key={c.id}>
                  <strong>{c.title}</strong>
                  <p className="muted">
                    {c.type} · {c.objective}
                  </p>
                  <button
                    className="secondary"
                    onClick={() => {
                      setForm({ ...c, id: "" });
                      setSaved("");
                      setMessage(
                        "Nova versão em edição. Salve para reutilizar.",
                      );
                    }}
                  >
                    Editar como nova versão
                  </button>
                </div>
              ))}
          </section>
        </div>
      </div>
    </div>
  );
}
