import "./summary.css";
import "./laptop.css";
import "./cta.css";
import "./gallery.css";
import { PROJECTS, type Project, type Shot, type Step } from "./data";
import { STORIES } from "./stories";
import { mountStory, type StoryController } from "./story";

function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attrs: Record<string, string> | null,
  ...kids: Array<Node | string | null | undefined | false>
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (attrs) {
    for (const [key, value] of Object.entries(attrs)) {
      if (key === "class") node.className = value;
      else node.setAttribute(key, value);
    }
  }
  for (const kid of kids) {
    if (kid === null || kid === undefined || kid === false) continue;
    node.append(kid instanceof Node ? kid : document.createTextNode(kid));
  }
  return node;
}

function setDrawer(drawer: HTMLElement, button: HTMLButtonElement | null, open: boolean): void {
  drawer.classList.toggle("open", open);
  drawer.inert = !open;
  drawer.setAttribute("aria-hidden", open ? "false" : "true");
  if (!button) return;
  button.setAttribute("aria-expanded", open ? "true" : "false");
  button.textContent = open ? "− HIDE DETAILS" : "+ DETAILS";
  if (!open && document.activeElement instanceof Node && drawer.contains(document.activeElement)) {
    button.focus();
  }
}

function setupField(canvas: HTMLCanvasElement, motion: MediaQueryList, pointer: { x: number; y: number; on: boolean }, scrollOf: () => number): void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  let raf = 0;
  let width = 0;
  let height = 0;
  let visible = true;
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  const stars = Array.from({ length: 96 }, () => {
    const x = Math.random();
    const y = Math.random();
    return { x, y, ox: x, oy: y, z: Math.random() * 0.75 + 0.25, p: Math.random() * 6.28 };
  });

  const size = () => {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = Math.max(1, Math.floor(width * dpr));
    canvas.height = Math.max(1, Math.floor(height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const draw = (time: number) => {
    ctx.clearRect(0, 0, width, height);
    const reduce = motion.matches;
    const drift = reduce ? 0 : 0.00005 + scrollOf() * 0.00012;
    for (const star of stars) {
      if (!reduce) {
        star.x += (star.ox - star.x) * 0.02;
        star.y += (star.oy - star.y) * 0.02;
        star.x -= drift * star.z;
        if (star.x < 0) star.x += 1;
        if (pointer.on && width > 0) {
          const dx = pointer.x - star.x * width;
          const dy = pointer.y - star.y * height;
          const dist = Math.hypot(dx, dy);
          if (dist < 140 && dist > 1) {
            const push = ((140 - dist) / 140) * 0.012;
            star.x -= (dx / width) * push;
            star.y -= (dy / height) * push;
          }
        }
      }
      const twinkle = reduce ? 0.7 : 0.4 + 0.45 * Math.sin(time / 800 + star.p);
      ctx.globalAlpha = twinkle * star.z;
      ctx.fillStyle = star.z > 0.82 ? "#C9D0FF" : "#FFFFFF";
      ctx.fillRect(star.x * width, star.y * height, star.z * 1.7, star.z * 1.7);
    }
    ctx.lineWidth = 1;
    for (let i = 0; i < stars.length; i += 1) {
      const a = stars[i];
      if (!a) continue;
      for (let j = i + 1; j < stars.length; j += 1) {
        const b = stars[j];
        if (!b) continue;
        const dx = (a.x - b.x) * width;
        const dy = (a.y - b.y) * height;
        const dist = Math.hypot(dx, dy);
        if (dist > 108) continue;
        ctx.globalAlpha = (1 - dist / 108) * 0.28;
        ctx.strokeStyle = "#8EA0FF";
        ctx.beginPath();
        ctx.moveTo(a.x * width, a.y * height);
        ctx.lineTo(b.x * width, b.y * height);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
    if (!reduce && visible && !document.hidden) raf = requestAnimationFrame(draw);
  };

  const start = () => {
    cancelAnimationFrame(raf);
    size();
    raf = requestAnimationFrame(draw);
  };

  start();
  new ResizeObserver(() => {
    size();
    if (motion.matches) draw(performance.now());
  }).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? true;
    if (visible) start();
    else cancelAnimationFrame(raf);
  }).observe(canvas);
  motion.addEventListener("change", start);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) cancelAnimationFrame(raf);
    else start();
  });
}

function setupFlow(flow: HTMLElement, steps: Step[], motion: MediaQueryList): () => void {
  const buttons = [...flow.querySelectorAll<HTMLButtonElement>(".step")];
  const next = flow.querySelector<HTMLButtonElement>(".step-next");
  const bar = flow.querySelector<HTMLElement>(".flow-bar > span");
  if (!next || !bar) return () => undefined;

  let index = 0;
  let timer = 0;
  let hovering = false;
  let touchLatched = false;

  const paint = () => {
    buttons.forEach((button, step) => {
      const on = step === index;
      button.classList.toggle("on", on);
      button.classList.toggle("done", step < index);
      button.setAttribute("aria-pressed", on ? "true" : "false");
    });
    bar.style.width = `${((index + 1) / steps.length) * 100}%`;
    next.textContent = `STEP ${String(index + 1).padStart(2, "0")} OF ${String(steps.length).padStart(2, "0")} ▸`;
    next.setAttribute("aria-label", `Next step. Currently step ${index + 1} of ${steps.length}`);
  };

  const stop = () => {
    if (timer) window.clearInterval(timer);
    timer = 0;
  };

  const start = () => {
    if (timer || motion.matches) return;
    timer = window.setInterval(() => {
      index = (index + 1) % steps.length;
      paint();
    }, 1100);
  };

  const sync = () => {
    if ((hovering || touchLatched) && !motion.matches) start();
    else stop();
  };

  flow.addEventListener("mouseenter", () => {
    hovering = true;
    sync();
  });
  flow.addEventListener("mouseleave", () => {
    hovering = false;
    sync();
  });
  flow.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse") return;
    touchLatched = true;
    sync();
  });
  document.addEventListener("pointerdown", (event) => {
    if (!touchLatched || flow.contains(event.target as Node | null)) return;
    touchLatched = false;
    sync();
  });
  const restartIfRunning = () => {
    if (!timer) return;
    stop();
    start();
  };
  next.addEventListener("click", () => {
    index = (index + 1) % steps.length;
    paint();
    restartIfRunning();
  });
  buttons.forEach((button, step) => {
    button.addEventListener("click", () => {
      index = step;
      paint();
      restartIfRunning();
    });
  });
  motion.addEventListener("change", sync);
  paint();

  return () => {
    hovering = false;
    touchLatched = false;
    stop();
  };
}

function reveal(card: HTMLElement): void {
  if (card.dataset.revealed === "1") return;
  card.dataset.revealed = "1";
  card.classList.add("in");
  window.setTimeout(() => card.classList.add("settled"), 900);
}


let lightbox: HTMLDialogElement | null = null;
let lbList: Shot[] = [];
let lbIndex = 0;
let lbName = "";
let lbPaint = () => undefined as void;

function openLightbox(shots: Shot[], start: number, projectName: string): void {
  if (!lightbox) {
    const image = h("img", { class: "lb-image", alt: "" });
    const caption = h("p", { class: "lb-caption" });
    const count = h("span", { class: "lb-count" });
    const prev = h("button", { type: "button", class: "ghost lb-prev", "aria-label": "Previous screenshot" }, "‹ Previous");
    const next = h("button", { type: "button", class: "ghost lb-next", "aria-label": "Next screenshot" }, "Next ›");
    const close = h("button", { type: "button", class: "ghost lb-close", "aria-label": "Close screenshot" }, "Close ✕");
    lightbox = h(
      "dialog",
      { class: "lightbox", "aria-label": "Screenshot viewer" },
      h("div", { class: "lb-bar" }, count, close),
      h("div", { class: "lb-stage" }, prev, image, next),
      caption,
    ) as HTMLDialogElement;
    document.body.append(lightbox);
    lbPaint = () => {
      const shot = lbList[lbIndex];
      if (!shot) return;
      image.src = import.meta.env.BASE_URL + shot.src;
      image.alt = shot.alt;
      caption.textContent = lbName + " · " + shot.caption;
      count.textContent = String(lbIndex + 1).padStart(2, "0") + " OF " + String(lbList.length).padStart(2, "0");
      prev.hidden = lbList.length < 2;
      next.hidden = lbList.length < 2;
    };
    prev.addEventListener("click", () => {
      lbIndex = (lbIndex - 1 + lbList.length) % lbList.length;
      lbPaint();
    });
    next.addEventListener("click", () => {
      lbIndex = (lbIndex + 1) % lbList.length;
      lbPaint();
    });
    close.addEventListener("click", () => lightbox?.close());
    lightbox.addEventListener("click", (event) => {
      if (event.target === lightbox) lightbox?.close();
    });
    lightbox.addEventListener("keydown", (event) => {
      if (event.key === "ArrowRight") next.click();
      if (event.key === "ArrowLeft") prev.click();
    });
  }
  lbList = shots;
  lbIndex = start;
  lbName = projectName;
  lbPaint();
  lightbox.showModal();
}

function createGallery(project: Project): HTMLElement {
  const strip = h("div", { class: "gallery-strip" });
  if (project.shots.length === 0) {
    strip.append(h("p", { class: "gallery-empty" }, "No public screenshots yet."));
  }
  project.shots.forEach((shot, index) => {
    const img = h("img", {
      src: import.meta.env.BASE_URL + shot.src,
      alt: shot.alt,
      loading: "lazy",
      decoding: "async",
    });
    const button = h(
      "button",
      {
        type: "button",
        class: "shot shot-" + shot.device,
        "aria-label": "Open screenshot: " + shot.caption,
      },
      h("span", { class: "shot-frame" }, img),
      h("span", { class: "shot-caption" }, shot.caption),
    );
    button.addEventListener("click", () => openLightbox(project.shots, index, project.name));
    strip.append(button);
  });
  return h(
    "section",
    { class: "gallery", "aria-label": "Screenshots of " + project.name },
    h("div", { class: "gallery-head" }, h("span", { class: "gallery-label" }, "PLATFORM SCREENSHOTS")),
    strip,
  );
}

function createCard(project: Project, motion: MediaQueryList): { card: HTMLElement; stopFlow: () => void; story: StoryController; storyHost: HTMLElement } {
  const meta = h("div", { class: "meta" }, h("span", { class: "num" }, project.badge || project.version ? `${project.n} ·` : project.n));
  if (project.badge) meta.append(h("span", { class: "chip badge" }, project.badge));
  if (project.version) meta.append(h("span", { class: "chip version" }, project.version));

  const chips = h("div", { class: "chips" });
  for (const chip of project.chips) chips.append(h("span", { class: "chip" }, chip));

  const storyHost = h("div", { class: "story-host" });
  const story = mountStory(storyHost, STORIES[project.id] ?? STORIES.roster, motion);
  const figure = h("figure", { class: "media" }, storyHost);

  const tileDefs: { k: "ai" | "auto" | "flow"; label: string; body: string }[] = [
    { k: "ai", label: "Applied AI", body: project.ai },
    { k: "auto", label: "Automation", body: project.auto },
    { k: "flow", label: "Workflow streamlined", body: project.flow },
  ];
  const tiles = h("div", { class: "tiles" });
  for (const tile of tileDefs) {
    tiles.append(
      h(
        "div",
        { class: "tile", "data-kind": tile.k },
        h("div", { class: "tile-k" }, tile.label),
        h("p", null, tile.body),
      ),
    );
  }

  const steps = h("div", { class: "steps", role: "group", "aria-label": `How ${project.name} works` });
  project.steps.forEach((step, index) => {
    steps.append(
      h(
        "button",
        { type: "button", class: "step", "aria-pressed": "false" },
        h("span", { class: "k" }, `${String(index + 1).padStart(2, "0")} · ${step.k}`),
        h("span", { class: "t" }, step.t),
      ),
    );
  });
  const flow = h(
    "div",
    { class: "flow" },
    h(
      "div",
      { class: "flow-head" },
      h("span", { class: "flow-label" }, "HOW IT WORKS · HOVER OR TAP"),
      h("button", { type: "button", class: "ghost step-next" }, "STEP 01 OF 04 ▸"),
    ),
    steps,
    h("div", { class: "flow-bar", "aria-hidden": "true" }, h("span", null)),
  );

  const drawerId = `details-${project.id}`;
  const toggle = h(
    "button",
    { type: "button", class: "ghost", "aria-expanded": "false", "aria-controls": drawerId },
    "+ DETAILS",
  );
  const drawer = h(
    "div",
    { id: drawerId, class: "drawer", role: "region", "aria-label": `Details for ${project.name}`, "aria-hidden": "true" },
  );
  drawer.inert = true;
  const inner = h("div", { class: "drawer-inner" }, h("p", { class: "write" }, project.write));
  if (project.internal || project.badge) {
    const row = h("div", { class: "links" });
    if (project.internal) row.append(h("p", { class: "internal" }, "Internal tool"));
    else if (!project.links.length && project.badge) row.append(h("p", { class: "internal" }, "Proposal"));
    if (row.childElementCount) inner.append(row);
  }
  drawer.append(inner);
  toggle.addEventListener("click", () => setDrawer(drawer, toggle, !drawer.classList.contains("open")));

  const makeCta = () =>
    h(
      "a",
      {
        class: "cta",
        href: project.links[0]?.href ?? "#",
        target: "_blank",
        rel: "noopener noreferrer",
        "aria-label": "Open " + project.name + ", opens in a new tab",
      },
      "Open",
      h("span", { class: "cta-arrow", "aria-hidden": "true" }, "\u2197"),
    );
  const hasLink = project.links.length > 0;

  const card = h(
    "article",
    {
      class: "card",
      id: `p-${project.id}`,
      "data-id": project.id,
      "aria-labelledby": `name-${project.id}`,
    },
    h("div", { class: "card-head" }, meta, hasLink ? h("div", { class: "cta-top" }, makeCta()) : null),
    h("h2", { id: `name-${project.id}` }, project.name),
    chips,
    hasLink ? h("div", { class: "cta-row" }, makeCta()) : null,
    h("div", { class: "split" }, figure, tiles),
    project.shots.length ? createGallery(project) : null,
    flow,
    h("div", { class: "details" }, toggle, drawer),
  );

  card.addEventListener("pointermove", (event) => {
    if (motion.matches || event.pointerType !== "mouse" || !card.classList.contains("in")) return;
    const rect = card.getBoundingClientRect();
    const x = ((event.clientY - rect.top) / rect.height - 0.5) * -3;
    const y = ((event.clientX - rect.left) / rect.width - 0.5) * 4;
    card.style.transform = `perspective(1400px) rotateX(${x}deg) rotateY(${y}deg)`;
    card.style.setProperty("--mx", `${event.clientX - rect.left}px`);
    card.style.setProperty("--my", `${event.clientY - rect.top}px`);
  });
  const resetTilt = () => {
    card.style.transform = "";
  };
  card.addEventListener("pointerleave", resetTilt);
  card.addEventListener("pointercancel", resetTilt);

  if (motion.matches) reveal(card);
  else window.setTimeout(() => reveal(card), 1600);

  return { card, stopFlow: setupFlow(flow, project.steps, motion), story, storyHost };
}

function mount(root: HTMLElement): void {
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const canvas = h("canvas", { class: "stars", "aria-hidden": "true" });
  const glow = h("div", { class: "glow", "aria-hidden": "true" });
  const title = h("h1", { class: "reveal-title" });
  const lineA = h("span", { class: "headline-line" });
  const lineB = h("span", { class: "headline-line" });
  const addWord = (line: HTMLElement, word: string, index: number, accent = false) => {
    const inner = h("span", { class: accent ? "word-in accent-text" : "word-in" }, word);
    inner.style.animationDelay = `${90 + index * 70}ms`;
    line.append(h("span", { class: "word" }, inner));
  };
  ["Applied", "Agentic", "AI"].forEach((word, index) => addWord(lineA, word, index));
  addWord(lineB, "at", 3);
  addWord(lineB, "SUTD", 4, true);
  const library = h("span", { class: "word-in" }, h("span", { class: "accent-text" }, "Library"));
  library.style.animationDelay = `${90 + 5 * 70}ms`;
  lineB.append(h("span", { class: "word" }, library));
  title.append(lineA, lineB);
  const heroCopy = h(
    "div",
    { class: "hero-copy" },
    h("div", { class: "eyebrow rise" }, "SUTD LIBRARY · PROJECTS · 2026"),
    title,
    h("p", { class: "lede rise d2" }, "The library's work, reimagined."),
    h("div", { class: "hero-meta rise d3" }, "6 PROJECTS · AGENTIC AI · AUTOMATION · WORKFLOW"),
  );
  const hero = h(
    "header",
    { class: "hero" },
    h("div", { class: "mesh mesh-a", "aria-hidden": "true" }),
    h("div", { class: "mesh mesh-b", "aria-hidden": "true" }),
    glow,
    h("div", { class: "vignette", "aria-hidden": "true" }),
    canvas,
    heroCopy,
  );
  const pointer = { x: 0, y: 0, on: false };
  let scrollP = 0;
  hero.addEventListener("pointermove", (event) => {
    if (motion.matches || event.pointerType !== "mouse") return;
    const rect = hero.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    glow.style.left = `${x}%`;
    glow.style.top = `${y}%`;
    pointer.x = event.clientX - rect.left;
    pointer.y = event.clientY - rect.top;
    pointer.on = true;
    hero.style.setProperty("--px", `${(x - 50) / 50}`);
  });
  hero.addEventListener("pointerleave", () => {
    pointer.on = false;
  });

  let glowTimer = 0;
  let glowing: HTMLElement | null = null;
  const highlightCard = (card: HTMLElement) => {
    if (glowing) glowing.classList.remove("glow-hit");
    window.clearTimeout(glowTimer);
    // Restart the animation if the same box is clicked again.
    void card.offsetWidth;
    card.classList.add("glow-hit");
    glowing = card;
    glowTimer = window.setTimeout(() => {
      card.classList.remove("glow-hit");
      glowing = null;
    }, 1500);
  };

  const summary = h("nav", { class: "summary", "aria-label": "Project summary" });
  const summaryList = h("ol", { class: "summary-grid" });
  for (const project of PROJECTS) {
    const target = "#p-" + project.id;
    const stretch = h("a", {
      class: "summary-stretch",
      href: target,
      "aria-label": "Go to " + project.name + " details",
    });
    const box = h(
      "div",
      { class: "summary-box" },
      stretch,
      h(
        "span",
        { class: "summary-top" },
        h(
          "span",
          { class: "meta summary-meta" },
        h("span", { class: "num" }, project.badge ? `${project.n} ·` : project.n),
          project.badge ? h("span", { class: "chip badge" }, project.badge) : null,
          project.version
            ? h("span", { class: "chip version summary-version" }, project.version.replace(/^Version\s+/i, "v."))
            : null,
        ),
        project.links.length > 0
          ? h(
              "a",
              {
                class: "cta summary-cta",
                href: project.links[0]?.href ?? "#",
                target: "_blank",
                rel: "noopener noreferrer",
                "aria-label": "Open " + project.name + ", opens in a new tab",
              },
              "Open",
              h("span", { class: "cta-arrow", "aria-hidden": "true" }, "\u2197"),
            )
          : null,
      ),
      h("span", { class: "summary-name" }, project.name),
      h("span", { class: "summary-text" }, project.summary),
      h("span", { class: "summary-benefit" }, project.benefit),
    );
    stretch.addEventListener("click", (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
      const card = document.getElementById("p-" + project.id);
      if (!card) return;
      event.preventDefault();
      history.replaceState(null, "", target);
      if (motion.matches) {
        card.scrollIntoView({ behavior: "auto", block: "start" });
        highlightCard(card);
        return;
      }
      // Start the glow once the smooth scroll has landed on the card: poll until the
      // scroll position stops changing (with a safety cap).
      let lastY = window.scrollY;
      let still = 0;
      const started = performance.now();
      const poll = () => {
        const y = window.scrollY;
        still = Math.abs(y - lastY) < 0.5 ? still + 1 : 0;
        lastY = y;
        if (still >= 4 || performance.now() - started > 3000) {
          highlightCard(card);
          return;
        }
        window.setTimeout(poll, 60);
      };
      card.scrollIntoView({ behavior: "smooth", block: "start" });
      window.setTimeout(poll, 120);
    });
    summaryList.append(h("li", { class: "summary-item" }, box));
  }
  summary.append(summaryList);

  // Align internal sections across summary boxes: give every top row and every
  // benefit block the height of the tallest one, so titles, summaries and
  // dividers start at the same vertical position. Box heights themselves are
  // equalised by grid-auto-rows: 1fr.
  const phoneSummary = window.matchMedia("(max-width: 760px)");
  const syncSummarySections = () => {
    const tops = [...summaryList.querySelectorAll<HTMLElement>(".summary-top")];
    const benefits = [...summaryList.querySelectorAll<HTMLElement>(".summary-benefit")];
    for (const el of [...tops, ...benefits]) el.style.minHeight = "";
    if (phoneSummary.matches) return;
    const maxOf = (els: HTMLElement[]) =>
      Math.ceil(Math.max(0, ...els.map((el) => el.getBoundingClientRect().height)));
    const topMax = maxOf(tops);
    const benefitMax = maxOf(benefits);
    for (const el of tops) el.style.minHeight = `${topMax}px`;
    for (const el of benefits) el.style.minHeight = `${benefitMax}px`;
  };
  syncSummarySections();
  new ResizeObserver(() => syncSummarySections()).observe(summaryList);
  if (document.fonts?.ready) document.fonts.ready.then(() => syncSummarySections());

  const built = PROJECTS.map((project) => createCard(project, motion));
  const list = h("div", { class: "list" }, ...built.map((entry) => entry.card));

  const page = h(
    "div",
    { class: "page" },
    hero,
    h(
      "main",
      { id: "projects", class: "wrap" },
      summary,
      list,
    ),
    h(
      "footer",
      { class: "foot" },
      h(
        "div",
        { class: "closing" },
        h("div", { class: "rule", "aria-hidden": "true" }),
        h("p", { class: "close" }, "Built for the work behind the library."),
      ),
    ),
  );

  const names = ["Google Sheets", "Google Calendar", "Gmail", "Apps Script web app", "Telegram", "Scopus", "ORCID", "Spreadsheet", "Vendor status pages", "Release notes", "In-chat digest", "QR check-in"];
  const track = h("div", { class: "marquee-track" });
  for (let copy = 0; copy < 2; copy += 1) {
    for (const name of names) track.append(h("span", null, name), h("span", { class: "marquee-dot", "aria-hidden": "true" }, "·"));
  }
  const marquee = h("div", { class: "marquee", "aria-hidden": "true" }, track);
  page.insertBefore(marquee, page.querySelector("main"));

  root.append(page);
  setupField(canvas, motion, pointer, () => scrollP);

  const onScroll = () => {
    const heroHeight = hero.getBoundingClientRect().height || 1;
    scrollP = Math.min(1, window.scrollY / heroHeight);
    hero.style.setProperty("--scroll", String(scrollP));
    if (motion.matches) {
      heroCopy.style.transform = "";
      heroCopy.style.opacity = "";
      return;
    }
    heroCopy.style.transform = `translateY(${window.scrollY * 0.16}px)`;
    heroCopy.style.opacity = String(Math.max(0, 1 - scrollP * 0.9));
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  for (const node of page.querySelectorAll<HTMLElement>(".ghost, .lnk")) {
    node.addEventListener("pointermove", (event) => {
      if (motion.matches || event.pointerType !== "mouse") return;
      const rect = node.getBoundingClientRect();
      const x = (event.clientX - (rect.left + rect.width / 2)) * 0.28;
      const y = (event.clientY - (rect.top + rect.height / 2)) * 0.4;
      node.style.transform = `translate(${x}px, ${y}px)`;
    });
    node.addEventListener("pointerleave", () => {
      node.style.transform = "";
    });
  }

  const storyObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const found = built.find((item) => item.storyHost === entry.target);
        if (!found) continue;
        if (entry.isIntersecting) found.story.start();
        else found.story.stop();
      }
    },
    { threshold: 0.45 },
  );
  for (const entry of built) storyObserver.observe(entry.storyHost);

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) reveal(entry.target as HTMLElement);
      }
    },
    { threshold: 0.2 },
  );
  for (const entry of built) observer.observe(entry.card);

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    for (const entry of built) entry.stopFlow();
    document.querySelectorAll<HTMLElement>(".drawer.open").forEach((drawer) => {
      const button = document.querySelector<HTMLButtonElement>(`[aria-controls="${drawer.id}"]`);
      setDrawer(drawer, button, false);
    });
  });
}

const app = document.querySelector("#app");
if (app instanceof HTMLElement) mount(app);
