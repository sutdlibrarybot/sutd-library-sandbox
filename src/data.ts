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
  /** Public URLs only. In-app bot links, internal sheets, and private canvas URLs are omitted. */
  links: PublicLink[];
  /** When true, the details panel shows a muted "Internal tool" label instead of a link. */
  internal: boolean;
  /** Summary-grid copy: what the project does. */
  summary: string;
  /** Summary-grid copy: why it matters. */
  benefit: string;
  write: string;
  ai: string;
  auto: string;
  flow: string;
  steps: Step[];
  /** Real platform screenshots in public/screenshots. Empty when none is safe to show. */
  shots: Shot[];
}

export interface Shot {
  src: string;
  alt: string;
  caption: string;
  device: "desktop" | "mobile";
}

const FACULTY_CHAT =
  "https://script.google.com/macros/s/AKfycbysyrHZJsZznC4FegW2c5N-353MW1q0KnQA3-ir4A7vPvDtVchcqOueqeLEXlEMaeJi/exec";
const KNOWLEDGE_MAP =
  "https://script.google.com/macros/s/AKfycbwBFzBOey438yJuOFKzIjIfD-BLWOp3U03HzJ11usAu7sOymPbmbltKbiUzfkRDTy7s/exec";
const ROSTER_APP =
  "https://script.google.com/macros/s/AKfycbwLA079Imp-k2ihy2pcsQ79azC7aK_e9SlwNbBlPDf6zc5A8VheEvXoL49baMkIOxla/exec";

export const PROJECTS: Project[] = [
  {
    id: "kmap",
    n: "01",
    name: "SUTD Human Library",
    version: "Version 10",
    badge: "IN DEVELOPMENT",
    chips: ["Apps Script web app", "Google Sheets"],
    links: [{ label: "Open", href: KNOWLEDGE_MAP }],
    internal: false,
    summary: "AI maps researchers' work to topics, so anyone can find the right SUTD expert in one search, with the directory refreshed weekly.",
    benefit: "For the first time, SUTD has one living map of its expertise. Students can find mentors and project supervisors, faculty can find collaborators across pillars, and staff no longer spend hours tracking down experts. It turns SUTD's collective knowledge into a shared community asset, and could connect industry partners, funders and media to the right SUTD experts in seconds.",
    write: "Anyone at SUTD can enter an interest or topic. It pulls in researchers' profiles and publications, then matches the people whose work fits best, each linked to their Research Portal page.",
    ai: "Reads each researcher's profile and papers, tags them to topics, and matches every search to the closest experts.",
    auto: "Keeps the directory current with a check every Monday at about 9 AM SGT.",
    flow: "Replaces hunting for experts across separate staff lists.",
    steps: [
      { k: "SOURCES", t: "Faculty directory, Research Portal, OpenAlex" },
      { k: "AI", t: "Tags researchers to topics" },
      { k: "MATCH", t: "Finds the right people for any interest" },
      { k: "WEEKLY", t: "Monday check keeps the directory current" },
    ],
    shots: [
      { src: "screenshots/kmap-home-desktop.webp", alt: "SUTD Human Library home page with search and subject list", caption: "Home page · desktop", device: "desktop" },
      { src: "screenshots/kmap-home-mobile.webp", alt: "SUTD Human Library home page on a phone", caption: "Home page · mobile", device: "mobile" },
    ],
  },
  {
    id: "roster",
    n: "02",
    name: "Team Roster Manager",
    version: "Version 72",
    badge: "LIVE",
    chips: ["Google Sheets", "Google Calendar", "Gmail", "Apps Script web app", "Telegram"],
    links: [{ label: "Open", href: ROSTER_APP }],
    internal: false,
    summary: "AI handles every leave, swap and cover request end to end, from approval to updated roster, with no manual edits.",
    benefit: "Gives back the staff hours spent on manual rostering, approvals and cover arrangements, and keeps library services resilient and always staffed. It could roster any SUTD team that runs shifts, such as IT, student services or facilities.",
    write: "Staff send leave, MC, swap, WFH, and cover requests through the roster web app or by email. The bot keeps everyone's shift totals fair.",
    ai: "Reads each incoming request and approval reply, and decides what it needs.",
    auto: "Checks for requests every hour on weekdays and sends an end-of-day summary. Approvals go out by email and as Telegram Approve / Decline buttons; the first decision wins.",
    flow: "Applies each change to the shared calendar and Google Sheets. Duplicates are caught, urgent leave triggers emergency cover, and shifts are rebalanced.",
    steps: [
      { k: "INPUT", t: "Request from the web app or email" },
      { k: "AI", t: "Reads it and works out what it needs" },
      { k: "APPROVAL", t: "Email and Telegram Approve / Decline" },
      { k: "OUTPUT", t: "Calendar and Google Sheets updated, shifts balanced" },
    ],
    shots: [
      { src: "screenshots/roster-submit-request.webp", alt: "Team Roster Manager Submit Request tab with the New Request form and My Requests list, using sample staff labels", caption: "Submit Request · desktop", device: "desktop" },
      { src: "screenshots/roster-urgent-cover.webp", alt: "Team Roster Manager urgent leave form beside the emergency counter cover message sent to the cover person, using sample staff labels", caption: "Urgent leave and emergency cover · desktop", device: "desktop" },
    ],
  },
  {
    id: "yoursay",
    n: "03",
    name: "Your Say on Our Databases",
    version: "Version 17",
    badge: "IN DEVELOPMENT",
    chips: ["Apps Script web app", "Google Sheets"],
    links: [{ label: "Open", href: FACULTY_CHAT }],
    internal: false,
    summary: "A two-minute chat replaces the long renewal form. AI analyses faculty comments into themes, while ratings and usage are tallied by pillar, turning input into decision-ready evidence.",
    benefit: "Cuts out hours of manual survey collation and analysis, and makes sure every subscription dollar goes where research and teaching need it, backed by evidence. It could support any feedback-driven decision across SUTD, from software licences to course reviews.",
    write: "Replaces the long MS Form used for database renewal feedback. Faculty pick only the databases they use, then rate how valuable each is, how often they use it, and what they would lose if it went.",
    ai: "AI analyses the written feedback, grouping comments into themes for each database with names and emails removed, so renewal decisions rest on what faculty actually said.",
    auto: "Every answer lands in Google Sheets, one row per database per person. A summary tab adds up ratings, usage, and pillar on its own.",
    flow: "No manual collating, and the written reasons stay next to the ratings for renewal decisions.",
    steps: [
      { k: "INPUT", t: "Faculty open one link" },
      { k: "CHAT", t: "Short check-in per database" },
      { k: "OUTPUT", t: "Answers recorded in Google Sheets" },
      { k: "AI", t: "Comments analysed into themes per database" },
    ],
    shots: [
      { src: "screenshots/yoursay-welcome-desktop.webp", alt: "Your Say on Our Databases welcome screen with the Begin button", caption: "Welcome screen · desktop", device: "desktop" },
      { src: "screenshots/yoursay-chat.webp", alt: "Your Say on Our Databases chat asking faculty how they use each selected database, with the Selected Databases panel", caption: "Chat and Selected Databases · desktop", device: "desktop" },
      { src: "screenshots/yoursay-choose-databases.webp", alt: "Your Say on Our Databases Choose Databases picker, grouped by core, also relevant, and useful for everyone", caption: "Choose Databases · desktop", device: "desktop" },
      { src: "screenshots/yoursay-welcome-mobile.webp", alt: "Your Say on Our Databases welcome screen on a phone", caption: "Welcome screen · mobile", device: "mobile" },
    ],
  },
  {
    id: "scopus",
    n: "04",
    name: "Scopus Profile Builder",
    badge: "IN TESTING",
    chips: ["Scopus", "ORCID", "Spreadsheet"],
    links: [],
    internal: true,
    summary: "AI finds and fixes split or wrong Scopus profiles automatically, with minimal effort from researchers.",
    benefit: "Spares staff and researchers the slow, manual work of finding and correcting profiles, and makes sure every publication is credited to SUTD, strengthening research standing and rankings visibility. It scales to every new researcher at no extra effort.",
    write: "Now in testing. Built to check the Scopus author profiles of every SUTD researcher. It finds Author IDs through public ORCID records and prepares correction requests.",
    ai: "Matches people to the right profiles and spots split or wrong profiles.",
    auto: "Prepares Author Feedback Wizard requests and records request IDs and outcomes in a spreadsheet.",
    flow: "Profiles get corrected with as little effort from authors as possible.",
    steps: [
      { k: "SOURCES", t: "SUTD researcher profiles and public ORCID records" },
      { k: "MATCH", t: "Finds each Scopus Author ID" },
      { k: "CHECK", t: "Spots split or wrong profiles" },
      { k: "OUTPUT", t: "Correction requests, IDs logged in a spreadsheet" },
    ],
    shots: [],
  },
  {
    id: "eres",
    n: "05",
    name: "E-resources Radar",
    badge: "IN TESTING",
    chips: ["Vendor status pages", "Release notes", "In-chat digest"],
    links: [],
    internal: true,
    summary: "AI monitors every database vendor and delivers one short round-up twice a month, replacing site-by-site checks.",
    benefit: "Removes the routine staff time spent checking each vendor's site, and protects uninterrupted access to research resources. It could watch any vendor or service SUTD relies on, from IT platforms to procurement.",
    write: "Now in testing. Gathers outages, maintenance, and content changes from the vendors behind the A–Z databases, twice a month on the 1st and 15th.",
    ai: "Reads vendor news and status pages and picks out what needs attention.",
    auto: "Weekend round-ups will wait until Monday. When nothing changed, a short “No updates” note will go out.",
    flow: "No more checking each vendor's site one by one.",
    steps: [
      { k: "SOURCES", t: "Vendor status pages and news" },
      { k: "AI", t: "Picks out what needs attention" },
      { k: "OUTPUT", t: "Round-up on the 1st and 15th" },
      { k: "QUIET", t: "Short “No updates” note" },
    ],
    shots: [],
  },
  {
    id: "room",
    n: "06",
    name: "Library Room Booking",
    badge: "PROPOSAL",
    chips: ["Proposal", "Telegram bot (proposed)", "QR check-in (proposed)"],
    links: [],
    internal: false,
    summary: "Students book by chatting with an AI assistant and check in by QR code, with reminders and no-show tracking fully automated.",
    benefit: "Frees staff from manual bookings, spot checks and no-show follow-ups, and gives students a smarter, fairer experience. It could extend to any bookable campus space, such as labs, makerspaces and meeting rooms, with privacy by design.",
    write: "Students would book through a Telegram bot, verify once with their SUTD email, and check in with a QR code at the room.",
    ai: "A booking assistant students chat with in Telegram.",
    auto: "One-time email codes, reminders, check-in, and no-show tracking, with booking data deleted automatically.",
    flow: "Less staff intervention and fewer spot checks, with privacy safeguards built in.",
    steps: [
      { k: "BOOK", t: "Student books in Telegram" },
      { k: "VERIFY", t: "One-time code to their SUTD email" },
      { k: "CHECK-IN", t: "QR code at the room" },
      { k: "TRACK", t: "No-shows tracked, data deleted automatically" },
    ],
    shots: [],
  },
];
