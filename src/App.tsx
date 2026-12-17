import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { works, type Work } from "./projects";

const EMAIL = "mcdwebs4135@gmail.com";
const WA_NUMBER = "972543644512";
const WA_URL = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(
  "Hi, I found your portfolio and I’d like to talk about a project."
)}`;

type Tab = "home" | "work" | "studio" | "contact";
const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: "home", label: "Home", icon: "M4 11l8-7 8 7v9h-5v-6H9v6H4z" },
  { id: "work", label: "Work", icon: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" },
  { id: "studio", label: "Studio", icon: "M12 3l9 5-9 5-9-5zM3 13l9 5 9-5" },
  { id: "contact", label: "Say hi", icon: "M4 5h16v11H10l-6 4z" },
];
const readTab = (): Tab => {
  const h = location.hash.slice(1);
  if (h === "layers" || h === "process") return "studio";
  return TABS.find((t) => t.id === h)?.id ?? "home";
};

const isLive = (w: Work) => w.url?.startsWith("http") ?? false;
const ext = (u?: string) =>
  u?.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {};
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

type Open = (w: Work, from?: Element | null) => void;

// Kept referenced so the browser holds on to them: Work then paints with its images in place.
let warm: HTMLImageElement[] = [];
function warmImages() {
  if (warm.length) return;
  warm = works.map((w) => {
    const img = new Image();
    img.src = w.image;
    img.decode().catch(() => {});
    return img;
  });
}

/** A highlight whose leading edge moves first and trailing edge catches up. */
function useLiquid(index: number) {
  const ref = useRef<HTMLDivElement>(null);
  const prev = useRef(index);
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    const place = () => {
      const el = root.querySelectorAll<HTMLElement>("[data-seg]")[index];
      if (!el) return;
      root.style.setProperty("--l", `${el.offsetLeft}px`);
      root.style.setProperty("--r", `${root.clientWidth - el.offsetLeft - el.offsetWidth}px`);
    };
    if (index !== prev.current) root.dataset.dir = index > prev.current ? "fwd" : "back";
    prev.current = index;
    place();
    const ro = new ResizeObserver(place);
    ro.observe(root);
    return () => ro.disconnect();
  }, [index]);
  return ref;
}

function Logo() {
  return (
    <span className="brand-mark" aria-hidden="true">
      <i /><i /><i />
    </span>
  );
}

function TabBar({ tab, go, open }: { tab: Tab; go: (t: Tab) => void; open: Open }) {
  const [hover, setHover] = useState<number | null>(null);
  const [peek, setPeek] = useState(false);
  const active = TABS.findIndex((t) => t.id === tab);
  const ref = useLiquid(hover ?? active);
  const g = useRef({ x: 0, timer: 0, moved: false, held: false });

  const at = (x: number) => {
    const r = ref.current!.getBoundingClientRect();
    return Math.min(TABS.length - 1, Math.max(0, Math.floor(((x - r.left) / r.width) * TABS.length)));
  };
  const end = () => {
    clearTimeout(g.current.timer);
    setHover(null);
  };

  useEffect(() => {
    if (!peek) return;
    const key = (e: KeyboardEvent) => e.key === "Escape" && setPeek(false);
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [peek]);

  return (
    <>
      {peek && <div className="scrim" onPointerDown={() => setPeek(false)} />}
      <div className="dock">
        {peek && (
          <div className="peek" role="menu">
            <p>Latest projects</p>
            {works.slice(0, 3).map((w, k) => (
              <button
                key={w.id}
                role="menuitem"
                style={{ "--i": 2 - k } as React.CSSProperties}
                onClick={() => { setPeek(false); open(w); }}
              >
                <img src={w.image} alt="" />
                {w.title}
              </button>
            ))}
          </div>
        )}
        <nav
          className={`tabs ${hover !== null ? "dragging" : ""}`}
          aria-label="Main"
          ref={ref as React.RefObject<HTMLElement & HTMLDivElement>}
          onContextMenu={(e) => e.preventDefault()}
          onPointerDown={(e) => {
            if (e.button !== 0) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            const i = at(e.clientX);
            g.current = { x: e.clientX, moved: false, held: false, timer: 0 };
            setHover(i);
            if (TABS[i].id === "work")
              g.current.timer = window.setTimeout(() => {
                g.current.held = true;
                setPeek(true);
                navigator.vibrate?.(8);
              }, 450);
          }}
          onPointerMove={(e) => {
            if (hover === null || g.current.held) return;
            if (Math.abs(e.clientX - g.current.x) > 8) {
              g.current.moved = true;
              clearTimeout(g.current.timer);
            }
            if (g.current.moved) setHover(at(e.clientX));
          }}
          onPointerUp={(e) => {
            if (hover === null) return;
            const i = at(e.clientX);
            end();
            if (!g.current.held) { setPeek(false); go(TABS[i].id); }
          }}
          onPointerCancel={end}
        >
          <span className="liquid" aria-hidden="true" />
          {TABS.map((t) => (
            <button
              key={t.id}
              data-seg
              aria-current={t.id === tab ? "page" : undefined}
              // pointer input is handled by the bar; this covers keyboard activation
              onClick={(e) => e.detail === 0 && go(t.id)}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d={t.icon} /></svg>
              <span>{t.label}</span>
            </button>
          ))}
        </nav>
      </div>
    </>
  );
}

function Home({ go, open }: { go: (t: Tab) => void; open: Open }) {
  const [front, setFront] = useState(0);
  const latest = works.slice(0, 3);
  const seg = useLiquid(front);
  const drag = useRef({ x: 0, swiped: false });
  return (
    <section className="home">
      <div className="home-copy">
        <h1>Websites built to <em>grow</em> your business.</h1>
        <p className="lede">
          I’m Michael, founder of MCD Webs. I design and develop business websites,
          online stores and web applications, from first concept to launch.
        </p>
        <div className="actions">
          <button className="btn btn-light" onClick={() => go("work")}>View projects</button>
          <button className="btn btn-quiet" onClick={() => go("contact")}>Start a project</button>
        </div>
      </div>
      <div className="showcase">
      <div
        className="deck"
        onPointerDown={(e) => { drag.current = { x: e.clientX, swiped: false }; }}
        onPointerUp={(e) => {
          const dx = e.clientX - drag.current.x;
          if (Math.abs(dx) < 40) return;
          drag.current.swiped = true;
          setFront((front + (dx < 0 ? 1 : 2)) % 3);
        }}
        onClickCapture={(e) => {
          if (drag.current.swiped && e.detail !== 0) e.stopPropagation();
          drag.current.swiped = false;
        }}
      >
        {latest.map((w, k) => {
          const pos = (k - front + 3) % 3;
          return (
            <button
              key={w.id}
              className="deck-card"
              data-pos={pos}
              aria-label={pos ? `Bring ${w.title} to the front` : `Open ${w.title}`}
              onClick={(e) => (pos ? setFront(k) : open(w, e.currentTarget))}
            >
              <img src={w.image} alt="" draggable={false} />
              {pos === 0 && <span className="deck-open" aria-hidden="true">Open project ↗</span>}
            </button>
          );
        })}
      </div>
      <div className="seg deck-seg" ref={seg} role="group" aria-label="Choose a project">
        <span className="liquid" aria-hidden="true" />
        {latest.map((w, k) => (
          <button key={w.id} data-seg aria-pressed={k === front} onClick={() => setFront(k)}>
            {w.title}
          </button>
        ))}
      </div>
      <p className="deck-caption" aria-live="polite" key={latest[front].id}>{latest[front].category}</p>
      </div>
    </section>
  );
}

function WorkScreen({ open }: { open: Open }) {
  return (
    <section className="work">
      <header className="screen-head">
        <h1>The <em>work</em></h1>
      </header>
      <div className="grid">
        {works.map((w) => (
          <button
            key={w.id}
            className="tile"
            onClick={(e) => open(w, e.currentTarget.querySelector(".tile-shot"))}
          >
            <span className="tile-shot" data-shot={w.id}>
              <img src={w.image} alt="" decoding="sync" />
            </span>
            <span className="tile-meta">
              <b>{w.title}</b>
              <span>{w.category}{isLive(w) ? "" : " · Concept"}</span>
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}

const SERVICES = [
  { t: "Websites", d: "For a business, a person or a place. Fast on a phone, easy to find on Google, in Hebrew, English or both." },
  { t: "Online stores", d: "Products, cart and checkout that feel like your brand, plus a way for you to run it without calling me." },
  { t: "Web apps", d: "When a site isn’t enough: accounts, bookings, marketplaces, dashboards. Reacho is one of these." },
  { t: "Bots and automations", d: "The thing you copy and paste every week, done for you. Connected to the tools you already use." },
];
const CHAT = [
  { me: false, t: "I have a business and an idea for a site. Not sure where to start." },
  { me: true, t: "Start by telling me who it’s for and what you want them to do. That’s the whole brief." },
  { me: false, t: "And then?" },
  { me: true, t: "I show you the design before I write the code. We change it until it feels like you." },
  { me: false, t: "When do I see it working?" },
  { me: true, t: "While I build it. You get a link, you try it on your phone, you tell me what’s off." },
  { me: false, t: "And after it’s live?" },
  { me: true, t: "I’m still on WhatsApp." },
];

function Studio({ go }: { go: (t: Tab) => void }) {
  const [openRow, setOpenRow] = useState(0);
  const chat = useRef<HTMLOListElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setSeen(true); io.disconnect(); }
    });
    if (chat.current) io.observe(chat.current);
    return () => io.disconnect();
  }, []);
  return (
    <section className="studio">
      <h1 className="sr">Studio</h1>
      <div className="studio-grid">
        <div>
          <h2>What I make</h2>
          <ul className="rows">
            {SERVICES.map((s, k) => (
              <li key={s.t} className={k === openRow ? "on" : ""}>
                <button aria-expanded={k === openRow} onClick={() => setOpenRow(k === openRow ? -1 : k)}>
                  {s.t}<i aria-hidden="true" />
                </button>
                <div className="row-body"><div><p>{s.d}</p></div></div>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2>How it goes</h2>
          <ol className={`chat ${seen ? "" : "waiting"}`} ref={chat}>
            {CHAT.map((m, k) => (
              <li key={k} className={m.me ? "me" : "you"} style={{ "--i": k } as React.CSSProperties}>
                <span className="sr">{m.me ? "Michael: " : "You: "}</span>{m.t}
              </li>
            ))}
          </ol>
          <button className="btn btn-light" onClick={() => go("contact")}>
            <svg className="btn-icon" viewBox="0 0 24 24" aria-hidden="true"><path d={TABS[3].icon} /></svg>
            Start this conversation
          </button>
        </div>
      </div>
    </section>
  );
}

function Contact() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");
  const [err, setErr] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !message) {
      setState("error");
      setErr("Please add your email and a message.");
      return;
    }
    setState("busy");
    try {
      const r = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, message }),
      });
      const data = await r.json();
      if (!r.ok || !data.success) throw new Error(data.error);
      setState("done");
      setName("");
      setEmail("");
      setMessage("");
    } catch {
      setState("error");
      setErr("Couldn’t send that. Please try again, or message me on WhatsApp.");
    }
  };

  return (
    <section className="contact">
      <div>
        <header className="screen-head">
          <h1>What are we <em>building?</em></h1>
        </header>
        <p className="lede">A rough sentence is enough. I’ll come back with questions and a first idea.</p>
        <div className="reach">
          <a className="btn btn-wa" href={WA_URL} target="_blank" rel="noreferrer">Chat on WhatsApp</a>
          <a className="btn btn-quiet" href={`mailto:${EMAIL}`} title={EMAIL}>
            <svg className="btn-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18v12H3zM3 7l9 7 9-7" /></svg>
            Email me
          </a>
        </div>
      </div>
      <form className="composer" onSubmit={submit} noValidate>
        <label className="composer-main">
          <span className="sr">Message</span>
          <textarea
            rows={5}
            placeholder="I need a site for…"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            required
          />
        </label>
        <label>
          <span>Name</span>
          <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
        </label>
        <label>
          <span>Email</span>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
        </label>
        <button className={`btn btn-accent ${state}`} disabled={state === "busy"}>
          {state === "busy" ? "Sending…" : state === "done" ? "Sent ✓" : "Send"}
        </button>
        <p className="form-note" role="status" aria-live="polite">
          {state === "done" && "Thanks! I’ll be in touch soon."}
          {state === "error" && <span className="err">{err}</span>}
        </p>
      </form>
    </section>
  );
}

function Detail({ w, from, onClosed, step }: { w: Work; from: DOMRect | null; onClosed: () => void; step: (d: number) => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const closing = useRef(false);
  useLayoutEffect(() => {
    const d = ref.current;
    if (!d || d.open) return;
    d.showModal();
    if (reduced()) return;
    let start = "scale(0.94)";
    if (from) {
      const r = d.getBoundingClientRect();
      const x = from.left + from.width / 2 - (r.left + r.width / 2);
      const y = from.top + from.height / 2 - (r.top + r.height / 2);
      start = `translate(${x}px, ${y}px) scale(${Math.min(1, Math.max(0.35, from.width / r.width))})`;
    }
    d.animate([{ transform: start, opacity: 0.2 }, { transform: "none", opacity: 1 }], {
      duration: 320,
      easing: "cubic-bezier(0.22, 1, 0.36, 1)",
    });
  }, [from]);
  // have the neighbours ready before the arrows are pressed
  useEffect(() => {
    const i = works.findIndex((x) => x.id === w.id);
    for (const k of [1, works.length - 1]) new Image().src = works[(i + k) % works.length].image;
  }, [w.id]);
  const close = () => {
    const d = ref.current;
    if (closing.current) return;
    if (!d || reduced()) return onClosed();
    closing.current = true;
    d.classList.add("closing");
    d.animate([{ opacity: 1 }, { opacity: 0, transform: "scale(0.96)" }], {
      duration: 160,
      easing: "ease-out",
      fill: "forwards",
    }).finished.then(onClosed, onClosed);
  };
  return (
    <dialog
      ref={ref}
      className="detail"
      aria-labelledby="detail-title"
      onCancel={(e) => { e.preventDefault(); close(); }}
      onClick={(e) => e.target === e.currentTarget && close()}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") step(1);
        if (e.key === "ArrowLeft") step(-1);
      }}
    >
      <div className="detail-body">
        <div className="detail-shot">
          <img key={w.id} src={w.image} alt={`${w.title} website`} />
        </div>
        <div className="detail-info">
          <p>{w.category}{isLive(w) ? "" : " · Concept"}</p>
          <h2 id="detail-title">{w.title}</h2>
          <p className="detail-blurb">{w.blurb}</p>
          <div className="detail-actions">
            <a className="btn btn-light" href={w.url} {...ext(w.url)}>Visit site ↗</a>
            <button className="btn btn-quiet round" onClick={() => step(-1)} aria-label="Previous project">←</button>
            <button className="btn btn-quiet round" onClick={() => step(1)} aria-label="Next project">→</button>
          </div>
        </div>
        <button className="detail-close" onClick={close} aria-label="Close">✕</button>
      </div>
    </dialog>
  );
}

export default function App() {
  const [tab, setTab] = useState<Tab>(readTab);
  const [dir, setDir] = useState(1);
  const [sel, setSel] = useState<string | null>(null);
  const current = useRef(tab);

  useEffect(() => {
    // after the first screen has had a moment to load its own images
    const t = setTimeout(warmImages, 600);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const on = () => {
      const next = readTab();
      const idx = (t: Tab) => TABS.findIndex((x) => x.id === t);
      if (next === current.current) return;
      setDir(idx(next) > idx(current.current) ? 1 : -1);
      current.current = next;
      setTab(next);
      setSel(null);
      scrollTo(0, 0);
    };
    addEventListener("hashchange", on);
    return () => removeEventListener("hashchange", on);
  }, []);

  const go = useCallback((t: Tab) => { location.hash = t; }, []);
  const [from, setFrom] = useState<DOMRect | null>(null);
  const open = useCallback<Open>((w, el) => {
    setFrom(el?.getBoundingClientRect() ?? null);
    setSel(w.id);
  }, []);
  const close = useCallback(() => setSel(null), []);
  const step = (d: number) => {
    const i = works.findIndex((w) => w.id === sel);
    setSel(works[(i + d + works.length) % works.length].id);
  };
  const selected = works.find((w) => w.id === sel);

  return (
    <>
      <header className="top">
        <a href="#home" className="brand"><Logo />mcd webs</a>
      </header>
      <main key={tab} className="screen" style={{ "--dir": dir } as React.CSSProperties}>
        {tab === "home" && <Home go={go} open={open} />}
        {tab === "work" && <WorkScreen open={open} />}
        {tab === "studio" && <Studio go={go} />}
        {tab === "contact" && <Contact />}
      </main>
      <TabBar tab={tab} go={go} open={open} />
      {selected && <Detail w={selected} from={from} onClosed={close} step={step} />}
    </>
  );
}
