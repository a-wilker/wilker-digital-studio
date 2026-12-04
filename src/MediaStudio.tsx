import { useUnsavedChanges } from "./useUnsavedChanges";
import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useStudio } from "./store";
import { uid, type Creative } from "./domain";
import { Badge, Brand, Empty, Field, PageTitle } from "./ui";
export default function MediaStudio() {
  const { state, commit } = useStudio();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const initial =
    state.copies.find((c) => c.id === params.get("copy")) || state.copies[0];
  const [form, setForm] = useState<Creative>({
    id: "",
    institutionId: initial.institutionId,
    copyId: initial.id,
    type: "Imagem",
    ratio: "1:1",
    duration: 15,
    objective: "Conversão",
    headline: initial.title,
  });
  const [preview, setPreview] = useState<Creative | null>(null);
  const [saved, setSaved] = useState("");
  const [message, setMessage] = useState("");
  const [playing, setPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!playing || !preview) return;
    const timer = window.setInterval(
      () =>
        setElapsed((t) => {
          if (t + 1 >= preview.duration) {
            setPlaying(false);
            return preview.duration;
          }
          return t + 1;
        }),
      1000,
    );
    return () => clearInterval(timer);
  }, [playing, preview]);
  useUnsavedChanges(!!preview && !saved);
  function update(patch: Partial<Creative>) {
    setForm((f) => ({ ...f, ...patch }));
    setPreview(null);
    setSaved("");
    setPlaying(false);
    setElapsed(0);
    setMessage("");
  }
  const copy = state.copies.find((c) => c.id === (preview || form).copyId)!;
  const institution = state.institutions.find(
    (i) => i.id === form.institutionId,
  )!;
  const scene = Math.min(
    2,
    Math.floor((elapsed / (preview?.duration || 15)) * 3),
  );
  async function generate() {
    setBusy(true);
    await new Promise((r) => setTimeout(r, 300));
    setPreview({ ...form });
    setPlaying(false);
    setElapsed(0);
    setSaved("");
    setBusy(false);
    setMessage("Prévia simulada criada. Revise e salve a peça.");
  }
  function save() {
    if (!preview) return;
    const id = uid();
    if (
      commit((s) => ({ ...s, creatives: [...s.creatives, { ...preview, id }] }))
    ) {
      setSaved(id);
      setMessage("Criativo salvo na biblioteca.");
    }
  }
  return (
    <div className="stack">
      <PageTitle
        title="Estúdio de mídia"
        description="Transforme uma mensagem em uma peça com direção."
      />
      <div className="notice">
        Produção visual simulada. Imagens são composições locais; vídeos são
        storyboards com reprodução temporizada. Não geramos nem exportamos
        arquivos de vídeo.
      </div>
      <div className="grid-2">
        <section className="panel">
          <h2>Prepare sua peça</h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void generate();
            }}
          >
            <Field label="Instituição">
              <select
                value={form.institutionId}
                onChange={(e) => {
                  const c = state.copies.find(
                    (c) => c.institutionId === e.target.value,
                  )!;
                  update({
                    institutionId: e.target.value,
                    copyId: c.id,
                    headline: c.title,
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
            <Field label="Copy de origem">
              <select
                value={form.copyId}
                onChange={(e) => {
                  const c = state.copies.find((c) => c.id === e.target.value)!;
                  update({ copyId: c.id, headline: c.title });
                }}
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
            <div className="form-grid">
              <Field label="Tipo de mídia">
                <select
                  value={form.type}
                  onChange={(e) =>
                    update({ type: e.target.value as Creative["type"] })
                  }
                >
                  <option>Imagem</option>
                  <option>Vídeo</option>
                </select>
              </Field>
              <Field label="Formato">
                <select
                  value={form.ratio}
                  onChange={(e) =>
                    update({ ratio: e.target.value as Creative["ratio"] })
                  }
                >
                  <option value="1:1">1:1 · Feed</option>
                  <option value="9:16">9:16 · Stories/Reels</option>
                </select>
              </Field>
              <Field label="Objetivo no funil">
                <select
                  value={form.objective}
                  onChange={(e) => update({ objective: e.target.value })}
                >
                  <option>Atração</option>
                  <option>Retenção</option>
                  <option>Conversão</option>
                </select>
              </Field>
              {form.type === "Vídeo" && (
                <Field label="Duração (segundos)">
                  <select
                    value={form.duration}
                    onChange={(e) =>
                      update({ duration: Number(e.target.value) })
                    }
                  >
                    <option value={15}>15 segundos</option>
                    <option value={30}>30 segundos</option>
                    <option value={60}>60 segundos</option>
                  </select>
                </Field>
              )}
            </div>
            <Field label="Título da peça">
              <input
                value={form.headline}
                required
                maxLength={100}
                onChange={(e) => update({ headline: e.target.value })}
              />
            </Field>
            <button disabled={busy}>
              {busy ? "Criando…" : "Criar prévia"}
            </button>
          </form>
          <details className="mt-5">
            <summary>Ver texto da copy vinculada</summary>
            <p className="result-text mt-3">{copy.text}</p>
          </details>
        </section>
        <section className="panel preview-panel">
          <div className="section-heading">
            <h2>Prévia da campanha</h2>
            <Badge>
              {form.type} · {form.ratio}
            </Badge>
          </div>
          {preview ? (
            <>
              <div
                className={`creative ${preview.ratio === "9:16" ? "portrait" : ""} ${Math.max(preview.headline.length, copy.course.length) > 65 || copy.offer.length > 100 ? "compact-copy" : ""}`}
              >
                <div className="creative-top">{institution.name}</div>
                <div className="creative-orbit" aria-hidden="true" />
                <div className="creative-content">
                  <span>
                    {preview.objective === "Atração"
                      ? "Descubra novas possibilidades"
                      : preview.objective === "Retenção"
                        ? "Sua jornada continua"
                        : "Seu próximo capítulo"}
                  </span>
                  <h3>
                    {preview.type === "Vídeo"
                      ? [
                          preview.headline,
                          copy.course,
                          "Vamos conversar sobre seu futuro?",
                        ][scene]
                      : preview.headline}
                  </h3>
                  <p>
                    {preview.type === "Vídeo"
                      ? [
                          "Conheça uma formação para o seu momento.",
                          copy.offer,
                          "Solicite informações à instituição.",
                        ][scene]
                      : copy.offer}
                  </p>
                  <strong>
                    {preview.objective === "Retenção"
                      ? "Continue aprendendo"
                      : preview.objective === "Atração"
                        ? "Conheça a formação"
                        : "Saiba como se inscrever"}
                  </strong>
                </div>
                <div className="creative-footer">
                  <Brand />
                  <span>Peça demonstrativa</span>
                </div>
              </div>
              {preview.type === "Vídeo" && (
                <div className="video-controls">
                  <button
                    type="button"
                    className="secondary"
                    onClick={() => {
                      if (elapsed >= preview.duration) setElapsed(0);
                      setPlaying(!playing);
                    }}
                  >
                    {playing ? "Pausar prévia" : "Reproduzir prévia"}
                  </button>
                  <span aria-live="off">
                    Cena {scene + 1}/3 · {elapsed}s / {preview.duration}s
                  </span>
                  <progress
                    aria-label="Progresso da prévia"
                    max={preview.duration}
                    value={elapsed}
                  />
                </div>
              )}
              <div className="actions mt-5">
                <button onClick={save} disabled={!!saved}>
                  {saved ? "Criativo salvo" : "Salvar criativo"}
                </button>
                {saved && (
                  <button
                    className="secondary"
                    onClick={() => navigate(`/app/campanhas?creative=${saved}`)}
                  >
                    Usar em campanha
                  </button>
                )}
              </div>
            </>
          ) : (
            <Empty>
              Escolha a copy e o formato. A prévia aparecerá aqui após clicar em
              “Criar prévia”.
            </Empty>
          )}
          {message && (
            <p role="status" className="mt-4">
              {message}
            </p>
          )}
        </section>
      </div>
      <section className="panel">
        <h2>Biblioteca de criativos</h2>
        <div className="grid-3">
          {state.creatives
            .filter((c) => c.institutionId === form.institutionId)
            .slice(-6)
            .reverse()
            .map((c) => (
              <article className="library-item" key={c.id}>
                <Badge>
                  {c.type} · {c.ratio}
                </Badge>
                <h3>{c.headline}</h3>
                <p>
                  {c.objective}
                  {c.type === "Vídeo" ? ` · ${c.duration}s` : ""}
                </p>
                <button
                  className="secondary"
                  onClick={() => {
                    setForm({ ...c, id: "" });
                    setPreview({ ...c });
                    setSaved("");
                    setElapsed(0);
                    setPlaying(false);
                  }}
                >
                  Abrir como nova peça
                </button>
              </article>
            ))}
        </div>
      </section>
    </div>
  );
}
