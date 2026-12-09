export type Lens = "all" | "ai" | "auto" | "flow";

export interface PublicLink {
  label: string;
  href: string;
}

export interface Step {
  k: string;
  t: string;
}

export interface Project {
  id: string;
  n: string;
  name: string;
  badge?: string;
  version?: string;
  chips: string[];
  groups: string[];
  /** Public URLs only. In-app bot links, internal sheets, and private canvas URLs are omitted. */
  links: PublicLink[];
  /** When true, the details panel shows a muted "Internal tool" label instead of a link. */
  internal: boolean;
  pitch: string;
  write: string;
  ai: string;
  auto: string;
  flow: string;
  steps: Step[];
  video: string;
  poster: string;
  alt: string;
  media: string;
}

export const GROUPS = [
  "All",
  "Google Workspace",
  "Apps Script",
  "Telegram",
  "Research profiles",
  "Digest",
  "Proposal",
] as const;

export const LENSES: { v: Lens; l: string }[] = [
  { v: "all", l: "Everything" },
  { v: "ai", l: "Applied AI" },
  { v: "auto", l: "Automation" },
  { v: "flow", l: "Workflow" },
];

const FACULTY_CHAT =
  "https://script.google.com/macros/s/AKfycbysyrHZJsZznC4FegW2c5N-353MW1q0KnQA3-ir4A7vPvDtVchcqOueqeLEXlEMaeJi/exec";
const KNOWLEDGE_MAP =
  "https://script.google.com/macros/s/AKfycbwBFzBOey438yJuOFKzIjIfD-BLWOp3U03HzJ11usAu7sOymPbmbltKbiUzfkRDTy7s/exec";

export const PROJECTS: Project[] = [
  {
    id: "roster",
    n: "01",
    name: "Team Roster Manager",
    version: "v72",
    chips: ["Google Sheets", "Google Calendar", "Gmail", "Apps Script web app", "Telegram"],
    groups: ["Google Workspace", "Apps Script", "Telegram"],
    links: [],
    internal: true,
    pitch: "The 2027 counter roster, running itself.",
    write: "Staff send leave, MC, swap, WFH and cover requests through the roster web app or by email. The bot applies them to the shared calendar and sheet, collects approvals, and keeps everyone's shift totals fair.",
    ai: "Reads incoming requests and approval replies, and decides what each one needs.",
    auto: "Checks for requests every hour on weekdays and sends an end-of-day summary. Approvals go out by email and as Telegram Approve/Decline buttons; the first decision wins.",
    flow: "No one edits the roster by hand. Duplicates are caught, urgent leave triggers emergency cover, and shifts are rebalanced after each change.",
    steps: [
      { k: "INPUT", t: "Request from the web app or email" },
      { k: "AI", t: "Reads it and works out what it needs" },
      { k: "APPROVAL", t: "Email + Telegram Approve / Decline" },
      { k: "OUTPUT", t: "Calendar and sheet updated, shifts balanced" },
    ],
    video: "media/roster.mp4",
    poster: "media/roster-poster.jpg",
    alt: "Excerpts from the Team Roster how-to video, using sample data",
    media: "Excerpts from the team's how-to video · sample data",
  },
  {
    id: "yoursay",
    n: "02",
    name: "Your Say on Our Databases",
    version: "Version 17 · build v16.1",
    chips: ["Apps Script web app", "Google Sheets"],
    groups: ["Google Workspace", "Apps Script"],
    links: [{ label: "Faculty chat", href: FACULTY_CHAT }],
    internal: false,
    pitch: "Renewal feedback in a two-minute chat.",
    write: "A two-minute chat replaces the long MS Form used for database renewal feedback. Faculty pick only the databases they use and say how valuable each is, how often they use it, and what they would lose if it went.",
    ai: "A conversational check-in. With approval, it can also sum up comments into themes per database, with names and emails removed.",
    auto: "Every answer lands in a Google Sheet as one row per database per person, and a summary tab adds up ratings, usage and pillar on its own.",
    flow: "No manual collating, and the written reasons stay next to the ratings for renewal decisions.",
    steps: [
      { k: "INPUT", t: "Faculty open one link" },
      { k: "AI", t: "Conversational check-in per database" },
      { k: "OUTPUT", t: "One row per database per person" },
      { k: "SUMMARY", t: "Ratings and usage tallied automatically" },
    ],
    video: "media/yoursay.mp4",
    poster: "media/yoursay-poster.jpg",
    alt: "Screens from the Your Say chat, using Test Demo data",
    media: "Screens from the live chat · Test Demo data",
  },
  {
    id: "kmap",
    n: "03",
    name: "SUTD Research Knowledge Map",
    version: "Version 10",
    chips: ["Apps Script web app", "Google Sheets"],
    groups: ["Google Workspace", "Apps Script", "Research profiles"],
    links: [{ label: "Live web app", href: KNOWLEDGE_MAP }],
    internal: false,
    pitch: "Find SUTD expertise in a few clicks.",
    write: "An interactive map for finding SUTD expertise by theme, subject, researcher, pillar or research centre. Every profile links to the person's Research Portal page.",
    ai: "Tags researchers to subjects from their profiles and papers, and compares the sutd.edu.sg faculty directory with the Research Portal to spot gaps and title mismatches.",
    auto: "Checks the directory every Monday at about 9 AM SGT and only speaks up when something has changed.",
    flow: "Replaces comparing staff lists by hand.",
    steps: [
      { k: "SOURCES", t: "Faculty directory, Research Portal, OpenAlex" },
      { k: "AI", t: "Tags researchers to subjects" },
      { k: "OUTPUT", t: "Interactive map of themes and people" },
      { k: "WEEKLY", t: "Monday check flags what changed" },
    ],
    video: "media/kmap.mp4",
    poster: "media/kmap-poster.jpg",
    alt: "Screens from the Research Knowledge Map web app",
    media: "Saved screen previews · public directory data · may show an earlier build",
  },
  {
    id: "scopus",
    n: "04",
    name: "Scopus Profile Builder",
    chips: ["Scopus", "ORCID", "Spreadsheet"],
    groups: ["Research profiles"],
    links: [],
    internal: true,
    pitch: "Cleaner Scopus profiles for SUTD researchers.",
    write: "Checks SUTD researchers' Scopus author profiles, starting with the leadership page. It finds Author IDs through public ORCID records and prepares correction requests.",
    ai: "Matches people to the right profiles and spots split or wrong profiles.",
    auto: "Prepares Author Feedback Wizard requests and records request IDs and outcomes in a sheet.",
    flow: "Profiles get corrected with as little effort from authors as possible.",
    steps: [
      { k: "SOURCES", t: "SUTD leadership page + public ORCID records" },
      { k: "AI", t: "Finds each Scopus Author ID" },
      { k: "AI", t: "Spots split or wrong profiles" },
      { k: "OUTPUT", t: "Correction requests, IDs logged in a sheet" },
    ],
    video: "media/scopus.mp4",
    poster: "media/scopus-poster.png",
    alt: "Animated flow: sources, matching, profile check, correction requests",
    media: "Illustrative flow animation · no real records",
  },
  {
    id: "room",
    n: "05",
    name: "Library Room Booking",
    badge: "PROPOSAL",
    chips: ["Proposal", "Telegram bot (proposed)", "QR check-in (proposed)"],
    groups: ["Telegram", "Proposal"],
    links: [],
    internal: false,
    pitch: "A proposed new way to book library rooms.",
    write: "A proposed new room booking system. Students book through a Telegram bot, verify once with their SUTD email, and check in with a QR code at the room.",
    ai: "A booking assistant students chat with in Telegram.",
    auto: "One-time email codes, reminders, check-in and no-show tracking, with booking data deleted automatically.",
    flow: "Less staff intervention and fewer spot checks, with privacy safeguards built in.",
    steps: [
      { k: "BOOK", t: "Student books in Telegram" },
      { k: "VERIFY", t: "One-time code to their SUTD email" },
      { k: "CHECK IN", t: "QR code at the room" },
      { k: "TRACK", t: "No-shows tracked, data auto-deleted" },
    ],
    video: "media/room.mp4",
    poster: "media/room-poster.jpg",
    alt: "Design mockups from the room booking proposal",
    media: "Design mockups from the proposal · not a live system",
  },
  {
    id: "eres",
    n: "06",
    name: "E-resources Round-up",
    chips: ["Vendor status pages", "Release notes", "In-chat digest"],
    groups: ["Digest"],
    links: [],
    internal: true,
    pitch: "Every vendor update, in one short read.",
    write: "Twice a month, on the 1st and 15th, it gathers outages, maintenance and content changes from the vendors behind the A–Z databases into one short round-up.",
    ai: "Reads vendor news and status pages and picks out what needs attention.",
    auto: "Scheduled digests. Weekend round-ups wait until Monday, and a short 'no updates' note goes out when nothing changed.",
    flow: "No more checking each vendor's site one by one.",
    steps: [
      { k: "SOURCES", t: "Vendor status pages and news" },
      { k: "AI", t: "Picks out what needs attention" },
      { k: "OUTPUT", t: "Round-up on the 1st and 15th" },
      { k: "QUIET", t: "Short 'no updates' note" },
    ],
    video: "media/eres.mp4",
    poster: "media/eres-poster.png",
    alt: "Animated flow: vendor sources, AI reading, round-up",
    media: "Illustrative flow animation · no real records",
  },
];
