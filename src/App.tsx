import { useState, useEffect, lazy, Suspense } from "react";
import { StudioProvider, useStudio } from "./store";
import { uid } from "./domain";
import Campaigns from "./Campaigns";
import AuditPage from "./Audit";
import CopyStudio from "./CopyStudio";
import MediaStudio from "./MediaStudio";
const CRM = lazy(() => import("./CRM"));
import {
  Link,
  NavLink,
  Navigate,
  Outlet,
  Route,
  Routes,
  useNavigate,
  useLocation,
} from "react-router-dom";
import { Brand, Field, Badge } from "./ui";

const modules = [
  ["crm", "CRM e inteligência"],
  ["copy", "Copy e story"],
  ["midia", "Estúdio de mídia"],
  ["campanhas", "Campanhas"],
  ["auditoria", "Auditoria"],
] as const;
function Home() {
  const [sent, setSent] = useState(false);
  const [plan, setPlan] = useState("Presença Educacional");
  const { commit } = useStudio();
  return (
    <>
      <header className="public-nav">
        <Link to="/" aria-label="Wilker — início">
          <Brand />
        </Link>
        <nav>
          <a
            href="#/#pacotes"
            onClick={(e) => {
              e.preventDefault();
              document
                .getElementById("pacotes")
                ?.scrollIntoView({ behavior: "smooth" });
            }}
          >
            Serviços
          </a>
          <Link className="button secondary" to="/login">
            Entrar no Studio
          </Link>
        </nav>
      </header>
      <main id="main" tabIndex={-1}>
        <section className="hero">
          <div>
            <Badge>Marketing para instituições de ensino</Badge>
            <h1>
              O próximo capítulo
              <br />
              começa com uma
              <br />
              <span>nova matrícula.</span>
            </h1>
            <p>
              Conectamos sua instituição aos próximos alunos. Estratégia,
              criatividade e dados trabalhando juntos, da primeira descoberta à
              permanência.
            </p>
            <div className="actions">
              <a
                className="button"
                href="#/#pacotes"
                onClick={(e) => {
                  e.preventDefault();
                  document
                    .getElementById("pacotes")
                    ?.scrollIntoView({ behavior: "smooth" });
                }}
              >
                Conheça nossos planos
              </a>
              <Link className="text-link" to="/login">
                Explorar demonstração ↗
              </Link>
            </div>
            <div className="hero-note">
              <span className="small-line" />
              Escolas · Faculdades · Cursos profissionalizantes
            </div>
          </div>
          <div className="journey">
            <div className="journey-top">
              <span>Uma jornada. Mais possibilidades.</span>
              <span className="dot" />
            </div>
            <div className="journey-art">
              <svg viewBox="0 0 450 260" aria-hidden="true">
                <path
                  d="M30 210C110 210 70 80 150 100S230 220 280 130S350 40 420 45"
                  fill="none"
                  stroke="#E9B44C"
                  strokeWidth="4"
                />
                <path
                  d="M30 230C110 230 70 100 150 120S230 240 280 150S350 60 420 65"
                  fill="none"
                  stroke="#ffffff"
                  strokeOpacity=".15"
                  strokeWidth="2"
                />
                {[
                  [30, 210],
                  [150, 100],
                  [280, 130],
                  [420, 45],
                ].map(([x, y]) => (
                  <circle
                    key={x}
                    cx={x}
                    cy={y}
                    r="9"
                    fill="#16324F"
                    stroke="#E9B44C"
                    strokeWidth="3"
                  />
                ))}
              </svg>
              <span className="journey-word">
                Potencial
                <br />
                em movimento.
              </span>
            </div>
            <div className="journey-steps">
              <span>Descoberta</span>
              <span>Interesse</span>
              <span>Matrícula</span>
            </div>
            <div className="journey-bottom">
              <span>
                Do primeiro contato
                <br />
                <strong>ao vínculo que permanece.</strong>
              </span>
              <span className="journey-icon">W</span>
            </div>
          </div>
        </section>
        <section className="promise">
          <span>Estratégia com contexto.</span>
          <p>
            Não basta alcançar mais pessoas.
            <br />
            <strong>É preciso alcançar os futuros alunos certos.</strong>
          </p>
          <p>
            Uma operação conectada para criar, acompanhar e melhorar suas
            campanhas educacionais com responsabilidade.
          </p>
        </section>
        <section id="pacotes" className="packages">
          <div className="section-heading">
            <h2>
              Um plano para cada
              <br />
              momento da sua instituição.
            </h2>
            <p>
              Valores demonstrativos. Verba de mídia à parte.
              <br />
              Nenhuma cobrança é realizada neste protótipo.
            </p>
          </div>
          <div className="package-grid">
            {[
              [
                "Presença Educacional",
                "890",
                "Construa uma presença que inspira confiança.",
                "Posicionamento e conteúdo",
                "Criativos orgânicos",
                "Planejamento editorial",
              ],
              [
                "Captação de Alunos",
                "1.690",
                "Transforme interesse em novas oportunidades.",
                "Copy e criativos",
                "Campanhas de captação",
                "Acompanhamento do funil",
              ],
              [
                "Matrículas e Retenção",
                "2.490",
                "Conecte aquisição e permanência.",
                "Tudo em Captação",
                "Análise de conversão",
                "Recomendações de retenção",
              ],
            ].map((p, i) => (
              <article
                className={`package ${i === 1 ? "featured" : ""}`}
                key={p[0]}
              >
                {i === 1 && <Badge>Para crescer com direção</Badge>}
                <h3>{p[0]}</h3>
                <p>{p[2]}</p>
                <div className="price">
                  R$ {p[1]}
                  <small>/mês</small>
                </div>
                <ul>
                  {p.slice(3).map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
                <a
                  className={`button ${i === 1 ? "" : "secondary"}`}
                  href="#/#proposta"
                  onClick={(e) => {
                    e.preventDefault();
                    setPlan(p[0]);
                    document
                      .getElementById("proposta")
                      ?.scrollIntoView({ behavior: "smooth" });
                  }}
                >
                  Solicitar proposta
                </a>
              </article>
            ))}
          </div>
        </section>
        <section id="proposta" className="proposal">
          <div>
            <h2>
              Vamos escrever
              <br />o próximo capítulo?
            </h2>
            <p>Conte o momento da sua instituição.</p>
            <Badge>Formulário demonstrativo · use dados fictícios</Badge>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const data = new FormData(e.currentTarget);
              const name = String(data.get("institution")).trim();
              if (!name) return;
              setSent(
                commit((s) => ({
                  ...s,
                  leads: [
                    ...s.leads,
                    {
                      id: uid(),
                      name,
                      institutionId: "",
                      campaignId: "",
                      kind: "Comercial",
                      interest: String(data.get("plan")),
                      stage: "Novo",
                      interactions: 0,
                      lastContact: new Date().toISOString(),
                      createdAt: new Date().toISOString(),
                    },
                  ],
                })),
              );
            }}
          >
            <Field label="Instituição">
              <input
                name="institution"
                required
                maxLength={100}
                placeholder="Ex.: Instituto Aprender…"
              />
            </Field>
            <Field label="Plano de interesse">
              <select
                name="plan"
                value={plan}
                onChange={(e) => setPlan(e.target.value)}
              >
                <option>Presença Educacional</option>
                <option>Captação de Alunos</option>
                <option>Matrículas e Retenção</option>
              </select>
            </Field>
            <button>Solicitar proposta</button>
            {sent && (
              <p role="status">Proposta registrada no CRM demonstrativo.</p>
            )}
          </form>
        </section>
      </main>
      <footer>
        <Brand />
        <p>
          Projeto acadêmico · Instituições e resultados fictícios.
          <br />
          Criatividade, dados e responsabilidade.
        </p>
        <Link to="/login">Acessar demonstração</Link>
      </footer>
    </>
  );
}
function Login({ onLogin }: { onLogin: () => void }) {
  const navigate = useNavigate();
  return (
    <main id="main" tabIndex={-1} className="login">
      <Link to="/">
        <Brand />
      </Link>
      <section className="panel">
        <Badge>Ambiente demonstrativo</Badge>
        <h1>
          Seu próximo capítulo,
          <br />
          em um só lugar.
        </h1>
        <p>
          Entre como operador para explorar os cinco módulos da agência. Não
          usamos senha nem autenticação real.
        </p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onLogin();
            navigate("/app/crm");
          }}
        >
          <Field label="Perfil">
            <input value="Operador de demonstração" readOnly />
          </Field>
          <button>Entrar na demonstração</button>
        </form>
        <Link className="text-link" to="/">
          Voltar à página inicial
        </Link>
      </section>
    </main>
  );
}
function Shell({ logout }: { logout: () => void }) {
  const { reset } = useStudio();
  const [open, setOpen] = useState(false);
  return (
    <div className="app-shell">
      <aside className={open ? "sidebar open" : "sidebar"}>
        <Link to="/" onClick={() => setOpen(false)}>
          <Brand />
        </Link>
        <p className="sidebar-label">Seu espaço de trabalho</p>
        <nav>
          {modules.map(([path, label], i) => (
            <NavLink
              key={path}
              to={`/app/${path}`}
              onClick={() => setOpen(false)}
            >
              <span className="nav-symbol" aria-hidden="true">
                {["◫", "✎", "▧", "↗", "✓"][i]}
              </span>
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <p>
            Marketing que entende
            <br />
            <strong>o futuro da educação.</strong>
          </p>
          <Link to="/">Ver página comercial ↗</Link>
          <button className="reset-button" onClick={reset}>
            Restaurar demonstração
          </button>
        </div>
      </aside>
      <div className="app-body">
        <header className="app-top">
          <button
            className="menu-button secondary"
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            aria-label="Alternar menu"
          >
            ☰
          </button>
          <span>
            Studio <span className="muted">/ Marketing educacional</span>
          </span>
          <div className="actions">
            <Badge tone="warning">Demonstração simulada</Badge>
            <button className="quiet" onClick={logout}>
              Sair
            </button>
          </div>
        </header>
        <main id="main" tabIndex={-1} className="workspace">
          <Outlet />
        </main>
        <div className="app-foot">
          Wilker Digital Studio{" "}
          <span>Dados fictícios · Processamento local</span>
        </div>
      </div>
    </div>
  );
}
function AppRoutes() {
  const [session, setSession] = useState(() => {
    try {
      return localStorage.getItem("wilker-session") === "demo";
    } catch {
      return false;
    }
  });
  function login() {
    try {
      localStorage.setItem("wilker-session", "demo");
    } catch {
      /* In-memory demo remains available. */
    }
    setSession(true);
  }
  function logout() {
    try {
      localStorage.removeItem("wilker-session");
    } catch {
      /* Session still ends in this tab. */
    }
    setSession(false);
  }
  return (
    <>
      <a
        className="skip-link"
        href="#main"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById("main")?.focus();
          document.getElementById("main")?.scrollIntoView();
        }}
      >
        Pular para o conteúdo
      </a>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route
          path="/login"
          element={
            session ? (
              <Navigate to="/app/crm" replace />
            ) : (
              <Login onLogin={login} />
            )
          }
        />
        <Route
          path="/app"
          element={
            session ? (
              <Shell logout={logout} />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        >
          {modules.map(([path]) => (
            <Route
              key={path}
              path={path}
              element={
                path === "crm" ? (
                  <Suspense fallback={<p role="status">Carregando CRM…</p>}>
                    <CRM />
                  </Suspense>
                ) : path === "copy" ? (
                  <CopyStudio />
                ) : path === "midia" ? (
                  <MediaStudio />
                ) : path === "campanhas" ? (
                  <Campaigns />
                ) : (
                  <AuditPage />
                )
              }
            />
          ))}
          <Route index element={<Navigate to="crm" replace />} />
        </Route>
        <Route
          path="*"
          element={
            <main className="login">
              <h1>Página não encontrada</h1>
              <Link to="/">Voltar ao início</Link>
            </main>
          }
        />
      </Routes>
    </>
  );
}

function StorageNotice() {
  const { error, reset } = useStudio();
  return error ? (
    <div className="notice error storage-notice" role="alert">
      {error}{" "}
      <button className="secondary" onClick={reset}>
        Restaurar demonstração
      </button>
    </div>
  ) : null;
}
function RoutePosition() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}
export default function App() {
  return (
    <StudioProvider>
      <RoutePosition />
      <StorageNotice />
      <AppRoutes />
    </StudioProvider>
  );
}
