export const roles = [
  "Owner",
  "Project lead",
  "Team lead",
  "Coordinator",
  "Member",
  "Guest",
];
export const missions = ["Hackathon", "Competition", "Product", "Conference"];
export const types = [
  "Component",
  "Animation",
  "Screen",
  "Design",
  "Logo",
  "Checklist",
  "Doc",
  "Library list",
  "Other",
];
export const metrics = [
  "Rubric fit",
  "Demo feasibility",
  "Team skills",
  "Originality",
  "Sponsor fit",
];
export const projectTabs = [
  "Overview",
  "Wiki",
  "Intel",
  "Meetings",
  "Chat",
  "Assets",
  "Retro",
];
export const tools = [
  "Trip planner",
  "Build Studio",
  "Creative Suite",
  "Team skills",
  "Learning Hub",
];
export const colors = ["#f6734c", "#18988c", "#8c72de"];
export const uid = () => crypto.randomUUID();
export const date = (delta = 0) => {
  const now = new Date();
  now.setDate(now.getDate() + delta);
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
};
export const format = (
  value: string,
  options: Intl.DateTimeFormatOptions = { month: "short", day: "numeric" },
) =>
  value
    ? new Date(value.slice(0, 10) + "T12:00").toLocaleDateString(
        "en-US",
        options,
      )
    : "No date";
export const days = (d: string) =>
  Math.round((Date.parse(d.slice(0, 10)) - Date.parse(date())) / 86400000);
export const when = (value: string) =>
  !value
    ? "No date"
    : days(value) === 0
      ? "Today"
      : days(value) === 1
        ? "Tomorrow"
        : format(value);
export const time = (v: string) =>
  new Date("2025-01-01T" + v).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
export const zone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;
export const split = (s = "") =>
  s
    .split(/[,\n]/)
    .map((x) => x.trim())
    .filter(Boolean);
export const sum = (scores: number[] = []) => scores.reduce((a, b) => a + b, 0);
export type Person = {
  id: string;
  name: string;
  role: string;
  email: string;
  photo?: number;
  skills?: string;
};
export type Project = {
  id: string;
  name: string;
  type: string;
  due: string;
  cover: number;
  members: string[];
  description: string;
  rule: string;
  favorite: boolean;
  archived?: boolean;
  logo?: string;
};
export type Kind =
  | "task"
  | "meeting"
  | "note"
  | "decision"
  | "asset"
  | "preset"
  | "message"
  | "competition"
  | "winner"
  | "idea"
  | "expense"
  | "funding"
  | "itinerary"
  | "skill"
  | "lesson"
  | "retro"
  | "contact"
  | "talk";
export type Entry = {
  id: string;
  kind: Kind;
  title: string;
  project: string;
  author: string;
  created: number;
  body?: string;
  tags?: string;
  url?: string;
  file?: string;
  filename?: string;
  due?: string;
  owner?: string;
  done?: boolean;
  blocked?: boolean;
  meeting?: string;
  checklist?: boolean;
  at?: string;
  timezone?: string;
  duration?: string;
  people?: string[];
  notes?: string;
  type?: string;
  code?: boolean;
  items?: string[];
  visibility?: string;
  source?: string;
  start?: string;
  size?: string;
  rule?: string;
  criteria?: string;
  theme?: string;
  prize?: string;
  year?: string;
  scores?: number[];
  chosen?: boolean;
  amount?: string;
  completed?: string[];
  quiz?: string;
  answer?: string;
};
export type Team = {
  id: string;
  name: string;
  members: Person[];
  projects: Project[];
  entries: Entry[];
  invites: { id: string; email: string; role: string; project: string }[];
  activity: {
    person: string;
    title: string;
    project: string;
    created: number;
  }[];
  preferences: string[];
  seen: number;
};
export type Studio = { teams: Team[]; active: string; profile: Person };
export function makeEntry(
  kind: Kind,
  title: string,
  project = "",
  fields: Partial<Entry> = {},
): Entry {
  return {
    id: uid(),
    kind,
    title,
    project,
    author: "me",
    created: Date.now(),
    ...fields,
  };
}
export const initialProfile: Person = {
  id: "me",
  name: "Alex Morgan",
  role: "Owner",
  email: "alex@example.com",
  photo: 0,
  skills: "Product design, React",
};
export const reminders = [
  "Meetings · 24 hours and 15 minutes before",
  "Tasks · 1 day before",
  "Deadlines · 7 days and 1 day before",
  "Chat mentions",
];
export function blank(name: string, person: Person): Team {
  return {
    id: uid(),
    name,
    members: [{ ...person, role: "Owner" }],
    projects: [],
    entries: [],
    invites: [],
    activity: [],
    preferences: [...reminders],
    seen: 0,
  };
}
export function demo(person = initialProfile) {
  const t = blank("Orbit Studio", person);
  const p = "pulse",
    q = "terra",
    r = "nova";
  t.members.push(
    ...["Maya Chen", "Jordan Lee", "Sofia Reed", "Noah Kim", "Emma Davis"].map(
      (name, i) => ({
        id: String(i + 1),
        name,
        role: roles[i + 1],
        email: name.split(" ")[0].toLowerCase() + "@example.com",
        photo: i + 1,
        skills: [
          "Brand, UX",
          "TypeScript, Python",
          "Operations",
          "Data science",
          "Research",
        ][i],
      }),
    ),
  );
  t.projects = [
    {
      id: p,
      name: "Hack the North",
      type: "Hackathon",
      due: date(4),
      cover: 0,
      members: ["me", "1", "2", "3", "4"],
      description:
        "Build a voice-first navigation tool for accessible campuses.",
      rule: "Banned",
      favorite: true,
    },
    {
      id: q,
      name: "Terra Labs",
      type: "Competition",
      due: date(12),
      cover: 1,
      members: ["1", "4", "me", "2"],
      description: "Pitch an energy dashboard for community microgrids.",
      rule: "Allowed",
      favorite: true,
    },
    {
      id: r,
      name: "Orbit Conf",
      type: "Conference",
      due: date(24),
      cover: 2,
      members: ["3", "me", "1"],
      description: "Prepare our talk and booth for the design systems track.",
      rule: "Unclear",
      favorite: true,
    },
  ];
  const add = (
    kind: Kind,
    title: string,
    project = "",
    fields: Partial<Entry> = {},
  ) => {
    const e = makeEntry(kind, title, project, fields);
    t.entries.push(e);
    return e.id;
  };
  [
    "Finalize pitch deck",
    "Review judging criteria",
    "Submit speaker bio",
    "Polish demo flow",
    "Research past winners",
  ].forEach((title, i) =>
    add("task", title, [p, q, r, p, q][i], {
      owner: "me",
      due: date([0, 0, 1, 2, 3][i]),
      checklist: true,
    }),
  );
  t.projects.forEach((pr, i) =>
    [
      "Set the project brief",
      "Confirm teammates",
      "Share the timeline",
      "Draft the outline",
      "Map out the demo",
      "Gather feedback",
      "Book travel",
      "Review the budget",
      "Rehearse presentation",
      "Submit final materials",
    ]
      .slice(0, [6, 6, 5][i])
      .forEach((title, n) =>
        add("task", title, pr.id, {
          owner: pr.members.filter((x) => x !== "me")[
            n % (pr.members.length - 1)
          ],
          due: date(n + 1),
          done: n < [6, 4, 2][i],
          blocked: n === 4 && i !== 0,
          checklist: true,
        }),
      ),
  );
  ["Team standup", "Pitch deck review", "Design sync", "Speaker prep"].forEach(
    (title, i) =>
      add("meeting", title, [p, q, p, r][i], {
        people: t.projects[[0, 1, 0, 2][i]].members,
        at: ["10:00", "14:30", "11:00", "15:00"][i],
        timezone: zone(),
        duration: ["30", "45", "30", "60"][i],
        due: date([0, 0, 1, 3][i]),
        url: "https://meet.google.com/",
        body: "Share progress, review blockers and agree on next steps.",
      }),
  );
  const note = add("note", "Pitch deck outline", p, {
    body: "## Start with the problem\nShow the current journey.\n\n## Live demo\nFollow a single user from start to finish.\n\n## Close\nShare the measurable impact.",
    tags: "Pitch, Research",
    author: "1",
  });
  add("decision", "Use an offline demo", p, {
    body: "Venue Wi-Fi can be unreliable. Keep a local copy of every demo asset.",
    due: date(-1),
    author: "2",
  });
  add("note", "Studio playbook", "", {
    body: "## Kickoff\n- Agree on one measurable goal.\n- Assign an owner for the final submission.\n- Schedule the first demo.",
    tags: "Onboarding",
  });
  add("note", "Energy market interviews", q, {
    body: "Three local operators need a faster way to spot consumption spikes.",
    tags: "Research",
    author: "4",
  });
  const list = add("asset", "Submission checklist", p, {
    type: "Checklist",
    tags: "Planning, Hackathon",
    body: "Confirm team details\nCheck file sizes\nRecord a backup demo\nVerify repository visibility",
  });
  add("asset", "Orbit mark", r, { type: "Logo", tags: "Brand", body: "◉" });
  add("asset", "Loading indicator", q, {
    type: "Component",
    code: true,
    tags: "React, UI",
    body: '<progress aria-label="Loading" />',
  });
  add("asset", "Sunset cover", p, {
    type: "Design",
    tags: "Cover, Illustration",
    body: "Landscape artwork for a deck or project header.",
    file: "/cover0.webp",
    filename: "sunset.webp",
  });
  add("asset", "Speaker backdrop", r, {
    type: "Screen",
    tags: "Conference, Illustration",
    body: "Night sky backdrop for the main stage.",
    file: "/cover2.webp",
    filename: "night.webp",
  });
  add("asset", "Terra landscape", q, {
    type: "Design",
    tags: "Brand, Illustration",
    body: "Wind farm illustration for the opening slide.",
    file: "/cover1.webp",
    filename: "terra.webp",
  });
  add("preset", "Hackathon essentials", "", {
    items: [note, list],
    body: "Start with the pitch structure and submission checklist.",
    type: "Hackathon",
  });
  for (const pr of t.projects.slice(0, 2)) {
    add("competition", pr.name, pr.id, {
      start: date(1),
      due: pr.due,
      theme: pr === t.projects[0] ? "Accessible cities" : "Clean energy",
      size: "5",
      rule: pr.rule,
      criteria: "Impact: 40\nOriginality: 30\nExecution: 30",
      body: "Present a working demo and a three-minute pitch. Include all sources.",
    });
    add("winner", "Beacon", pr.id, {
      year: "2025",
      prize: "Grand prize",
      tags: "React, Maps",
      body: "A location-based safety companion with a live map demo.",
    });
    add("winner", "Open Path", pr.id, {
      year: "2024",
      prize: "Best accessibility",
      tags: "React, Voice",
      body: "Voice guidance for navigating public buildings.",
    });
    add("idea", "Step-free routing", pr.id, {
      scores: [5, 4, 5, 4, 3],
      body: "Plan accessible routes between campus buildings.",
    });
    add("idea", "Live transit alerts", pr.id, {
      scores: [4, 3, 4, 3, 4],
      body: "Highlight disruptions before departure.",
    });
  }
  ["", p, q, r].forEach((id, i) =>
    add(
      "message",
      [
        "I added our kickoff checklist to the library.",
        "The first demo is ready for review!",
        "Let’s use the latest interviews in the pitch.",
        "I’ll bring the booth materials.",
      ][i],
      id,
      { author: "1", created: Date.now() - 7200000 },
    ),
  );
  add("skill", "Product voice", "", {
    body: "Write in short sentences. Use concrete verbs and describe what happens next.",
    tags: "Writing",
  });
  add("lesson", "Practice your pitch", p, {
    people: ["me", "2"],
    body: "Record a three-minute run and review it with a teammate.",
    due: date(2),
  });
  t.activity = [
    "added Pitch deck outline to the wiki",
    "logged a decision about the demo",
    "scheduled Speaker prep",
    "uploaded the submission checklist",
  ].map((title, i) => ({
    title,
    project: [p, p, r, p][i],
    person: String(i + 1),
    created: Date.now() - [12, 48, 120, 190][i] * 60000,
  }));
  return t;
}
export function initial(): Studio {
  const t = demo();
  return { active: t.id, profile: initialProfile, teams: [t] };
}
export function rights(role: string) {
  const lead = roles.slice(0, 3).includes(role);
  return {
    manage: role === "Owner",
    lead,
    schedule: lead || role === "Coordinator",
    write: role !== "Guest",
  };
}
export function visible(t: Team, person: Person) {
  const access = rights(person.role),
    projects = t.projects.filter(
      (p) => access.lead || p.members.includes(person.id),
    );
  const allowed = (id: string) =>
    id ? projects.some((p) => p.id === id) : access.write;
  return {
    ...t,
    projects,
    entries: t.entries.filter(
      (e) =>
        allowed(e.project) &&
        (e.visibility !== "Leads only" || access.schedule) &&
        (e.kind !== "message" ||
          !e.project ||
          projects
            .find((p) => p.id === e.project)
            ?.members.includes(person.id)),
    ),
    activity: t.activity.filter((e) => allowed(e.project)),
  };
}
export function copyItems(
  entries: Entry[],
  project: Project,
  items: string[],
  includeCode = false,
) {
  return entries
    .filter(
      (e) =>
        items.includes(e.id) &&
        ["asset", "note"].includes(e.kind) &&
        (!e.code || project.rule !== "Banned" || includeCode),
    )
    .map((e) => ({
      ...e,
      id: uid(),
      source: e.id,
      project: project.id,
      created: Date.now(),
    }));
}
