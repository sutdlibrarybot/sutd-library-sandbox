import type { BeatIcon, Chapter, Story } from "./stories";

const WORD_MS = 1200;
const SCENE_MS = 6400;

export interface StoryController {
  start: () => void;
  stop: () => void;
}

const ICONS: Record<BeatIcon, string> = {
  mail: "M3 6h18v12H3z M3 7l9 6 9-6",
  spark: "M12 2.5l1.5 5.2L19 9.2l-5.5 1.6L12 16l-1.5-5.2L5 9.2l5.5-1.5z",
  check: "M5 12.5l4.5 4.5L19 7",
  cal: "M5 5h14v14H5z M5 9h14 M9 3.5v3 M15 3.5v3",
  chat: "M5 6h14v8H8l-3 3z",
  rows: "M4 7h16 M4 12h16 M4 17h10",
  link: "M9 15l6-6",
  people: "M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M4 19c.7-2.6 2.6-4 5-4s4.3 1.4 5 4",
  search: "M11 17a6 6 0 1 1 0-12 6 6 0 0 1 0 12z M16 16l4 4",
  id: "M3 7h18v10H3z M7 11h6 M7 14h4",
  qr: "M4 4h6v6H4z M14 4h6v6h-6z M4 14h6v6H4z M15 15h2 M19 15v4h-4",
  clock: "M12 20a8 8 0 1 1 0-16 8 8 0 0 1 0 16z M12 8v5l3 2",
  vendor: "M4 10l8-6 8 6v9H4z M10 19v-5h4v5",
  read: "M5 5h10a4 4 0 0 1 4 4v10H9a4 4 0 0 0-4 4z",
  sheet: "M6 3h9l3 3v15H6z M9 10h6 M9 14h6",
};

function el<K extends keyof HTMLElementTagNameMap>(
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

function icon(name: BeatIcon, color: string): SVGSVGElement {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  for (const d of ICONS[name].split(/(?=M)/)) {
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", d.trim());
    path.setAttribute("fill", "none");
    path.setAttribute("stroke", color);
    path.setAttribute("stroke-width", "1.7");
    path.setAttribute("stroke-linecap", "round");
    path.setAttribute("stroke-linejoin", "round");
    svg.append(path);
  }
  return svg;
}

function title(plain: string, accent: string): HTMLElement {
  return el("h3", { class: "film-title" }, `${plain} `, el("span", { class: "accent" }, accent));
}

function glow(): HTMLElement {
  return el("div", { class: "film-glow", "aria-hidden": "true" });
}

function render(chapter: Chapter): HTMLElement {
  if (chapter.kind === "hook") {
    return el(
      "section",
      { class: "film-scene film-hook" },
      glow(),
      ...chapter.words.map((word, index) =>
        el("p", { class: index === chapter.words.length - 1 ? "film-word accent" : "film-word" }, word),
      ),
    );
  }
  if (chapter.kind === "before") {
    const panels = el("div", { class: "film-panels" });
    for (const panel of chapter.panels) {
      panels.append(el("div", { class: "film-panel" }, icon(panel.icon, panel.color), el("span", null, panel.label)));
    }
    const bars = el("div", { class: "film-bars" });
    for (const bar of chapter.bars ?? []) {
      const fill = el("i", null);
      fill.style.setProperty("--w", `${bar.weight}%`);
      bars.append(el("div", { class: "film-bar" }, el("span", null, bar.label), el("b", null, fill)));
    }
    return el(
      "section",
      { class: "film-scene" },
      glow(),
      el("p", { class: "film-kicker" }, chapter.label),
      title(chapter.title, chapter.accent),
      panels,
      chapter.bars ? bars : null,
    );
  }
  if (chapter.kind === "intro") {
    const screen = el("div", { class: chapter.device === "phone" ? "device phone" : "device browser" });
    for (const line of chapter.screen) screen.append(el("span", null, line));
    return el(
      "section",
      { class: "film-scene" },
      glow(),
      el("p", { class: "film-kicker" }, chapter.label),
      title(chapter.title, chapter.accent),
      screen,
    );
  }
  if (chapter.kind === "build") {
    return el(
      "section",
      { class: "film-scene" },
      glow(),
      el("p", { class: "film-kicker" }, chapter.label),
      title(chapter.title, chapter.accent),
      el("p", { class: "film-sub" }, chapter.line),
    );
  }
  if (chapter.kind === "designed") {
    const tools = el("div", { class: "film-tools" });
    for (const tool of chapter.tools) {
      tools.append(el("div", { class: "film-tool" }, icon(tool.icon, tool.color), el("span", null, tool.label)));
    }
    const flow = el(
      "div",
      { class: "film-flow" },
      el("span", { class: "pill-grok" }, "Grok Bot"),
      el("span", null, "Write"),
      el("span", { class: "arrow", "aria-hidden": "true" }, "→"),
      el("span", null, "Test"),
      el("span", { class: "arrow", "aria-hidden": "true" }, "→"),
      el("span", null, "Deploy"),
    );
    const claims = el("div", { class: "film-claims" });
    for (const claim of chapter.claims ?? []) claims.append(el("span", null, `✓ ${claim}`));
    return el(
      "section",
      { class: "film-scene" },
      glow(),
      el("p", { class: "film-kicker" }, chapter.label),
      title(chapter.title, chapter.accent),
      tools,
      flow,
      chapter.claims ? claims : null,
    );
  }
  if (chapter.kind === "auto") {
    const body = el("div", { class: `film-auto ${chapter.mode}` });
    if (chapter.mode === "approve") {
      body.append(
        el(
          "div",
          { class: "bubble" },
          el("strong", null, "Leave request"),
          el("span", null, "Staff A · waiting"),
          el("div", { class: "choices" }, el("b", { class: "yes" }, "Approve"), el("b", null, "Decline")),
        ),
      );
    } else if (chapter.mode === "schedule") {
      body.append(el("div", { class: "week" }, ..."MTWTF".split("").map((day) => el("span", null, day))));
    } else if (chapter.mode === "rows") {
      body.append(
        el("div", { class: "sheetlet" }, el("span", null, "Database X"), el("span", null, "Database Y"), el("span", null, "Database Z")),
      );
    } else if (chapter.mode === "digest") {
      const digest = el("div", { class: chapter.items ? "digest labels" : "digest" });
      if (chapter.items) for (const item of chapter.items) digest.append(el("span", null, item));
      else digest.append(el("span", null, "1st"), el("span", null, "15th"), el("em", null, "No updates"));
      body.append(digest);
    } else {
      body.append(el("div", { class: "sync" }, el("span", null, "Record A"), el("span", { class: "arrow" }, "→"), el("span", null, "Record B")));
    }
    return el(
      "section",
      { class: "film-scene" },
      glow(),
      el("p", { class: "film-kicker" }, chapter.label),
      title(chapter.title, chapter.accent),
      body,
    );
  }
  if (chapter.kind === "safe") {
    return el(
      "section",
      { class: "film-scene" },
      glow(),
      el("p", { class: "film-kicker" }, chapter.label),
      el(
        "div",
        { class: "safe-grid" },
        el("div", { class: "safe-card" }, el("strong", null, chapter.leftTitle), ...chapter.left.map((line) => el("span", null, line))),
        el("div", { class: "safe-card" }, el("strong", null, chapter.rightTitle), el("span", null, chapter.right)),
      ),
    );
  }
  return el(
    "section",
    { class: "film-scene film-close" },
    glow(),
    el("p", { class: "film-close-a" }, chapter.line),
    el("p", { class: "film-close-b" }, chapter.accent),
    el("p", { class: "film-sub" }, chapter.note),
  );
}

function captionOf(chapter: Chapter): string {
  if (chapter.kind === "outro") return chapter.caption;
  if (chapter.kind === "hook") return chapter.caption;
  if (chapter.kind === "before" || chapter.kind === "intro" || chapter.kind === "build" || chapter.kind === "designed" || chapter.kind === "auto" || chapter.kind === "safe") {
    return chapter.caption;
  }
  return "";
}

function dwell(chapter: Chapter): number {
  if (chapter.kind === "hook") return Math.max(chapter.words.length, 1) * WORD_MS + 400;
  return SCENE_MS;
}

export function mountStory(host: HTMLElement, story: Story, motion: MediaQueryList): StoryController {
  const scenes = story.chapters.map(render);
  const caption = el("p", { class: "film-caption" });
  const bar = el("span", null);
  const play = el("button", { type: "button", class: "ghost story-play", "aria-pressed": "false" }, "Play");
  const dots = el("div", { class: "story-dots", role: "tablist", "aria-label": "Explainer chapters" });
  story.chapters.forEach((chapter, index) => {
    const dot = el("button", { type: "button", class: "story-dot", role: "tab" }, String(index + 1));
    dot.setAttribute("aria-label", chapter.label);
    dot.addEventListener("click", () => seek(index));
    dots.append(dot);
  });
  const root = el(
    "div",
    { class: "story", "data-story": story.id },
    el("div", { class: "story-top" }, play, dots),
    el("div", { class: "story-stage", "aria-hidden": "true" }, ...scenes),
    caption,
    el("div", { class: "story-progress", "aria-hidden": "true" }, bar),
  );
  host.replaceChildren(root);

  let index = 0;
  let word = 0;
  let timer = 0;
  let running = false;

  const chapter = () => story.chapters[index];

  const paint = () => {
    const current = chapter();
    if (!current) return;
    scenes.forEach((scene, sceneIndex) => scene.classList.toggle("on", sceneIndex === index));
    dots.querySelectorAll("button").forEach((dot, dotIndex) => {
      dot.setAttribute("aria-selected", dotIndex === index ? "true" : "false");
    });
    caption.textContent = captionOf(current);
    play.textContent = running ? "Pause" : "Play";
    play.setAttribute("aria-pressed", running ? "true" : "false");
    const span = dwell(current);
    bar.style.transition = motion.matches ? "none" : `width ${span}ms linear`;
    bar.style.width = `${((index + 1) / story.chapters.length) * 100}%`;
    if (current.kind === "hook") {
      const words = scenes[index]?.querySelectorAll(".film-word") ?? [];
      words.forEach((node, i) => node.classList.toggle("on", i === word));
    }
  };

  const clear = () => window.clearTimeout(timer);

  const arm = (ms: number, fn: () => void) => {
    clear();
    if (!running || motion.matches) return;
    timer = window.setTimeout(fn, ms);
  };

  const finishHook = () => {
    word += 1;
    const current = chapter();
    if (!current || current.kind !== "hook") return;
    if (word >= current.words.length) {
      seek(index + 1, false);
      return;
    }
    paint();
    arm(WORD_MS, finishHook);
  };

  function seek(next: number, fromDot = true) {
    const count = story.chapters.length;
    index = ((next % count) + count) % count;
    word = 0;
    if (fromDot && index === 0) {
      bar.style.transition = "none";
      bar.style.width = "0%";
    }
    paint();
    const current = chapter();
    if (!current || !running || motion.matches) return;
    if (current.kind === "hook") arm(WORD_MS, finishHook);
    else arm(SCENE_MS, () => seek(index + 1, false));
  }

  const showEnd = () => {
    running = false;
    clear();
    index = story.chapters.length - 1;
    root.dataset.reduced = "true";
    paint();
    bar.style.width = "100%";
  };

  play.addEventListener("click", () => {
    if (motion.matches) {
      showEnd();
      return;
    }
    running = !running;
    if (!running) {
      clear();
      paint();
      return;
    }
    const current = chapter();
    if (current?.kind === "hook") arm(WORD_MS, finishHook);
    else arm(SCENE_MS, () => seek(index + 1, false));
    paint();
  });

  motion.addEventListener("change", () => {
    if (motion.matches) showEnd();
  });

  paint();

  return {
    start() {
      if (motion.matches) {
        showEnd();
        return;
      }
      if (running) return;
      running = true;
      seek(0, true);
    },
    stop() {
      running = false;
      clear();
      paint();
    },
  };
}
