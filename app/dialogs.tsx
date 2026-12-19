import { useState, useEffect, useRef, FormEvent } from "react";
import { z } from "zod";
import { calendarFile } from "./calendar";
import Markdown from "react-markdown";
import {
  Check,
  ChevronRight,
  X,
  Plus,
  ArrowUpRight,
  Copy,
  Star,
  Archive,
  Trash2,
  PenLine,
  Download,
} from "lucide-react";
import { useApp, go, projectPath } from "./store";
import {
  roles,
  missions,
  tools,
  date,
  when,
  format,
  time,
  blank,
  demo,
  uid,
  Entry,
  Kind,
  Project,
  reminders,
  days,
  metrics,
} from "./model";
import {
  Avatar,
  IconButton,
  TaskRow,
  Activity,
  People,
  Empty,
  ProjectName,
} from "./ui";
import {
  CopyForm,
  Editor,
  ProjectEditor,
  Field,
  Options,
  labels,
} from "./forms";
export function Dialogs() {
  const { modal, close, toast } = useApp(),
    ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    el.querySelector<HTMLInputElement>('input:not([type="checkbox"])')?.focus({
      preventScroll: true,
    });
    return () => el.close();
  }, []);
  if (!modal) return null;
  const { name, item, editing } = modal;
  const titles: Record<string, string> = {
    project: editing ? "Edit project" : "New project",
    detail: item?.title || "",
    invite: "Invite teammates",
    account: "Your account",
    search: "Search workspace",
    updates: "Notifications",
    team: "Switch workspace",
    tools: "More tools",
    start: "Welcome to Nexa Labs.ai",
    help: "Help & shortcuts",
    access: editing?.name || "",
    copy: "Copy to project",
    confirm: modal.title || "",
  };
  return (
    <dialog
      ref={ref}
      onCancel={close}
      aria-labelledby="dialogTitle"
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="dialogBody">
        <div className="between dialogTitle">
          <h2 id="dialogTitle">
            {titles[name] || (item ? "Edit " : "New ") + labels[name as Kind]}
          </h2>
          <IconButton label="Close" onClick={close}>
            <X />
          </IconButton>
        </div>
        {name === "project" ? (
          <ProjectEditor />
        ) : name === "detail" ? (
          <Detail item={item!} />
        ) : name === "copy" ? (
          <CopyForm item={item!} />
        ) : name === "access" ? (
          <ProjectOptions p={editing!} />
        ) : name === "start" ? (
          <Onboarding />
        ) : name === "invite" ? (
          <Invite />
        ) : name === "confirm" ? (
          <div className="stack">
            <p>
              This will permanently remove the selected content from this
              browser.
            </p>
            <div className="row">
              <button onClick={close} className="secondary grow">
                Cancel
              </button>
              <button className="danger grow" onClick={modal.confirm}>
                Delete
              </button>
            </div>
          </div>
        ) : name in labels ? (
          <Editor kind={name as Kind} />
        ) : (
          <Menu />
        )}
        {toast && (
          <span className="dialogToast" role="status">
            {toast}
          </span>
        )}
      </div>
    </dialog>
  );
}
function Menu() {
  const {
      modal,
      me,
      team,
      db,
      open,
      close,
      view,
      switchTo,
      commit,
      events,
      tasks,
    } = useApp(),
    name = modal!.name;
  const [query, set] = useState("");
  function visit(path: string) {
    close();
    go(path);
  }
  const match = (s: string) => s.toLowerCase().includes(query.toLowerCase());
  const projects = team.projects.filter((p) => match(p.name)),
    items = team.entries
      .filter((e) =>
        match([e.title, e.body, e.tags, e.notes, e.type].join(" ")),
      )
      .slice(0, 40);
  if (name === "search")
    return (
      <div className="stack">
        <input
          type="search"
          aria-label="Search workspace"
          placeholder="Search projects, tasks, notes, tags…"
          value={query}
          onChange={(e) => set(e.target.value)}
        />
        <div>
          {projects.map((p) => (
            <button
              key={p.id}
              className="listRow"
              onClick={() => visit(projectPath(p.id))}
            >
              <ProjectName id={p.id} />
              <small>Project</small>
            </button>
          ))}
          {items.map((e) => (
            <button key={e.id} className="listRow" onClick={() => view(e)}>
              <span className="grow">{e.title}</span>
              <small>{labels[e.kind]}</small>
            </button>
          ))}
          {!items.length && !projects.length && (
            <Empty title="No matches">
              <button className="link" onClick={() => set("")}>
                Clear search
              </button>
            </Empty>
          )}
        </div>
      </div>
    );
  if (name === "team")
    return (
      <div className="stack">
        {db.teams.map((t) => (
          <button className="listRow" key={t.id} onClick={() => switchTo(t.id)}>
            {t.name}
            {team.id === t.id && <Check />}
          </button>
        ))}
        <button className="secondary" onClick={() => open("start")}>
          <Plus />
          Create or join a team
        </button>
      </div>
    );
  if (name === "account")
    return (
      <div className="stack">
        <div className="row">
          <Avatar person={me} size={40} />
          <div>
            {me.name}
            <p>{me.email}</p>
          </div>
        </div>
        <button className="secondary" onClick={() => visit("Settings/Profile")}>
          Edit profile
        </button>
        <button className="secondary" onClick={() => open("start")}>
          Sign in or start onboarding
        </button>
        <small>Local preview · Data stays in this browser.</small>
      </div>
    );
  if (name === "tools")
    return (
      <div>
        {tools.map((t) => (
          <button key={t} className="listRow" onClick={() => visit(t)}>
            <span className="grow">{t}</span>
            <ChevronRight />
          </button>
        ))}
      </div>
    );
  if (name === "updates")
    return (
      <div className="stack">
        <div className="between">
          <strong>Reminders</strong>
          <button
            className="link"
            onClick={() => {
              commit((t) => {
                t.seen = Date.now();
              }, "Marked as read");
              close();
            }}
          >
            Mark all read
          </button>
        </div>
        {[...events, ...tasks.filter((t) => !t.done)]
          .filter(
            (e) =>
              e.due &&
              days(e.due) >= 0 &&
              days(e.due) <= (e.kind === "deadline" ? 7 : 1) &&
              team.preferences.includes(
                reminders[e.kind === "meeting" ? 0 : e.kind === "task" ? 1 : 2],
              ),
          )
          .map((e) => (
            <button
              className="listRow"
              key={e.id}
              onClick={() =>
                e.kind === "deadline" ? visit(projectPath(e.id)) : view(e)
              }
            >
              <span className="grow">{e.title}</span>
              {when(e.due!)}
            </button>
          ))}
        <strong>Latest updates</strong>
        <Activity />
        <button
          className="secondary"
          onClick={() => visit("Settings/Notifications")}
        >
          Manage notifications
        </button>
      </div>
    );
  return (
    <div className="stack">
      <p>
        Use Ctrl / ⌘ K to find projects, notes and tasks. Escape closes a
        dialog.
      </p>
      <p>
        Choose the workspace name to start onboarding. In Settings, preview a
        teammate’s role. Use More tools for trip planning, design, development
        and learning.
      </p>
      <p>
        Changes are stored in this browser. Authentication, email delivery,
        remote synchronization and AI services are previews.
      </p>
      <button className="secondary" onClick={() => open("start")}>
        Try onboarding
      </button>
    </div>
  );
}
function ProjectOptions({ p }: { p: Project }) {
  const { access, commit, open, close } = useApp();
  function edit(change: Partial<Project>) {
    commit(
      (t) =>
        Object.assign(
          t.projects.find((x) => x.id === p.id)!,
          change,
        ),
      "Project updated",
    );
    close();
  }
  return (
    <div className="stack">
      <button
        className="secondary"
        onClick={() => {
          close();
          go(projectPath(p.id));
        }}
      >
        Open project
        <ArrowUpRight />
      </button>
      <button
        className="secondary"
        onClick={() => edit({ favorite: !p.favorite })}
      >
        <Star />
        {p.favorite ? "Remove from favorites" : "Add to favorites"}
      </button>
      {access.schedule && (
        <button
          className="secondary"
          onClick={() => open("project", { editing: p })}
        >
          <PenLine />
          Edit project
        </button>
      )}
      {access.lead && (
        <>
          <button
            className="secondary"
            onClick={() => edit({ archived: !p.archived })}
          >
            <Archive />
            {p.archived ? "Restore" : "Archive"} project
          </button>
          <button
            className="link warn"
            onClick={() =>
              open("confirm", {
                title: "Delete " + p.name + " and its contents?",
                confirm: () => {
                  commit((t) => {
                    t.projects = t.projects.filter((x) => x.id !== p.id);
                    t.entries = t.entries.filter((x) => x.project !== p.id);
                    t.entries.forEach((e) => {
                      if (e.items)
                        e.items = e.items.filter((i) =>
                          t.entries.some((x) => x.id === i),
                        );
                    });
                  }, "Project deleted");
                  go("Projects");
                  close();
                },
              })
            }
          >
            <Trash2 />
            Delete project
          </button>
        </>
      )}
    </div>
  );
}
function Detail({ item: e }: { item: Entry }) {
  const { team, access, me, person, open, view, notify, save, close } =
      useApp(),
    k = e.kind,
    [answer, set] = useState("");
  const canEdit =
    k === "competition" || k === "meeting"
      ? access.schedule
      : k === "message"
        ? e.author === me.id
        : access.write;
  return (
    <div className="stack">
      <div className="between">
        <ProjectName id={e.project} />
        <small>
          {e.type || labels[k]} · {person(e.author).name}
        </small>
      </div>
      {e.due && (
        <strong>
          {format(e.due, {
            weekday: "short",
            month: "long",
            day: "numeric",
            year: "numeric",
          })}
          {e.at && " · " + time(e.at)} {e.timezone}{" "}
          {e.duration && " · " + e.duration + " min"}
        </strong>
      )}
      {e.people && (
        <div className="stack">
          <People ids={e.people} limit={12} />
          <p>{e.people.map((id) => person(id).name).join(", ")}</p>
        </div>
      )}
      {e.due && (k === "meeting" || k === "task") && (
        <a
          className="row link"
          href={calendarFile(e, team.preferences)}
          download="nexa-labs-ai.ics"
        >
          <Download />
          Add to calendar (.ics)
        </a>
      )}
      {(k === "task" || k === "decision") && (
        <div className="row">
          <Avatar person={person(e.owner || e.author)} />
          {person(e.owner || e.author).name}
          {e.blocked && !e.done && <small className="warn">Blocked</small>}
        </div>
      )}
      {e.tags && <p>{e.tags}</p>}
      {e.code && <span className="alert">Contains prewritten code</span>}
      {e.prize && (
        <strong>
          {e.year} · {e.prize}
        </strong>
      )}
      {e.amount && <strong>${e.amount}</strong>}
      {e.kind === "itinerary" && e.theme && (
        <a
          className="row link"
          href={
            "https://www.google.com/maps/dir/?api=1&destination=" +
            encodeURIComponent(e.theme)
          }
          target="_blank"
          rel="noreferrer"
        >
          Directions to {e.theme}
          <ArrowUpRight />
        </a>
      )}
      {e.kind === "talk" && e.theme && <strong>{e.theme}</strong>}
      {e.kind === "competition" && e.theme && (
        <p>
          {e.theme} · Team of {e.size} · Prewritten code {e.rule}
        </p>
      )}
      {e.criteria && <pre>{e.criteria}</pre>}
      {e.scores?.map((s, i) => (
        <div className="between" key={i}>
          {metrics[i]}
          <strong>{s}/5</strong>
        </div>
      ))}
      {k === "meeting" && <h3>Agenda</h3>}
      {e.body &&
        (k === "asset" ? (
          <pre>{e.body}</pre>
        ) : (
          <div className="markdown">
            <Markdown>{e.body}</Markdown>
          </div>
        ))}
      {e.url && (
        <a
          className="secondary row"
          target="_blank"
          rel="noopener noreferrer"
          href={e.url}
        >
          <ArrowUpRight />
          {k === "meeting" ? "Join meeting" : "Open link"}
        </a>
      )}
      {e.file && (
        <>
          {(e.file.startsWith("data:image/") ||
            e.file.startsWith("/cover")) && (
            <img src={e.file} alt={e.title} className="preview" />
          )}
          <a href={e.file} download={e.filename} className="row link">
            <Download />
            {e.filename}
          </a>
        </>
      )}
      {e.items?.map((id) => {
        const it = team.entries.find((x) => x.id === id);
        return (
          it && (
            <button key={id} className="listRow" onClick={() => view(it)}>
              {it.title}
              <ChevronRight />
            </button>
          )
        );
      })}
      {k === "meeting" && (
        <>
          <h3>Meeting notes</h3>
          <p className="entryText">
            {e.notes || "Add notes by editing this meeting."}
          </p>
          <h3>Action items</h3>
          {team.entries
            .filter((t) => t.meeting === e.id)
            .map((t) => (
              <TaskRow e={t} key={t.id} showOwner />
            ))}
          {access.write && (
            <button
              className="secondary"
              onClick={() =>
                open("task", {
                  project: e.project,
                  defaults: { meeting: e.id, due: e.due },
                })
              }
            >
              <Plus />
              Add action item
            </button>
          )}
        </>
      )}
      {k === "task" && access.write && (
        <button
          className="secondary"
          onClick={() => {
            save({ ...e, done: !e.done });
            close();
          }}
        >
          {e.done ? "Reopen task" : "Mark complete"}
        </button>
      )}
      {k === "lesson" && !e.completed?.includes(me.id) && (
        <>
          {e.quiz && (
            <Field label={e.quiz}>
              <input value={answer} onChange={(a) => set(a.target.value)} />
            </Field>
          )}
          <button
            className="secondary"
            onClick={() => {
              if (
                e.quiz &&
                e.answer?.trim().toLowerCase() !== answer.trim().toLowerCase()
              )
                return notify("Try another answer.");
              save({ ...e, completed: [...(e.completed || []), me.id] });
              close();
            }}
          >
            Mark complete
          </button>
        </>
      )}
      <div className="actions">
        {canEdit && (
          <button className="primary" onClick={() => open(k, { item: e })}>
            <PenLine />
            Edit {labels[k]}
          </button>
        )}
        {access.write && ["asset", "note"].includes(k) && (
          <button
            className="secondary"
            onClick={() => open("copy", { item: e })}
          >
            <Copy />
            Copy to project
          </button>
        )}
        {e.body && (
          <button
            className="link"
            onClick={async () => {
              await navigator.clipboard.writeText(e.body!);
              notify("Copied");
            }}
          >
            Copy text
          </button>
        )}
      </div>
    </div>
  );
}
function Invite() {
  const { team, commit, notify } = useApp(),
    [link, set] = useState(""),
    [role, choose] = useState("Member");
  return (
    <form
      className="stack"
      onSubmit={(ev) => {
        ev.preventDefault();
        const id = uid(),
          d = new FormData(ev.currentTarget);
        commit((t) =>
          t.invites.push({
            email: String(d.get("email")),
            role,
            id,
            project: String(d.get("project") || ""),
          }),
        );
        set(location.origin + "/#Join/" + id);
      }}
    >
      <Field label="Email address">
        <input
          type="email"
          name="email"
          required
          placeholder="teammate@example.com"
        />
      </Field>
      <Field label="Role">
        <select value={role} onChange={(e) => choose(e.target.value)}>
          <Options values={roles.slice(1)} />
        </select>
      </Field>
      <Field label="Project">
        <select required={role === "Guest"} name="project">
          <option value="">Choose project</option>
          {team.projects.map((p) => (
            <option value={p.id} key={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </Field>
      <small>
        Invite links work in this browser only. Email delivery is offline.
      </small>
      <button className="primary">Create invite link</button>
      {link && (
        <>
          <input aria-label="Invite link" value={link} readOnly />
          <button
            type="button"
            className="secondary"
            onClick={() =>
              navigator.clipboard
                .writeText(link)
                .then(() => notify("Link copied"))
            }
          >
            Copy invite link
          </button>
        </>
      )}
    </form>
  );
}
function Onboarding() {
  const { db, commit, close, as } = useApp();
  const [step, next] = useState(location.hash.startsWith("#Join/") ? 1 : 0),
    [name, setName] = useState(db.profile.name),
    [email, setEmail] = useState(db.profile.email),
    [workspace, setTeam] = useState(""),
    [members, setMembers] = useState(""),
    [project, setProject] = useState(""),
    [due, setDue] = useState(date(7)),
    [samples, setSamples] = useState(false),
    [type, setType] = useState(missions[0]),
    [link, setLink] = useState(
      location.hash.startsWith("#Join/") ? location.href : "",
    ),
    [error, fail] = useState("");
  function submit(ev: FormEvent) {
    ev.preventDefault();
    if (step === 1 && link) {
      const token = link.split("/").pop(),
        t = db.teams.find((t) => t.invites.some((i) => i.id === token));
      if (!t) return fail("This invite does not exist in this browser.");
      accept(t.id, token!);
      return;
    }
    if (
      step === 2 &&
      members &&
      splitEmails(members).some((s) => !z.email().safeParse(s).success)
    )
      return fail("Check the email addresses and separate them with commas.");
    if (step < 3) {
      fail("");
      next(step + 1);
      return;
    }
    const person = { ...db.profile, name: name.trim(), email };
    const t = samples ? demo(person) : blank(workspace, person);
    t.name = workspace.trim();
    t.invites = splitEmails(members).map((email) => ({
      email,
      id: uid(),
      role: "Member",
      project: "",
    }));
    t.projects.unshift({
      id: uid(),
      name: project.trim(),
      description: "",
      type,
      due,
      cover: 0,
      rule: "Unclear",
      favorite: true,
      members: t.members.map((m) => m.id),
    });
    if (
      commit((_, d) => {
        d.teams.push(t);
        d.active = t.id;
        d.profile = person;
      }, "Workspace created")
    ) {
      as("me");
      close();
      go("Home");
    }
  }
  function splitEmails(s: string) {
    return s
      .split(",")
      .map((a) => a.trim())
      .filter(Boolean);
  }
  function accept(teamId: string, id: string) {
    const member = uid();
    commit((_, d) => {
      const t = d.teams.find((x) => x.id === teamId)!,
        invite = t.invites.find((x) => x.id === id)!;
      t.members.push({
        id: member,
        name: invite.email.split("@")[0],
        email: invite.email,
        role: invite.role,
      });
      t.invites = t.invites.filter((x) => x.id !== id);
      t.projects.find((p) => p.id === invite.project)?.members.push(member);
      d.active = t.id;
    }, "Invite accepted in preview");
    as(member);
    close();
    go("Home");
  }
  return (
    <form className="stack" onSubmit={submit}>
      <div className="onboardHeader">
        <img src={"/cover" + [0, 1, 2, 0][step] + ".webp"} alt="" />
        <div className="stepBar">
          {[0, 1, 2, 3].map((s) => (
            <i className={s <= step ? "filled" : ""} key={s} />
          ))}
        </div>
        <small>Step {step + 1} of 4 · Local preview</small>
      </div>
      <h3>
        {
          [
            "Sign in or create an account",
            "Create or join a team",
            "Invite teammates",
            "Your first project",
          ][step]
        }
      </h3>
      {step === 0 ? (
        <>
          <Field label="Full name">
            <input
              required
              pattern=".*\S.*"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </Field>
          <Field label="Email">
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </Field>
          <button
            type="button"
            className="secondary"
            onClick={() => {
              setName(db.profile.name);
              setEmail(db.profile.email);
              next(1);
            }}
          >
            <strong className="googleLogo">G</strong>Continue with Google ·
            Preview
          </button>
          <p>
            No credentials are collected. Use sample details to explore setup.
          </p>
        </>
      ) : step === 1 ? (
        <>
          <Field label="Team name">
            <input
              required={!link}
              pattern=".*\S.*"
              value={workspace}
              onChange={(e) => setTeam(e.target.value)}
            />
          </Field>
          <Field label="Or paste a local invitation link">
            <input value={link} onChange={(e) => setLink(e.target.value)} />
          </Field>
        </>
      ) : step === 2 ? (
        <>
          <Field label="Email addresses (optional)">
            <textarea
              value={members}
              onChange={(e) => setMembers(e.target.value)}
              placeholder="Comma-separated email addresses"
            />
          </Field>
          <p>
            Copy local invite links later from Settings. No email will be sent.
          </p>
        </>
      ) : (
        <>
          <Field label="Project name">
            <input
              required
              pattern=".*\S.*"
              value={project}
              onChange={(e) => setProject(e.target.value)}
            />
          </Field>
          <Field label="Mission type">
            <select value={type} onChange={(e) => setType(e.target.value)}>
              <Options values={missions} />
            </select>
          </Field>
          <Field label="Deadline">
            <input
              type="date"
              required
              value={due}
              onChange={(e) => setDue(e.target.value)}
            />
          </Field>
          <label>
            <input
              type="checkbox"
              checked={samples}
              onChange={(e) => setSamples(e.target.checked)}
            />{" "}
            Include sample projects and team data
          </label>
        </>
      )}
      {error && <p className="alert">{error}</p>}
      <div className="row">
        {step > 0 && (
          <button
            type="button"
            className="secondary"
            onClick={() => {
              fail("");
              next(step - 1);
            }}
          >
            Back
          </button>
        )}
        <button className="primary grow">
          {step === 3
            ? "Open workspace"
            : step === 1 && link
              ? "Join workspace"
              : step === 2 && !members
                ? "Skip for now"
                : "Continue"}
        </button>
      </div>
    </form>
  );
}
