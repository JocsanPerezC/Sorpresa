import { useMemo, useRef, useState } from "react";
import "./App.css";

type Vec = { x: number; y: number };

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

type PreQuestion =
  | { id: string; type: "choice"; title: string; options: string[] }
  | { id: string; type: "text"; title: string; placeholder?: string };

export default function App() {
  const [accepted, setAccepted] = useState(false);

  // --- PRE-QUIZ QUESTIONS ---
  const preQuestions: PreQuestion[] = [
    {
      id: "q1",
      type: "choice",
      title: "Primero: ¿qué tan preciosa sos del 1 al 10?",
      options: ["10", "100", "99999", "Infinito"],
    },
    {
      id: "q2",
      type: "choice",
      title: "¿Qué prefieres para la cita?",
      options: ["Cenita", "Postrecito", "Ambas", "Lo que sea con vos"],
    },
    {
      id: "q3",
      type: "text",
      title: "Escribí una palabra: ¿qué te hace feliz conmigo?",
      placeholder: "Escribí acá…",
    },
    {
      id: "q4",
      type: "choice",
      title: "Te amo",
      options: ["Te amo más", "Te amo mucho más", "Te amo muchisimo", "Te super amo"],
    },
  ];

  const [stage, setStage] = useState<"pre" | "main">("pre");
  const [preIndex, setPreIndex] = useState(0);
  const [preAnswers, setPreAnswers] = useState<Record<string, string>>({});
  const currentPre = preQuestions[preIndex];

  const progress = Math.round(((preIndex + 1) / preQuestions.length) * 100);

  function answerChoice(value: string) {
    setPreAnswers((p) => ({ ...p, [currentPre.id]: value }));
  }

  function answerText(value: string) {
    setPreAnswers((p) => ({ ...p, [currentPre.id]: value }));
  }

  function canContinue() {
    const v = preAnswers[currentPre.id];
    if (currentPre.type === "text") return (v ?? "").trim().length >= 2;
    return !!v;
  }

  function nextPre() {
    if (!canContinue()) return;
    if (preIndex < preQuestions.length - 1) setPreIndex((i) => i + 1);
    else setStage("main");
  }

  function backPre() {
    if (preIndex === 0) return;
    setPreIndex((i) => i - 1);
  }

  // --- "NO" ESCAPE STATE ---
  const [noOffset, setNoOffset] = useState<Vec>({ x: 0, y: 0 });
  const arenaRef = useRef<HTMLDivElement | null>(null);
  const noBtnRef = useRef<HTMLButtonElement | null>(null);

  const herName = useMemo(() => "Mi amorcita", []);

  function dodge(pointerClientX?: number, pointerClientY?: number) {
    const arena = arenaRef.current;
    const btn = noBtnRef.current;
    if (!arena || !btn) return;

    const a = arena.getBoundingClientRect();
    const b = btn.getBoundingClientRect();

    const pad = 14;
    const maxX = (a.width - b.width) / 2 - pad;
    const maxY = (a.height - b.height) / 2 - pad;

    let x = (Math.random() * 2 - 1) * maxX;
    let y = (Math.random() * 2 - 1) * maxY;

    if (pointerClientX !== undefined && pointerClientY !== undefined) {
      const px = pointerClientX - (a.left + a.width / 2);
      const py = pointerClientY - (a.top + a.height / 2);

      x = clamp(-px + (Math.random() * 120 - 60), -maxX, maxX);
      y = clamp(-py + (Math.random() * 90 - 45), -maxY, maxY);
    }

    setNoOffset({ x, y });
  }

  // --- ACCEPTED PAGE ---
  if (accepted) {
    return (
      <main className="page">
        <section className="card">
          <div className="pill posterPill">14 de Febrero</div>
          <h1 className="title posterTitle">¡Siiii!</h1>

          <p className="subtitle subtitleBig">
            {herName}, entonces queda oficial:
            <br />
            <b>tenemos una cita.</b>
          </p>

          <div className="details">
            <div className="row">
              <span className="k">Plan</span>
              <span className="v">Cenita</span>
            </div>
            <div className="row">
              <span className="k">Hora</span>
              <span className="v">6:00 pm</span>
            </div>
            <div className="row">
              <span className="k">Dress code</span>
              <span className="v">Guapísima (como siempre)</span>
            </div>
          </div>

          <button className="btn primary" onClick={() => setAccepted(false)}>
            Volver
          </button>
        </section>
      </main>
    );
  }

  // --- PRE-QUIZ PAGE ---
  if (stage === "pre") {
    return (
      <main className="page">
        <section className="card">
          <div className="pill posterPill">Mini test</div>
          <h1 className="title posterTitle">{herName}…</h1>

          <div className="progressWrap" aria-label="Progreso">
            <div className="progressBar" style={{ width: `${progress}%` }} />
          </div>

          <div className="progressText">
            Pregunta {preIndex + 1} de {preQuestions.length}
          </div>

          <div className="question questionBig">{currentPre.title}</div>

          {currentPre.type === "choice" ? (
            <div className="choices">
              {currentPre.options.map((opt) => {
                const selected = preAnswers[currentPre.id] === opt;
                return (
                  <button
                    key={opt}
                    className={`choice ${selected ? "choiceSelected" : ""}`}
                    onClick={() => answerChoice(opt)}
                    type="button"
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="textAnswer">
              <input
                className="input"
                value={preAnswers[currentPre.id] ?? ""}
                placeholder={currentPre.placeholder ?? ""}
                onChange={(e) => answerText(e.target.value)}
              />
            </div>
          )}

          <div className="navRow">
            <button
              className="btn ghost"
              onClick={backPre}
              disabled={preIndex === 0}
              style={{ opacity: preIndex === 0 ? 0.55 : 1 }}
            >
              Atrás
            </button>

            <button
              className="btn primary"
              onClick={nextPre}
              disabled={!canContinue()}
              style={{ opacity: canContinue() ? 1 : 0.6 }}
            >
              {preIndex === preQuestions.length - 1 ? "Listo" : "Siguiente"}
            </button>
          </div>
        </section>
      </main>
    );
  }

  // --- MAIN QUESTION PAGE ---
  return (
    <main className="page">
      <section className="card">
        <div className="pill posterPill">Tengo una pregunta</div>
        <h1 className="title posterTitle">{herName}…</h1>

        <div className="question questionBig">
          ¿Querés ser mi <b>San Valentín</b> este <b>14 de febrero</b>?
        </div>

        <div className="arena">
          <div className="actions">
            <button className="btn primary" onClick={() => setAccepted(true)}>
              Sí, obvio
            </button>

            <div className="noArea" ref={arenaRef}>
              <button
                ref={noBtnRef}
                className="btn ghost noBtn"
                style={{
                  transform: `translate(-50%, -50%) translate(${noOffset.x}px, ${noOffset.y}px)`,
                }}
                onPointerEnter={(e) => dodge(e.clientX, e.clientY)}
                onPointerMove={(e) => dodge(e.clientX, e.clientY)}
                onFocus={() => dodge()}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  dodge();
                }}
                aria-label="No"
                title="No"
              >
                No :(
              </button>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
