import { GROUPS, LENSES, PROJECTS, type Lens, type Project, type Step } from "./data";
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
  button.textContent = open ? "— HIDE DETAILS" : "+ DETAILS & LINKS";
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
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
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
    next.textContent = `STEP ${index + 1}/${steps.length} ▸`;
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

function createCard(project: Project, motion: MediaQueryList): { card: HTMLElement; stopFlow: () => void; story: StoryController; storyHost: HTMLElement } {
  const meta = h("div", { class: "meta" }, h("span", { class: "num" }, `${project.n} /`));
  if (project.badge) meta.append(h("span", { class: "chip badge" }, project.badge));
  if (project.version) meta.append(h("span", { class: "chip version" }, project.version));

  const chips = h("div", { class: "chips" });
  for (const chip of project.chips) chips.append(h("span", { class: "chip" }, chip));

  const storyHost = h("div", { class: "story-host" });
  const story = mountStory(storyHost, STORIES[project.id] ?? STORIES.roster, motion);
  const figure = h(
    "figure",
    { class: "media" },
    storyHost,
    h("figcaption", { class: "caption" }, project.media),
  );

  const tileDefs: { k: Lens; label: string; body: string }[] = [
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
      h("button", { type: "button", class: "ghost step-next" }, "STEP 1/4 ▸"),
    ),
    steps,
    h("div", { class: "flow-bar", "aria-hidden": "true" }, h("span", null)),
  );

  const drawerId = `details-${project.id}`;
  const toggle = h(
    "button",
    { type: "button", class: "ghost", "aria-expanded": "false", "aria-controls": drawerId },
    "+ DETAILS & LINKS",
  );
  const drawer = h(
    "div",
    { id: drawerId, class: "drawer", role: "region", "aria-label": `Details for ${project.name}`, "aria-hidden": "true" },
  );
  drawer.inert = true;
  const inner = h("div", { class: "drawer-inner" }, h("p", { class: "write" }, project.write));
  if (project.links.length || project.internal) {
    const row = h("div", { class: "links" });
    for (const link of project.links) {
      row.append(
        h(
          "a",
          {
            class: "lnk",
            href: link.href,
            target: "_blank",
            rel: "noopener noreferrer",
            "aria-label": `${link.label}, opens in a new tab`,
          },
          `${link.label} ↗`,
        ),
      );
    }
    if (project.internal) row.append(h("p", { class: "internal" }, "Internal tool"));
    inner.append(row);
  }
  drawer.append(inner);
  toggle.addEventListener("click", () => setDrawer(drawer, toggle, !drawer.classList.contains("open")));

  const card = h(
    "article",
    {
      class: "card",
      id: `p-${project.id}`,
      "data-id": project.id,
      "data-groups": project.groups.join("|"),
      "aria-labelledby": `name-${project.id}`,
    },
    meta,
    h("h2", { id: `name-${project.id}` }, project.name),
    h("p", { class: "pitch" }, project.pitch),
    chips,
    h("div", { class: "split" }, figure, tiles),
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
  const state: { lens: Lens; group: string; visible: Map<string, boolean> } = {
    lens: "all",
    group: "All",
    visible: new Map(),
  };

  const canvas = h("canvas", { class: "stars", "aria-hidden": "true" });
  const glow = h("div", { class: "glow", "aria-hidden": "true" });
  const title = h("h1", { class: "reveal-title" });
  for (const [index, word] of ["Applied", "AI", "at", "SUTD", "Library."].entries()) {
    const inner = h("span", { class: "word-in" }, word);
    inner.style.animationDelay = `${90 + index * 70}ms`;
    title.append(h("span", { class: "word" }, inner));
  }
  const heroCopy = h(
    "div",
    { class: "hero-copy" },
    h("div", { class: "eyebrow rise" }, "SUTD LIBRARY // PROJECTS // 2026"),
    title,
    h("p", { class: "lede rise d2" }, "The library's work, reimagined."),
    h("div", { class: "hero-meta rise d3" }, "6 PROJECTS · AI · AUTOMATION · WORKFLOW"),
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

  const navItems = PROJECTS.map((project) => {
    const button = h(
      "button",
      {
        type: "button",
        class: "navdot",
        "data-id": project.id,
        title: project.name,
        "aria-label": `${project.n} ${project.name}`,
      },
      project.n,
    );
    button.addEventListener("click", () => {
      document.getElementById(`p-${project.id}`)?.scrollIntoView({
        behavior: motion.matches ? "auto" : "smooth",
        block: "start",
      });
    });
    return { project, button, item: h("li", null, button) };
  });

  const progress = h(
    "div",
    {
      class: "progress",
      role: "progressbar",
      "aria-valuemin": "0",
      "aria-valuemax": String(PROJECTS.length),
      "aria-valuenow": "0",
      "aria-label": "Position in the project list",
    },
    h("span", null),
  );
  const progressFill = progress.querySelector("span");
  const nav = h(
    "nav",
    { class: "topbar", "aria-label": "Projects" },
    h("div", { class: "topbar-inner" }, h("ol", { class: "navlist" }, ...navItems.map((entry) => entry.item)), progress),
  );

  const lensButtons = LENSES.map((lens) => {
    const button = h(
      "button",
      { type: "button", class: "pill", "data-lens": lens.v, "aria-pressed": lens.v === "all" ? "true" : "false" },
      lens.l,
    );
    button.addEventListener("click", () => {
      state.lens = lens.v;
      applyLens();
    });
    return button;
  });
  const groupButtons = GROUPS.map((group) => {
    const button = h(
      "button",
      { type: "button", class: "pill", "data-group": group, "aria-pressed": group === "All" ? "true" : "false" },
      group,
    );
    button.addEventListener("click", () => {
      state.group = group;
      applyGroup();
    });
    return button;
  });

  const count = h("p", { class: "count", "aria-live": "polite" });
  const empty = h("p", { class: "empty", hidden: "hidden" }, "No projects on this platform.");
  const built = PROJECTS.map((project) => createCard(project, motion));
  const list = h("div", { class: "list" }, ...built.map((entry) => entry.card));

  const page = h(
    "div",
    { class: "page" },
    nav,
    hero,
    h(
      "main",
      { id: "projects", class: "wrap" },
      h(
        "div",
        { class: "filters" },
        h("div", { class: "filter-group", role: "group", "aria-labelledby": "lens-label" }, h("span", { id: "lens-label", class: "filter-label" }, "Lens"), ...lensButtons),
        h("div", { class: "filter-group", role: "group", "aria-labelledby": "platform-label" }, h("span", { id: "platform-label", class: "filter-label" }, "Platform"), ...groupButtons),
      ),
      count,
      empty,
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
        h(
          "p",
          { class: "fine" },
          "Stories use generic sample labels · animations are illustrative · room booking is a proposal",
        ),
      ),
    ),
  );

  const matches = (project: Project) => state.group === "All" || project.groups.includes(state.group);
  const shown = () => PROJECTS.filter(matches);

  function updateCount(): void {
    const total = shown().length;
    let text = `Showing ${total} of ${PROJECTS.length}`;
    if (state.lens !== "all") {
      const label = LENSES.find((item) => item.v === state.lens)?.l ?? "";
      text += ` · Highlighting ${label}`;
    }
    count.textContent = text;
  }

  function updateNav(): void {
    const visibleProjects = shown();
    const onScreen = visibleProjects.filter((project) => state.visible.get(project.id));
    const first = onScreen[0];
    let activeId = "";
    if (visibleProjects.length === 1 && first) activeId = first.id;
    else if (onScreen.length > 0 && onScreen.length < visibleProjects.length && first) activeId = first.id;
    const activeIndex = visibleProjects.findIndex((project) => project.id === activeId);
    for (const entry of navItems) {
      const on = entry.project.id === activeId;
      entry.item.hidden = !matches(entry.project);
      if (on) entry.button.setAttribute("aria-current", "true");
      else entry.button.removeAttribute("aria-current");
    }
    const pct = visibleProjects.length === 0 || activeIndex < 0 ? 0 : ((activeIndex + 1) / visibleProjects.length) * 100;
    if (progressFill) progressFill.style.width = `${pct}%`;
    progress.setAttribute("aria-valuemax", String(visibleProjects.length));
    progress.setAttribute("aria-valuenow", String(activeIndex < 0 ? 0 : activeIndex + 1));
    const active = visibleProjects[activeIndex];
    progress.setAttribute("aria-valuetext", active ? active.name : "Top of the page");
  }

  function applyLens(): void {
    document.querySelectorAll<HTMLElement>(".tile").forEach((tile) => {
      const kind = tile.dataset.kind;
      const hi = state.lens === kind;
      tile.classList.toggle("hi", hi);
      tile.classList.toggle("dim", state.lens !== "all" && !hi);
    });
    for (const button of lensButtons) {
      button.setAttribute("aria-pressed", button.dataset.lens === state.lens ? "true" : "false");
    }
    updateCount();
  }

  function applyGroup(): void {
    const before = new Map<HTMLElement, DOMRect>();
    if (!motion.matches) {
      for (const entry of built) {
        if (!entry.card.hidden) before.set(entry.card, entry.card.getBoundingClientRect());
      }
    }
    for (const project of PROJECTS) {
      const card = document.getElementById(`p-${project.id}`);
      const show = matches(project);
      if (card) card.hidden = !show;
      if (!show) state.visible.set(project.id, false);
    }
    if (!motion.matches) {
      for (const entry of built) {
        if (entry.card.hidden) continue;
        const prev = before.get(entry.card);
        const next = entry.card.getBoundingClientRect();
        if (!prev) {
          entry.card.animate(
            [{ opacity: 0, transform: "translateY(16px)" }, { opacity: 1, transform: "none" }],
            { duration: 420, easing: "cubic-bezier(.2,.7,.2,1)" },
          );
          continue;
        }
        const dx = prev.left - next.left;
        const dy = prev.top - next.top;
        if (Math.abs(dx) < 1 && Math.abs(dy) < 1) continue;
        entry.card.animate(
          [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }],
          { duration: 480, easing: "cubic-bezier(.2,.7,.2,1)" },
        );
      }
    }
    for (const button of groupButtons) {
      button.setAttribute("aria-pressed", button.dataset.group === state.group ? "true" : "false");
    }
    empty.hidden = shown().length !== 0;
    updateCount();
    updateNav();
  }

  const names = ["Google Sheets", "Google Calendar", "Gmail", "Apps Script", "Telegram", "Scopus", "ORCID", "Research profiles", "Vendor status", "QR check-in"];
  const track = h("div", { class: "marquee-track" });
  for (let copy = 0; copy < 2; copy += 1) {
    for (const name of names) track.append(h("span", null, name), h("span", { class: "marquee-dot", "aria-hidden": "true" }, "·"));
  }
  const marquee = h("div", { class: "marquee", "aria-hidden": "true" }, track);
  page.insertBefore(marquee, page.querySelector("main"));

  root.append(page);
  setupField(canvas, motion, pointer, () => scrollP);
  applyLens();
  applyGroup();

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

  for (const node of page.querySelectorAll<HTMLElement>(".pill, .navdot, .ghost, .lnk")) {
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
      let changed = false;
      for (const entry of entries) {
        const id = (entry.target as HTMLElement).dataset.id;
        if (!id) continue;
        if (entry.isIntersecting) reveal(entry.target as HTMLElement);
        const nextVisible = entry.isIntersecting;
        if ((state.visible.get(id) ?? false) !== nextVisible) {
          state.visible.set(id, nextVisible);
          changed = true;
        }
      }
      if (changed) updateNav();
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
