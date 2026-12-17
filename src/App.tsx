import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import { works, type Work } from "./projects";
import { T, type Lang } from "./i18n";

const LangContext = createContext<Lang>("en");
const useLang = () => {
  const lang = useContext(LangContext);
  return { lang, t: T[lang], rtl: lang === "he" };
};
const localize = (w: Work, lang: Lang): Work => (lang === "he" ? { ...w, ...w.he } : w);

const EMAIL = "mcdwebs4135@gmail.com";
const WA_NUMBER = "972543644512";

type Tab = "home" | "work" | "studio" | "contact";
type Route = { lang: Lang; tab: Tab };
const TABS: { id: Tab; icon: string }[] = [
  { id: "home", icon: "M4 11l8-7 8 7v9h-5v-6H9v6H4z" },
  { id: "work", icon: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" },
  { id: "studio", icon: "M12 3l9 5-9 5-9-5zM3 13l9 5 9-5" },
  { id: "contact", icon: "M4 5h16v11H10l-6 4z" },
];
const pathOf = ({ lang, tab }: Route) => {
  const page = tab === "home" ? "" : `/${tab}`;
  return lang === "he" ? `/he${page}` : page || "/";
};
const routeFromPath = (path: string): Route => {
  const parts = path.split("/").filter(Boolean);
  const lang: Lang = parts[0] === "he" ? "he" : "en";
  if (lang === "he") parts.shift();
  return { lang, tab: TABS.find((t) => t.id === parts[0])?.id ?? "home" };
};
// Set before React renders: the tab highlight measures itself and needs the right direction.
const applyLang = (lang: Lang) => {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "he" ? "rtl" : "ltr";
};
const readRoute = (): Route => {
  // links shared before the site had real URLs: /#work, /#studio ...
  const h = location.hash.slice(1);
  const legacy = h === "layers" || h === "process" ? "studio" : TABS.find((t) => t.id === h)?.id;
  if (legacy) history.replaceState(null, "", pathOf({ lang: "en", tab: legacy }));
  const route = routeFromPath(location.pathname);
  applyLang(route.lang);
  return route;
};

const isLive = (w: Work) => w.url?.startsWith("http") ?? false;
const ext = (u?: string) =>
  u?.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {};
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

const Title = ({ w }: { w: Work }) =>
  w.logo ? (
    <img className="work-logo" src={w.logo.src} alt={w.title} style={{ height: `${w.logo.height}em` }} decoding="sync" />
  ) : (
    <>{w.title}</>
  );

type Open = (w: Work, from?: Element | null) => void;

// Kept referenced so the browser holds on to them: Work then paints with its images in place.
let warm: HTMLImageElement[] = [];
function warmImages() {
  if (warm.length) return;
  warm = works.flatMap((w) => (w.logo ? [w.image, w.logo.src] : [w.image])).map((src) => {
    const img = new Image();
    img.src = src;
    img.decode().catch(() => {});
    return img;
  });
}

/** A highlight whose leading edge moves first and trailing edge catches up. */
function useLiquid(index: number) {
  const { rtl } = useLang();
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
    if (index !== prev.current) root.dataset.dir = index > prev.current !== rtl ? "fwd" : "back";
    prev.current = index;
    place();
    const ro = new ResizeObserver(place);
    ro.observe(root);
    return () => ro.disconnect();
  }, [index, rtl]);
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
  const { lang, t: tx, rtl } = useLang();
  const [hover, setHover] = useState<number | null>(null);
  const [peek, setPeek] = useState(false);
  const active = TABS.findIndex((t) => t.id === tab);
  const ref = useLiquid(hover ?? active);
  const g = useRef({ x: 0, timer: 0, moved: false, held: false });

  const at = (x: number) => {
    const r = ref.current!.getBoundingClientRect();
    const offset = rtl ? r.right - x : x - r.left;
    return Math.min(TABS.length - 1, Math.max(0, Math.floor((offset / r.width) * TABS.length)));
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
            <p>{tx.latest}</p>
            {works.slice(0, 3).map((w, k) => (
              <button
                key={w.id}
                role="menuitem"
                style={{ "--i": 2 - k } as React.CSSProperties}
                onClick={() => { setPeek(false); open(w); }}
              >
                <img src={w.image} alt="" />
                {localize(w, lang).title}
              </button>
            ))}
          </div>
        )}
        <nav
          className={`tabs ${hover !== null ? "dragging" : ""}`}
          aria-label={tx.nav}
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
              <span>{tx.tabs[t.id]}</span>
            </button>
          ))}
        </nav>
      </div>
    </>
  );
}

function Home({ go, open }: { go: (t: Tab) => void; open: Open }) {
  const { lang, t, rtl } = useLang();
  const [front, setFront] = useState(0);
  const latest = works.slice(0, 3).map((w) => localize(w, lang));
  const seg = useLiquid(front);
  const drag = useRef({ x: 0, swiped: false });
  return (
    <section className="home">
      <div className="home-copy">
        <h1>{t.home.h1[0]}<em>{t.home.h1[1]}</em>{t.home.h1[2]}</h1>
        <p className="lede">{t.home.lede}</p>
        <div className="actions">
          <button className="btn btn-light" onClick={() => go("work")}>{t.home.view}</button>
          <button className="btn btn-quiet" onClick={() => go("contact")}>{t.home.start}</button>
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
          setFront((front + (dx < 0 !== rtl ? 1 : 2)) % 3);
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
              aria-label={`${pos ? t.home.frontLabel : t.home.openLabel} ${w.title}`}
              onClick={(e) => (pos ? setFront(k) : open(w, e.currentTarget))}
            >
              <img src={w.image} alt="" draggable={false} />
              {pos === 0 && <span className="deck-open" aria-hidden="true">{t.home.open}</span>}
            </button>
          );
        })}
      </div>
      <div className="seg deck-seg" ref={seg} role="group" aria-label={t.home.choose}>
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
  const { lang, t } = useLang();
  return (
    <section className="work">
      <header className="screen-head">
        <h1>{t.work.h1[0]}<em>{t.work.h1[1]}</em>{t.work.h1[2]}</h1>
      </header>
      <div className="grid">
        {works.map((x) => localize(x, lang)).map((w) => (
          <button
            key={w.id}
            className="tile"
            onClick={(e) => open(w, e.currentTarget.querySelector(".tile-shot"))}
          >
            <span className="tile-shot" data-shot={w.id}>
              <img src={w.image} alt="" decoding="sync" />
            </span>
            <span className="tile-meta">
              <b><Title w={w} /></b>
              <span>{w.category}{isLive(w) ? "" : ` · ${t.work.concept}`}</span>
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}

function Studio({ go }: { go: (t: Tab) => void }) {
  const { t } = useLang();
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
      <h1 className="sr">{t.studio.title}</h1>
      <div className="studio-grid">
        <div>
          <h2>{t.studio.make}</h2>
          <ul className="rows">
            {t.studio.services.map((s, k) => (
              <li key={k} className={k === openRow ? "on" : ""}>
                <button aria-expanded={k === openRow} onClick={() => setOpenRow(k === openRow ? -1 : k)}>
                  {s.t}<i aria-hidden="true" />
                </button>
                <div className="row-body"><div><p>{s.d}</p></div></div>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2>{t.studio.how}</h2>
          <ol className={`chat ${seen ? "" : "waiting"}`} ref={chat}>
            {t.studio.chat.map((m, k) => (
              <li key={k} className={k % 2 ? "me" : "you"} style={{ "--i": k } as React.CSSProperties}>
                <span className="sr">{k % 2 ? t.studio.me : t.studio.you}</span>{m}
              </li>
            ))}
          </ol>
          <button className="btn btn-light" onClick={() => go("contact")}>
            <svg className="btn-icon" viewBox="0 0 24 24" aria-hidden="true"><path d={TABS[3].icon} /></svg>
            {t.studio.cta}
          </button>
        </div>
      </div>
    </section>
  );
}

function Contact() {
  const { t } = useLang();
  const c = t.contact;
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");
  const [err, setErr] = useState<"missing" | "failed">("missing");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !message) {
      setState("error");
      setErr("missing");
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
      setErr("failed");
    }
  };

  return (
    <section className="contact">
      <div>
        <header className="screen-head">
          <h1>{c.h1[0]}<em>{c.h1[1]}</em>{c.h1[2]}</h1>
        </header>
        <p className="lede">{c.lede}</p>
        <div className="reach">
          <a className="btn btn-wa" href={`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(c.waText)}`} target="_blank" rel="noreferrer">{c.wa}</a>
          <a className="btn btn-quiet" href={`mailto:${EMAIL}`} title={EMAIL}>
            <svg className="btn-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18v12H3zM3 7l9 7 9-7" /></svg>
            {c.mail}
          </a>
        </div>
      </div>
      <form className="composer" onSubmit={submit} noValidate>
        <label className="composer-main">
          <span className="sr">{c.message}</span>
          <textarea
            rows={5}
            placeholder={c.placeholder}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            required
          />
        </label>
        <label>
          <span>{c.name}</span>
          <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
        </label>
        <label>
          <span>{c.email}</span>
          <input type="email" dir="ltr" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
        </label>
        <button className={`btn btn-accent ${state}`} disabled={state === "busy"}>
          {state === "busy" ? c.sending : state === "done" ? c.sent : c.send}
        </button>
        <p className="form-note" role="status" aria-live="polite">
          {state === "done" && c.thanks}
          {state === "error" && <span className="err">{c[err]}</span>}
        </p>
      </form>
    </section>
  );
}

function Detail({ w, from, onClosed, step }: { w: Work; from: DOMRect | null; onClosed: () => void; step: (d: number) => void }) {
  const { t, rtl } = useLang();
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
        if (e.key === "ArrowRight") step(rtl ? -1 : 1);
        if (e.key === "ArrowLeft") step(rtl ? 1 : -1);
      }}
    >
      <div className="detail-body">
        <div className="detail-shot">
          <img key={w.id} src={w.image} alt={w.title} />
        </div>
        <div className="detail-info">
          <p>{w.category}{isLive(w) ? "" : ` · ${t.work.concept}`}</p>
          <h2 id="detail-title"><Title w={w} /></h2>
          <p className="detail-blurb">{w.blurb}</p>
          <div className="detail-actions">
            <a className="btn btn-light" href={w.url} {...ext(w.url)}>{t.detail.visit}</a>
            <button className="btn btn-quiet round" onClick={() => step(-1)} aria-label={t.detail.prev}>{t.detail.back}</button>
            <button className="btn btn-quiet round" onClick={() => step(1)} aria-label={t.detail.next}>{t.detail.forward}</button>
          </div>
        </div>
        <button className="detail-close" onClick={close} aria-label={t.detail.close}>✕</button>
      </div>
    </dialog>
  );
}

export default function App({ path }: { path?: string }) {
  const [route, setRoute] = useState<Route>(() => (path ? routeFromPath(path) : readRoute()));
  const { lang, tab } = route;
  const rtl = lang === "he";
  const [dir, setDir] = useState(1);
  const [sel, setSel] = useState<string | null>(null);
  const current = useRef(route);

  useEffect(() => {
    // after the first screen has had a moment to load its own images
    const t = setTimeout(warmImages, 600);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const on = () => {
      const next = readRoute();
      const idx = (t: Tab) => TABS.findIndex((x) => x.id === t);
      const prev = current.current;
      current.current = next;
      setRoute(next);
      if (next.tab === prev.tab) return;
      setDir(idx(next.tab) > idx(prev.tab) ? 1 : -1);
      setSel(null);
      scrollTo(0, 0);
    };
    addEventListener("popstate", on);
    return () => removeEventListener("popstate", on);
  }, []);

  useEffect(() => {
    document.title = T[lang].meta[tab].title;
  }, [lang, tab]);

  const navigate = useCallback((to: Route) => {
    if (location.pathname !== pathOf(to)) history.pushState(null, "", pathOf(to));
    dispatchEvent(new PopStateEvent("popstate"));
  }, []);
  const go = useCallback((t: Tab) => navigate({ lang, tab: t }), [lang, navigate]);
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
  const link = (to: Route) => ({
    href: pathOf(to),
    onClick: (e: React.MouseEvent) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      navigate(to);
    },
  });
  const other: Lang = rtl ? "en" : "he";

  return (
    <LangContext.Provider value={lang}>
      <header className="top">
        <a {...link({ lang, tab: "home" })} className="brand">
          <Logo />mcd webs
        </a>
        <a {...link({ lang: other, tab })} className="lang" lang={other}>
          {T[lang].switchTo}
        </a>
      </header>
      <main key={tab} className="screen" style={{ "--dir": rtl ? -dir : dir } as React.CSSProperties}>
        {tab === "home" && <Home go={go} open={open} />}
        {tab === "work" && <WorkScreen open={open} />}
        {tab === "studio" && <Studio go={go} />}
        {tab === "contact" && <Contact />}
      </main>
      <TabBar tab={tab} go={go} open={open} />
      {selected && <Detail w={localize(selected, lang)} from={from} onClosed={close} step={step} />}
    </LangContext.Provider>
  );
}
