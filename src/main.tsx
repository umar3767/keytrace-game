import {
  Component,
  lazy,
  Suspense,
  useEffect,
  useReducer,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createRoot } from "react-dom/client";
import {
  Volume2,
  VolumeX,
  CircleHelp,
  Play,
  Layers3,
  Trophy,
  Zap,
  X,
  ArrowRight,
  RotateCcw,
  Rewind,
  Check,
  AudioLines,
  Activity,
} from "lucide-react";
import "@fontsource-variable/manrope";
import "@fontsource/ibm-plex-mono/cyrillic-500.css";
import "@fontsource/ibm-plex-mono/latin-500.css";
import "./style.css";
import { initial, update, normalize, points, intervals, draw } from "./game";
import { tone, enable } from "./audio";
const Scene = lazy(() => import("./Scene"));

class Guard extends Component<{ children: ReactNode; fail: () => void }> {
  state = { bad: false };
  static getDerivedStateFromError() {
    return { bad: true };
  }
  componentDidCatch() {
    this.props.fail();
  }
  render() {
    return this.state.bad ? null : this.props.children;
  }
}

function App() {
  const [s, send] = useReducer(update, initial);
  const [muted, mute] = useState(false),
    [help, show] = useState(false);
  const [loaded, ready] = useState(false),
    [failed, fail] = useState(false);
  const [hidden, hide] = useState(document.hidden);
  const [value, set] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const cta = useRef<HTMLButtonElement>(null);
  const { round, score, replay, phase, answer, earned } = s;
  const playing = phase === "playing",
    guess = phase === "guess",
    result = phase === "result";
  const active = loaded && !failed;
  useEffect(() => {
    const visible = () => hide(document.hidden);
    document.addEventListener("visibilitychange", visible);
    return () => document.removeEventListener("visibilitychange", visible);
  }, []);
  useEffect(() => {
    const fit = () => {
      document
        .querySelector("main")
        ?.classList.toggle(
          "compact",
          (window.visualViewport?.height ?? innerHeight) <
            (innerWidth >= 520 ? 310 : 480),
        );
      document.documentElement.style.setProperty(
        "--vh",
        (window.visualViewport?.height ?? innerHeight) + "px",
      );
    };
    fit();
    window.visualViewport?.addEventListener("resize", fit);
    return () => window.visualViewport?.removeEventListener("resize", fit);
  }, []);
  useEffect(() => {
    if (guess && matchMedia("(pointer:fine)").matches) input.current?.focus();
    if (result) cta.current?.focus({ preventScroll: true });
  }, [phase]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.repeat || e.target !== document.body || help) return;
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        cta.current?.click();
      }
      if (guess && e.key.length === 1) input.current?.focus();
    };
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, [help, guess]);
  const start = () => {
    if (!muted) {
      enable();
      tone(800);
    }
    set("");
    send({ type: "start", answer: draw(round, answer) });
  };
  const status = playing
    ? "Идёт набор"
    : guess
      ? "Ваш ответ"
      : result
        ? "Итог раунда"
        : "Ожидание";
  return (
    <main>
      <header>
        <div className="brand">
          <svg
            width="34"
            height="32"
            viewBox="0 0 34 32"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M0 29 8 3h7L7 29zm10 0 8-26h7l-8 26zm10 0 5-16h7l-5 16z" />
          </svg>
          Keytrace
        </div>
        <nav>
          <button
            aria-label={muted ? "Включить звук" : "Выключить звук"}
            onClick={() => {
              if (muted) {
                enable();
                tone(850);
              }
              mute(!muted);
            }}
          >
            {muted ? <VolumeX /> : <Volume2 />}
          </button>
          <button
            aria-label="Как играть"
            onClick={() => {
              show(true);
              dialog.current?.showModal();
            }}
          >
            <CircleHelp />
            <span>Как играть</span>
          </button>
        </nav>
      </header>
      <div className="board">
        <section className="stats">
          <div>
            <Layers3 />
            <label>Раунд</label>
            <b>{String(round || 1).padStart(2, "0")}</b>
          </div>
          <div>
            <Zap />
            <label>{result ? "Получено" : "За ответ"}</label>
            <b>+{result ? earned : points[replay]}</b>
          </div>
          <div>
            <Trophy />
            <label>Счёт</label>
            <b>{score}</b>
          </div>
        </section>
        <section className={playing ? "display running" : "display"}>
          <div className="hud">
            <span>
              <i />
              {status}
            </span>
            <span>
              <Activity size={17} />{" "}
              {(intervals[0] / intervals[replay]).toFixed(2).replace(".", ",")}×
            </span>
          </div>
          <div className="art" aria-hidden="true">
            {!failed && (
              <Guard fail={() => fail(true)}>
                <Suspense fallback={null}>
                  <Scene
                    state={s}
                    muted={muted}
                    paused={help || hidden}
                    reduce={
                      matchMedia("(prefers-reduced-motion:reduce)").matches
                    }
                    finish={() => send({ type: "finish", round, replay })}
                    ready={() => ready(true)}
                    fail={() => fail(true)}
                  />
                </Suspense>
              </Guard>
            )}
          </div>
          <div className="guides" />
          <div className="guides right" />
          {!active && (
            <div className="loading">
              {failed
                ? "Не удалось открыть 3D-сцену. Включите WebGL 2 и обновите страницу."
                : "Подготовка сцены…"}
            </div>
          )}
        </section>
        <section className="panel" aria-live="polite">
          {phase === "ready" && (
            <>
              <h1>Что напечатал робот?</h1>
              <p>Следите за нажатиями и угадайте слово или фразу.</p>
              <button
                ref={cta}
                disabled={!active}
                className="primary"
                onClick={start}
              >
                <Play fill="currentColor" />
                Начать игру
              </button>
            </>
          )}
          {playing && (
            <>
              <h1>Следите за клавишами</h1>
              <p>Раскладка ЙЦУКЕН · Просмотр {replay + 1} из 6</p>
              <div className="wave">
                <AudioLines />{" "}
                {replay ? "Замедленный повтор" : "Обычная скорость"}
              </div>
            </>
          )}
          {guess && (
            <>
              <h1>Что напечатал робот?</h1>
              <p>Одна попытка. За ошибку — 0 очков.</p>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!value.trim()) return;
                  send({ type: "guess", value });
                  if (!muted)
                    tone(normalize(value) === answer ? 1200 : 200, 0.32);
                }}
              >
                <input
                  ref={input}
                  autoComplete="off"
                  spellCheck="false"
                  aria-label="Ваш ответ"
                  placeholder="Ваш ответ"
                  value={value}
                  onChange={(e) => set(e.target.value)}
                  enterKeyHint="send"
                />
                <button
                  className="primary"
                  aria-label="Ответить"
                  disabled={!value.trim()}
                >
                  <span>Ответить</span>
                  <ArrowRight />
                </button>
              </form>
              <button
                className="replay"
                disabled={replay >= 5}
                onClick={() => send({ type: "replay" })}
              >
                <Rewind />
                {replay < 5 ? "Медленнее" : "Повторы закончились"}{" "}
                <small>{5 - replay}/5</small>
                {replay < 5 && <em>за {points[replay + 1]} очков</em>}
              </button>
            </>
          )}
          {result && (
            <>
              <h1 className={earned ? "good" : "bad"}>
                {earned ? <Check /> : <X />}
                {earned ? "Верно!" : "Не угадали"} <strong>+{earned}</strong>
              </h1>
              <p>
                Правильный ответ — <b>{answer}</b>
              </p>
              <div className="actions">
                <button ref={cta} className="primary" onClick={start}>
                  Дальше <ArrowRight />
                </button>
                <button onClick={() => send({ type: "reset" })}>
                  <RotateCcw />
                  Новая игра
                </button>
              </div>
            </>
          )}
        </section>
      </div>
      <dialog ref={dialog} onClose={() => show(false)} aria-labelledby="rules">
        <button
          className="close"
          onClick={() => dialog.current?.close()}
          aria-label="Закрыть"
        >
          <X />
        </button>
        <h1 id="rules">Как играть</h1>
        <p>
          Робот печатает от одного до трёх слов на русской клавиатуре ЙЦУКЕН.
          Следите за подсветкой. Длинная клавиша внизу — пробел.
        </p>
        <p>
          После показа введите ответ целиком и нажмите «Ответить» или Enter.
          Регистр и лишние пробелы не важны.
        </p>
        <p>
          «Медленнее» повторяет те же нажатия. Каждый повтор снижает награду.
        </p>
        <div className="scale">{points.join(" → ")}</div>
        <p>
          На раунд даётся одна попытка. Ошибка приносит 0 очков. «Новая игра»
          сбрасывает счёт.
        </p>
        <button className="primary" onClick={() => dialog.current?.close()}>
          Понятно
        </button>
      </dialog>
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
