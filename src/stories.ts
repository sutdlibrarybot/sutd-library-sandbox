export type BeatIcon = "mail" | "spark" | "check" | "cal" | "chat" | "rows" | "link" | "people" | "search" | "id" | "qr" | "clock" | "vendor" | "read" | "sheet";

export interface ToolTile {
  icon: BeatIcon;
  label: string;
  color: string;
}

export interface PainPanel {
  icon: BeatIcon;
  label: string;
  color: string;
}

export interface StoryBar {
  label: string;
  /** Visual weight only. Never printed as a number. */
  weight: number;
}

export type Chapter =
  | { kind: "hook"; label: string; words: string[]; caption: string }
  | { kind: "before"; label: string; title: string; accent: string; caption: string; panels: PainPanel[]; bars?: StoryBar[] }
  | { kind: "intro"; label: string; title: string; accent: string; caption: string; device: "phone" | "browser"; screen: string[] }
  | { kind: "build"; label: string; title: string; accent: string; caption: string; line: string }
  | { kind: "designed"; label: string; title: string; accent: string; caption: string; tools: ToolTile[]; claims?: string[] }
  | { kind: "auto"; label: string; title: string; accent: string; caption: string; mode: "approve" | "schedule" | "rows" | "digest" | "sync" }
  | { kind: "safe"; label: string; caption: string; leftTitle: string; left: string[]; rightTitle: string; right: string }
  | { kind: "outro"; label: string; line: string; accent: string; note: string; caption: string };

export interface Story {
  id: string;
  chapters: Chapter[];
}

const script = (label: string, color = "#7aa2ff"): ToolTile => ({ icon: "spark", label, color });
const sheets = (label = "Sheets"): ToolTile => ({ icon: "sheet", label, color: "#3dd68c" });
const calendar = (label = "Calendar"): ToolTile => ({ icon: "cal", label, color: "#c084fc" });
const gmail = (label = "Gmail"): ToolTile => ({ icon: "mail", label, color: "#ff8a5b" });

/**
 * Team Roster Manager, following the reference explainer.
 * Edit this object to retune scenes. The player does not need to change.
 */
export const ROSTER_STORY: Story = {
  id: "roster",
  chapters: [
    {
      kind: "hook",
      label: "Hook",
      words: ["Leave.", "MC.", "Out of office.", "Shift swaps.", "Every week.", "Every team."],
      caption: "The words that move a counter roster.",
    },
    {
      kind: "before",
      label: "Before",
      title: "Too many things to",
      accent: "check.",
      caption: "Leave, the roster, and mail, kept apart.",
      panels: [
        { icon: "cal", label: "Leave calendar", color: "#3dd68c" },
        { icon: "cal", label: "Roster calendar", color: "#7aa2ff" },
        { icon: "mail", label: "Inbox", color: "#c084fc" },
      ],
      bars: [
        { label: "Staff A", weight: 92 },
        { label: "Staff B", weight: 36 },
        { label: "Staff C", weight: 62 },
        { label: "Staff D", weight: 18 },
        { label: "Staff E", weight: 8 },
        { label: "Staff F", weight: 6 },
      ],
    },
    {
      kind: "intro",
      label: "Introducing",
      title: "Team Roster",
      accent: "Manager.",
      caption: "The 2027 counter roster, running itself.",
      device: "phone",
      screen: ["Submit request", "Roster", "My shifts", "Tallies"],
    },
    {
      kind: "build",
      label: "Building",
      title: "Request",
      accent: "in seconds.",
      caption: "Leave, MC, swap, WFH and cover, from the web app or by email.",
      line: "One central record for the request.",
    },
    {
      kind: "designed",
      label: "Designed with AI",
      title: "Built on available",
      accent: "open tools.",
      caption: "The bot reads the request and works out what it needs.",
      tools: [script("Apps Script"), sheets(), calendar(), gmail()],
      claims: ["No servers", "No paid software"],
    },
    {
      kind: "auto",
      label: "Automation",
      title: "Approved",
      accent: "in one tap.",
      caption: "Email and Telegram Approve or Decline. The first decision wins. Hourly checks on weekdays.",
      mode: "approve",
    },
    {
      kind: "safe",
      label: "Safeguards",
      caption: "Duplicates are caught. Urgent leave triggers emergency cover. Shifts are rebalanced.",
      leftTitle: "Audit log",
      left: ["Staff A requested leave", "Approved", "Roster updated", "Calendar updated"],
      rightTitle: "Backup",
      right: "A copy of the sheet is kept.",
    },
    {
      kind: "outro",
      label: "Outro",
      line: "Designed with AI.",
      accent: "Built for us.",
      note: "No one edits the roster by hand.",
      caption: "No one edits the roster by hand.",
    },
  ],
};

export const STORIES: Record<string, Story> = {
  roster: ROSTER_STORY,
  yoursay: {
    id: "yoursay",
    chapters: [
      {
        kind: "hook",
        label: "Hook",
        words: ["The long form.", "Every database.", "How often?", "What would you lose?"],
        caption: "Renewal feedback used to be a long form.",
      },
      {
        kind: "before",
        label: "Before",
        title: "So much",
        accent: "admin.",
        caption: "Comments collated by hand, away from the ratings.",
        panels: [
          { icon: "rows", label: "Long form", color: "#ff8a5b" },
          { icon: "sheet", label: "Spreadsheet", color: "#3dd68c" },
          { icon: "mail", label: "Collating", color: "#c084fc" },
        ],
      },
      {
        kind: "intro",
        label: "Introducing",
        title: "Your Say",
        accent: "on our databases.",
        caption: "Renewal feedback in a two-minute chat.",
        device: "browser",
        screen: ["Pick a database", "How valuable?", "How often?", "What would you lose?"],
      },
      {
        kind: "build",
        label: "Building",
        title: "One",
        accent: "link.",
        caption: "Faculty open one link and talk only about the databases they use.",
        line: "One row per database, per person.",
      },
      {
        kind: "designed",
        label: "Designed with AI",
        title: "A conversational",
        accent: "check-in.",
        caption: "With approval, comments can be summed up with names and emails removed.",
        tools: [script("Apps Script"), sheets()],
      },
      {
        kind: "auto",
        label: "Automation",
        title: "Ratings,",
        accent: "tallied.",
        caption: "A summary tab adds up ratings, usage and pillar on its own.",
        mode: "rows",
      },
      {
        kind: "safe",
        label: "Safeguards",
        caption: "Names and emails can be removed before comments are summed up.",
        leftTitle: "Kept",
        left: ["The rating", "How often", "The written reason"],
        rightTitle: "Removed",
        right: "Names and emails, when a summary is approved.",
      },
      {
        kind: "outro",
        label: "Outro",
        line: "Designed with AI.",
        accent: "Reasons stay with the ratings.",
        note: "No manual collating for renewal decisions.",
        caption: "No manual collating for renewal decisions.",
      },
    ],
  },
  kmap: {
    id: "kmap",
    chapters: [
      {
        kind: "hook",
        label: "Hook",
        words: ["The directory.", "The portal.", "Two lists.", "Same person?"],
        caption: "Finding SUTD expertise meant comparing lists.",
      },
      {
        kind: "before",
        label: "Before",
        title: "Compared",
        accent: "by hand.",
        caption: "The faculty directory and the Research Portal, checked against each other.",
        panels: [
          { icon: "people", label: "Directory", color: "#7aa2ff" },
          { icon: "read", label: "Portal", color: "#c084fc" },
          { icon: "search", label: "Title gaps", color: "#ff8a5b" },
        ],
      },
      {
        kind: "intro",
        label: "Introducing",
        title: "Research",
        accent: "Knowledge Map.",
        caption: "Find SUTD expertise in a few clicks.",
        device: "browser",
        screen: ["Theme", "Subject", "Researcher", "Research Portal"],
      },
      {
        kind: "build",
        label: "Building",
        title: "A few",
        accent: "clicks.",
        caption: "By theme, subject, researcher, pillar or research centre.",
        line: "Every profile links to the Research Portal.",
      },
      {
        kind: "designed",
        label: "Designed with AI",
        title: "Tags from",
        accent: "profiles and papers.",
        caption: "AI tags researchers to subjects, and spots gaps and title mismatches.",
        tools: [script("Apps Script"), sheets(), { icon: "search", label: "OpenAlex", color: "#7aa2ff" }],
      },
      {
        kind: "auto",
        label: "Automation",
        title: "Monday,",
        accent: "about 9 AM.",
        caption: "A weekly check. It only speaks up when something has changed.",
        mode: "schedule",
      },
      {
        kind: "outro",
        label: "Outro",
        line: "Designed with AI.",
        accent: "Find a person by theme.",
        note: "Replaces comparing staff lists by hand.",
        caption: "Replaces comparing staff lists by hand.",
      },
    ],
  },
  scopus: {
    id: "scopus",
    chapters: [
      {
        kind: "hook",
        label: "Hook",
        words: ["Two profiles.", "A split record.", "The wrong author."],
        caption: "Illustrative only. No real records.",
      },
      {
        kind: "before",
        label: "Before",
        title: "Which profile",
        accent: "is theirs?",
        caption: "Split or wrong Scopus author profiles.",
        panels: [
          { icon: "id", label: "Record A", color: "#7aa2ff" },
          { icon: "id", label: "Record B", color: "#c084fc" },
          { icon: "search", label: "Wrong match", color: "#ff8a5b" },
        ],
      },
      {
        kind: "intro",
        label: "Introducing",
        title: "Scopus",
        accent: "Profile Builder.",
        caption: "Cleaner profiles for SUTD researchers, starting with the leadership page.",
        device: "browser",
        screen: ["Leadership page", "Public ORCID", "Author ID", "Correction"],
      },
      {
        kind: "build",
        label: "Building",
        title: "Match,",
        accent: "then correct.",
        caption: "Author IDs come from public ORCID records.",
        line: "One place to prepare the correction request.",
      },
      {
        kind: "designed",
        label: "Designed with AI",
        title: "Match the",
        accent: "right profile.",
        caption: "AI spots split or wrong profiles.",
        tools: [
          { icon: "id", label: "ORCID", color: "#3dd68c" },
          { icon: "search", label: "Scopus", color: "#7aa2ff" },
          sheets("Spreadsheet"),
        ],
      },
      {
        kind: "auto",
        label: "Automation",
        title: "Request",
        accent: "queued.",
        caption: "Author Feedback Wizard requests, with IDs and outcomes logged in a sheet.",
        mode: "sync",
      },
      {
        kind: "outro",
        label: "Outro",
        line: "Designed with AI.",
        accent: "Less effort for authors.",
        note: "Illustrative story. No real records.",
        caption: "Illustrative story. No real records.",
      },
    ],
  },
  room: {
    id: "room",
    chapters: [
      {
        kind: "hook",
        label: "Hook",
        words: ["Is the room free?", "Did they show up?", "Who checks?"],
        caption: "A proposal, not a live system.",
      },
      {
        kind: "before",
        label: "Before",
        title: "Staff",
        accent: "in the middle.",
        caption: "Booking still means spot checks.",
        panels: [
          { icon: "chat", label: "The booking", color: "#7aa2ff" },
          { icon: "people", label: "A walk over", color: "#ff8a5b" },
          { icon: "clock", label: "A spot check", color: "#c084fc" },
        ],
      },
      {
        kind: "intro",
        label: "Introducing",
        title: "Library room",
        accent: "booking.",
        caption: "Students would book through a Telegram bot.",
        device: "phone",
        screen: ["Book a room", "SUTD email", "QR check-in", "Proposal"],
      },
      {
        kind: "build",
        label: "Building",
        title: "Book in",
        accent: "Telegram.",
        caption: "Verify once with a SUTD email. Check in with a QR code at the room.",
        line: "A booking assistant in the chat.",
      },
      {
        kind: "designed",
        label: "Designed with AI",
        title: "A chat,",
        accent: "then the door.",
        caption: "Proposed tools only. This is not running.",
        tools: [
          { icon: "chat", label: "Telegram", color: "#7aa2ff" },
          gmail("Email code"),
          { icon: "qr", label: "QR check-in", color: "#c084fc" },
        ],
      },
      {
        kind: "auto",
        label: "Automation",
        title: "Remind.",
        accent: "Then release.",
        caption: "One-time codes, reminders, check-in and no-show tracking.",
        mode: "digest",
      },
      {
        kind: "safe",
        label: "Safeguards",
        caption: "Booking data would be deleted automatically.",
        leftTitle: "Checked",
        left: ["One-time email code", "QR at the room", "No-show noted"],
        rightTitle: "Then deleted",
        right: "Booking data is removed on its own.",
      },
      {
        kind: "outro",
        label: "Outro",
        line: "Designed with AI.",
        accent: "Less staff intervention.",
        note: "A proposal, with privacy safeguards built in.",
        caption: "A proposal, with privacy safeguards built in.",
      },
    ],
  },
  eres: {
    id: "eres",
    chapters: [
      {
        kind: "hook",
        label: "Hook",
        words: ["Vendor X.", "Vendor Y.", "Vendor Z.", "Another status page."],
        caption: "Illustrative only. No real records.",
      },
      {
        kind: "before",
        label: "Before",
        title: "One site",
        accent: "at a time.",
        caption: "Outages, maintenance and content changes, checked vendor by vendor.",
        panels: [
          { icon: "vendor", label: "Status page", color: "#3dd68c" },
          { icon: "read", label: "Release notes", color: "#7aa2ff" },
          { icon: "mail", label: "Another login", color: "#ff8a5b" },
        ],
      },
      {
        kind: "intro",
        label: "Introducing",
        title: "E-resources",
        accent: "Round-up.",
        caption: "Every vendor update, in one short read.",
        device: "browser",
        screen: ["A–Z databases", "Outage", "Maintenance", "Content change"],
      },
      {
        kind: "build",
        label: "Building",
        title: "One",
        accent: "short read.",
        caption: "The vendors behind the A–Z databases, gathered together.",
        line: "On the 1st and the 15th.",
      },
      {
        kind: "designed",
        label: "Designed with AI",
        title: "Read the",
        accent: "vendor news.",
        caption: "AI picks out what needs attention.",
        tools: [
          { icon: "vendor", label: "Status pages", color: "#7aa2ff" },
          { icon: "read", label: "Release notes", color: "#c084fc" },
          { icon: "mail", label: "In-chat digest", color: "#3dd68c" },
        ],
      },
      {
        kind: "auto",
        label: "Automation",
        title: "1st",
        accent: "and 15th.",
        caption: "Weekend round-ups wait until Monday. A short note when nothing changed.",
        mode: "digest",
      },
      {
        kind: "outro",
        label: "Outro",
        line: "Designed with AI.",
        accent: "Twice a month, in one place.",
        note: "No more checking each vendor site one by one. No real records.",
        caption: "No more checking each vendor site one by one.",
      },
    ],
  },
};
