import { useState, useEffect, useRef } from "react";
import {
  ArrowUpRight,
  ListChecks,
  Plus,
  Star,
  Send,
  FileText,
  Layers,
  Box,
  AtSign,
} from "lucide-react";
import {
  Entry,
  Kind,
  days,
  format,
  time,
  split,
  sum,
  types,
  roles,
  makeEntry,
  reminders,
  metrics,
} from "./model";
import { go, useApp } from "./store";
import {
  Avatar,
  Empty,
  Heading,
  Section,
  TaskRow,
  EventRow,
  ProjectName,
  Tabs,
  Activity,
  PlusButton,
  IconButton,
} from "./ui";
import { Field, Options, toggle, labels } from "./forms";
export function Overview() {
  const { team, project, open, person, access } = useApp(),
    p = project!;
  const tasks = team.entries.filter(
      (e) => e.project === p.id && e.kind === "task",
    ),
    blocked = tasks.filter((e) => !e.done && e.blocked),
    checklist = tasks.filter((e) => e.checklist);
  const [mode, set] = useState("Checklist");
  const filtered =
    mode === "Checklist" ? checklist : mode === "Blockers" ? blocked : tasks;
  return (
    <div className="split">
      <div className="stack">
        <section className="panel pad">
          {p.logo && (
            <img className="preview" src={p.logo} alt="Project logo" />
          )}
          <h2>Mission brief</h2>
          <p>{p.description || "Add a description in project options."}</p>
          <strong>Prewritten code · {p.rule}</strong>
        </section>
        <section className="panel">
          <div className="panelHead">
            <h2>Submission checklist</h2>
            {access.write && (
              <IconButton
                label="Add checklist item"
                onClick={() =>
                  open("task", { defaults: { checklist: true, due: p.due } })
                }
              >
                <Plus />
              </IconButton>
            )}
          </div>
          <Tabs
            tabs={["Checklist", "Blockers", "All tasks"]}
            active={mode}
            set={set}
          />
          {filtered.map((e) => (
            <TaskRow e={e} key={e.id} showOwner />
          ))}
          {!filtered.length && (
            <Empty
              title={
                "No " + (mode === "Blockers" ? "open blockers" : "tasks yet")
              }
            />
          )}
        </section>
        <section className="panel">
          <div className="panelHead">
            <h2>Activity</h2>
          </div>
          <Activity project={p.id} />
        </section>
      </div>
      <div className="stack h-fit">
        <section className="panel pad">
          <p>Project deadline</p>
          <h1>
            {days(p.due) < 0
              ? "Past due"
              : days(p.due) === 0
                ? "Today"
                : days(p.due) + " day" + (days(p.due) > 1 ? "s" : "") + " left"}
          </h1>
          {format(p.due, { month: "long", day: "numeric", year: "numeric" })}
        </section>
        <section className="panel">
          <div className="panelHead">
            <h2>Members</h2>
          </div>
          {p.members.map((id) => (
            <div key={id} className="listRow">
              <Avatar person={person(id)} />
              <span className="grow">
                {person(id).name}
                <small className="block">{person(id).role}</small>
              </span>
              <small>
                {tasks.filter((e) => e.owner === id && !e.done).length} open
              </small>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}
export function Meetings() {
  const { project, events, access, open } = useApp(),
    [filter, set] = useState("Upcoming");
  const visible = events.filter(
    (e) =>
      (!project || e.project === project.id) &&
      (filter === "Deadlines"
        ? e.kind === "deadline"
        : filter === "Past"
          ? days(e.due!) < 0
          : days(e.due!) >= 0),
  );
  return (
    <>
      <Heading title="Meetings" sub="Team calls and project deadlines.">
        {access.schedule && (
          <PlusButton onClick={() => open("meeting")}>
            Schedule meeting
          </PlusButton>
        )}
      </Heading>
      <Tabs
        tabs={["Upcoming", "Deadlines", "Past"]}
        active={filter}
        set={set}
      />
      <section className="panel">
        {visible.map((e) => (
          <EventRow e={e} key={e.id} />
        ))}
        {!visible.length && <Empty title="Nothing scheduled" />}
      </section>
    </>
  );
}
export function Chat() {
  const { team, project, me, save, person, commit, view, access } = useApp();
  const channels = team.projects.filter((p) => p.members.includes(me.id));
  const [id, change] = useState(
      project?.id || (!access.write ? channels[0]?.id : "") || "",
    ),
    [msg, type] = useState("");
  const box = useRef<HTMLDivElement>(null);
  const messages = team.entries
    .filter((e) => e.kind === "message" && e.project === id)
    .sort((a, b) => a.created - b.created);
  const available = id ? channels.some((p) => p.id === id) : access.write;
  useEffect(() => {
    if (box.current) box.current.scrollTop = box.current.scrollHeight;
  }, [id, messages.length]);
  useEffect(() => {
    if (team.seen < Date.now())
      commit((t) => {
        t.seen = Date.now();
      });
  }, [id]);
  return (
    <div className="stack">
      {!project && (
        <>
          <Heading
            title="Chat"
            sub="Messages sync across tabs in this browser."
          />
          <select
            aria-label="Channel"
            value={id}
            onChange={(e) => {
              change(e.target.value);
              type("");
            }}
          >
            {access.write && <option value=""># Team-wide</option>}
            {channels.map((p) => (
              <option key={p.id} value={p.id}>
                # {p.name}
              </option>
            ))}
          </select>
        </>
      )}
      {available ? (
        <section className="panel pad">
          <div className="messages" ref={box}>
            {messages.map((e) => (
              <div className="row items-start!" key={e.id}>
                <Avatar person={person(e.author)} size={33} />
                <div className="grow">
                  <button onClick={() => view(e)}>
                    <strong>{person(e.author).name}</strong>
                    <small>
                      {new Date(e.created).toLocaleTimeString([], {
                        hour: "numeric",
                        minute: "2-digit",
                      })}
                    </small>
                  </button>
                  <div className="entryText">
                    {e.title.split(/(https?:\/\/\S+|@\w+)/g).map((s, i) =>
                      s.startsWith("http") ? (
                        <a key={i} href={s} target="_blank" rel="noreferrer">
                          {s}
                        </a>
                      ) : s.startsWith("@") ? (
                        <strong className="warn" key={i}>
                          {s}
                        </strong>
                      ) : (
                        s
                      ),
                    )}
                  </div>
                </div>
              </div>
            ))}
            {!messages.length && <Empty title="Start the conversation" />}
          </div>
          {msg.endsWith("@") && (
            <div className="choices">
              {team.members
                .filter(
                  (m) =>
                    !id ||
                    channels.find((p) => p.id === id)?.members.includes(m.id),
                )
                .map((m) => (
                  <button
                    key={m.id}
                    onClick={() => type(msg + m.name.split(" ")[0] + " ")}
                  >
                    {m.name}
                  </button>
                ))}
            </div>
          )}
          <form
            className="row"
            onSubmit={(ev) => {
              ev.preventDefault();
              if (msg.trim() && save(makeEntry("message", msg.trim(), id), ""))
                type("");
            }}
          >
            <IconButton
              label="Mention teammate"
              onClick={() => type(msg + "@")}
            >
              <AtSign />
            </IconButton>
            <input
              placeholder="Write a message…"
              aria-label="Message"
              value={msg}
              onChange={(e) => type(e.target.value)}
            />
            <button
              aria-label="Send message"
              disabled={!msg.trim()}
              className="primary"
            >
              <Send />
            </button>
          </form>
        </section>
      ) : (
        <Empty title="Only project members can open this channel" />
      )}
    </div>
  );
}
export function Tile({ e }: { e: Entry }) {
  const { view, person } = useApp();
  return (
    <button className="tile" onClick={() => view(e)}>
      {e.kind === "asset" ? (
        <span className={"assetPreview " + (e.type || "")}>
          {e.file?.startsWith("data:image/") || e.file?.startsWith("/cover") ? (
            <img src={e.file} alt="" />
          ) : e.type === "Logo" ? (
            <span style={{ fontSize: 42 }}>{e.body?.slice(0, 4)}</span>
          ) : e.type === "Component" ? (
            <span className="loaderPreview" />
          ) : e.type === "Checklist" ? (
            <span className="paper">
              <ListChecks />
              <i />
              <i />
              <i />
            </span>
          ) : (
            <Layers />
          )}
        </span>
      ) : e.kind === "preset" ? (
        <Box />
      ) : (
        <FileText />
      )}
      <small>
        {e.type || labels[e.kind]}
        {e.items ? " · " + e.items.length + " items" : ""}
        {e.code ? " · Prewritten code" : ""}
      </small>
      <h3>{e.title}</h3>
      {e.body && e.type !== "Logo" && <p className="clamp">{e.body}</p>}
      {e.tags && <small>{e.tags}</small>}
      {e.kind === "lesson" && (
        <span>
          {e.completed?.length || 0}/{e.people?.length} completed
        </span>
      )}
      {e.kind === "itinerary" && e.theme && <small>{e.theme}</small>}
      {e.amount && <strong>${e.amount}</strong>}
      {e.due && (
        <small>
          {format(e.due)} {e.at && time(e.at)}
        </small>
      )}
      <div className="between">
        <ProjectName id={e.project} />
        <Avatar person={person(e.author)} size={24} />
      </div>
    </button>
  );
}
export function Library({
  assets = false,
  retro = false,
}: {
  assets?: boolean;
  retro?: boolean;
}) {
  const { project, team, open, access } = useApp(),
    [tab, set] = useState(assets ? "Assets" : retro ? "Lessons" : "Notes"),
    [q, search] = useState(""),
    [type, filter] = useState(""),
    [tag, setTag] = useState("");
  const k: Kind = assets
    ? tab === "Assets"
      ? "asset"
      : "preset"
    : retro
      ? "retro"
      : tab === "Notes"
        ? "note"
        : tab === "Decisions"
          ? "decision"
          : "retro";
  const all = team.entries.filter(
    (e) =>
      e.kind === k && (!project || project.id === e.project || k === "preset"),
  );
  const tags = [...new Set(all.flatMap((e) => split(e.tags)))];
  const items = all.filter(
    (e) =>
      [e.title, e.body, e.tags]
        .join(" ")
        .toLowerCase()
        .includes(q.toLowerCase()) &&
      (!type || e.type === type) &&
      (!tag || split(e.tags).includes(tag)),
  );
  function clear() {
    search("");
    filter("");
    setTag("");
  }
  return (
    <>
      <Heading
        title={assets ? "Asset library" : retro ? "Retrospective" : "Team wiki"}
        sub={
          assets
            ? "Reusable work and starter presets."
            : retro
              ? "Save lessons to the team playbook."
              : "Shared research, decisions and lessons."
        }
      >
        {access.write && (
          <PlusButton
            onClick={() =>
              open(k, { project: k === "preset" ? "" : project?.id })
            }
          >
            New {labels[k]}
          </PlusButton>
        )}
      </Heading>
      {!retro && (
        <Tabs
          tabs={
            assets ? ["Assets", "Presets"] : ["Notes", "Decisions", "Lessons"]
          }
          active={tab}
          set={(s) => {
            set(s);
            clear();
          }}
        />
      )}
      <div className="filters">
        <input
          type="search"
          placeholder="Search titles, content and tags"
          aria-label="Filter library"
          value={q}
          onChange={(e) => search(e.target.value)}
        />
        {k === "asset" && (
          <select
            aria-label="Type"
            value={type}
            onChange={(e) => filter(e.target.value)}
          >
            <option value="">All types</option>
            <Options values={types} />
          </select>
        )}
        {!!tags.length && (
          <select
            aria-label="Tag"
            value={tag}
            onChange={(e) => setTag(e.target.value)}
          >
            <option value="">All tags</option>
            <Options values={tags} />
          </select>
        )}
      </div>
      {items.length ? (
        <div className="grid3">
          {items.map((e) => (
            <Tile key={e.id} e={e} />
          ))}
        </div>
      ) : (
        <Empty
          title={
            all.length
              ? "No matching items"
              : "No " + tab.toLowerCase() + " yet"
          }
        >
          {all.length ? (
            <button className="secondary" onClick={clear}>
              Clear filters
            </button>
          ) : (
            <p>Save a {labels[k]} to make it available here.</p>
          )}
        </Empty>
      )}
    </>
  );
}
function Weights({ value }: { value?: string }) {
  if (!value) return <p>No weights entered</p>;
  return (
    <div className="stack">
      {value
        .trim()
        .split("\n")
        .map((line, index) => {
          const weight = parseInt(line.slice(line.lastIndexOf(":") + 1));
          return (
            <div className="weight" key={index}>
              <span>{line.slice(0, line.lastIndexOf(":"))}</span>
              <div>
                <i
                  style={{
                    width: weight + "%",
                    background: ["#ef714d", "#18988c", "#8c72de"][index % 3],
                  }}
                />
              </div>
              <strong>{weight}%</strong>
            </div>
          );
        })}
    </div>
  );
}
export function Intel() {
  const { team, project, access, open, view, commit, save, me } = useApp(),
    [chosen, set] = useState(project?.id || team.projects[0]?.id || ""),
    [tab, change] = useState("Rules"),
    [order, sort] = useState("Highest score");
  const entries = team.entries.filter((e) => e.project === chosen),
    c = entries.find((e) => e.kind === "competition"),
    winners = entries.filter((e) => e.kind === "winner"),
    ideas = entries
      .filter((e) => e.kind === "idea")
      .sort((a, b) =>
        order === "Highest score"
          ? sum(b.scores) - sum(a.scores)
          : b.created - a.created,
      );
  function summarize(mode: string, idea?: Entry) {
    const tech = winners.flatMap((w) => split(w.tags)),
      common = [...new Set(tech.filter((s, i) => tech.indexOf(s) !== i))];
    const text = idea
      ? metrics
          .map(
            (m, i) =>
              "- " +
              m +
              ": " +
              idea.scores![i] +
              "/5 · " +
              (idea.scores![i] >= 4
                ? "Strong team rating"
                : "Review with the team"),
          )
          .join("\n") +
        "\n\nJudging weights\n" +
        (c?.criteria || "Not entered")
      : mode === "Rules"
        ? [
            "Dates " + c!.start + " – " + c!.due,
            "Team size " + c!.size,
            "Prewritten code " + c!.rule,
            c!.criteria,
            c!.body,
          ].join("\n\n")
        : winners
            .map(
              (w) =>
                "- " +
                w.title +
                " · " +
                [w.prize, w.body].filter(Boolean).join(" — "),
            )
            .join("\n") +
          "\n\nRepeated technologies: " +
          (common.join(", ") || "None yet") +
          "\n\n### Three angles to test\n- Address an underserved audience.\n- Show a live before-and-after comparison.\n- Tie the demo to a sponsor goal.";
    const note = makeEntry(
      "note",
      (idea?.title || c?.title || "Intel") + " · " + mode,
      chosen,
      {
        body: "_Local summary · No AI service connected._\n\n" + text,
        tags: "Intel",
        author: me.id,
      },
    );
    if (save(note, "Saved to wiki")) view(note);
  }

  return (
    <>
      <Heading title="Intel Lab" sub="Competition research and idea scoring.">
        {!project && (
          <select
            aria-label="Research project"
            value={chosen}
            onChange={(e) => set(e.target.value)}
          >
            {team.projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        )}
      </Heading>
      <Tabs
        tabs={["Rules", "Past winners", "Ideas"]}
        active={tab}
        set={change}
      />
      {!chosen ? (
        <Empty title="Create a project to begin research" />
      ) : tab === "Rules" ? (
        c ? (
          <section className="panel pad">
            <div className="between">
              <h2>{c.title}</h2>
              {access.schedule && (
                <button
                  className="secondary"
                  onClick={() => open("competition", { item: c })}
                >
                  Edit rules
                </button>
              )}
            </div>
            <div className="ratingGrid">
              <span>
                Theme<strong>{c.theme || "Open"}</strong>
              </span>
              <span>
                Dates
                <strong>
                  {format(c.start!)} – {format(c.due!)}
                </strong>
              </span>
              <span>
                Team limit<strong>{c.size} people</strong>
              </span>
              <span>
                Prewritten code<strong>{c.rule}</strong>
              </span>
            </div>
            <p className="entryText">{c.body}</p>
            <h3>Judging criteria</h3>
            <Weights value={c.criteria} />
            <div className="actions">
              {c.url && (
                <a
                  className="link row"
                  href={c.url}
                  target="_blank"
                  rel="noreferrer"
                >
                  Event site
                  <ArrowUpRight />
                </a>
              )}
              {access.write && (
                <button className="primary" onClick={() => summarize("Rules")}>
                  Save rules summary
                </button>
              )}
            </div>
          </section>
        ) : (
          <Empty title="No competition details">
            {access.schedule && (
              <PlusButton
                onClick={() => open("competition", { project: chosen })}
              >
                Add competition
              </PlusButton>
            )}
          </Empty>
        )
      ) : tab === "Past winners" ? (
        <>
          <Section title="Past winners">
            {access.write && (
              <div className="actions">
                {!!winners.length && (
                  <button
                    className="secondary"
                    onClick={() => summarize("Winner patterns")}
                  >
                    Summarize winners
                  </button>
                )}
                <PlusButton onClick={() => open("winner", { project: chosen })}>
                  Add winner
                </PlusButton>
              </div>
            )}
          </Section>
          <div className="grid3">
            {winners.map((e) => (
              <Tile key={e.id} e={e} />
            ))}
          </div>
          {!winners.length && (
            <Empty title="Add a winner or paste a winning project link" />
          )}
        </>
      ) : (
        <>
          <Section title="Ideas">
            <div className="actions">
              <select
                value={order}
                aria-label="Sort ideas"
                onChange={(e) => sort(e.target.value)}
              >
                <Options values={["Highest score", "Newest"]} />
              </select>
              {access.write && (
                <PlusButton onClick={() => open("idea", { project: chosen })}>
                  Add idea
                </PlusButton>
              )}
            </div>
          </Section>
          <div className="stack">
            {ideas.map((e) => (
              <section key={e.id} className="panel pad">
                <div className="between">
                  <button onClick={() => view(e)}>
                    <h3>{e.title}</h3>
                    {e.chosen && <Star className="warn" />}
                  </button>
                  <strong>{sum(e.scores)}/25</strong>
                </div>
                <p>{e.body}</p>
                <div className="ratingGrid">
                  {metrics.map((m, i) => (
                    <span key={m}>
                      {m}
                      <strong>{e.scores?.[i]}/5</strong>
                    </span>
                  ))}
                </div>
                {access.write && (
                  <div className="actions">
                    <button
                      className="secondary"
                      onClick={() => open("idea", { item: e })}
                    >
                      Score idea
                    </button>
                    <button
                      className="secondary"
                      onClick={() => summarize("Score review", e)}
                    >
                      Save score review
                    </button>
                    <button
                      className="link"
                      onClick={() =>
                        commit((t) =>
                          t.entries.forEach((x) => {
                            if (x.project === chosen && x.kind === "idea")
                              x.chosen = x.id === e.id && !e.chosen;
                          }),
                        )
                      }
                    >
                      {e.chosen ? "Unchoose" : "Choose idea"}
                    </button>
                  </div>
                )}
              </section>
            ))}
            {!ideas.length && <Empty title="No ideas yet" />}
          </div>
        </>
      )}
      <p className="footnote">
        Local summaries use saved fields and team ratings. AI analysis is a
        preview.
      </p>
    </>
  );
}
export function SettingsPage() {
  const { team, me, open, access, commit, id, as, notify } = useApp(),
    tab = id || "Members";
  return (
    <>
      <Heading title="Settings" sub={team.name}>
        {access.manage && (
          <PlusButton onClick={() => open("invite")}>
            Invite teammates
          </PlusButton>
        )}
      </Heading>
      <Tabs
        tabs={["Members", "Profile", "Notifications"]}
        active={tab}
        set={(s) => go("Settings/" + s)}
      />
      {tab === "Members" ? (
        <section className="panel">
          <div className="panelHead">
            <h2>Team members</h2>
          </div>
          {team.members.map((m) => (
            <div className="listRow wrap" key={m.id}>
              <Avatar person={m} size={34} />
              <div className="grow">
                <strong>{m.name}</strong>
                <p>{m.skills || m.email}</p>
              </div>
              {m.id !== "me" && access.manage ? (
                <>
                  <select
                    aria-label={"Role for " + m.name}
                    value={m.role}
                    onChange={(e) =>
                      commit((t) => {
                        t.members.find((x) => x.id === m.id)!.role =
                          e.target.value;
                      }, "Role updated")
                    }
                  >
                    <Options values={roles.slice(1)} />
                  </select>
                  <button
                    className="link"
                    onClick={() => {
                      as(m.id);
                      go("Home");
                    }}
                  >
                    Preview
                  </button>
                </>
              ) : (
                <small>{m.role}</small>
              )}
            </div>
          ))}
          {access.manage &&
            team.invites.map((i) => (
              <div className="listRow wrap" key={i.id}>
                <span className="grow">{i.email} · Pending</span>
                <button
                  onClick={async () => {
                    await navigator.clipboard.writeText(
                      location.origin + "/#Join/" + i.id,
                    );
                    notify("Link copied");
                  }}
                >
                  Copy link
                </button>
                <button
                  className="link"
                  onClick={() =>
                    commit((t) => {
                      t.invites = t.invites.filter((x) => x.id !== i.id);
                    })
                  }
                >
                  Revoke
                </button>
              </div>
            ))}
        </section>
      ) : tab === "Profile" ? (
        <form
          className="panel pad"
          onSubmit={(ev) => {
            ev.preventDefault();
            const data = Object.fromEntries(new FormData(ev.currentTarget));
            commit((t, d) => {
              Object.assign(
                t.members.find((x) => x.id === me.id)!,
                data,
              );
              if (me.id === "me") Object.assign(d.profile, data);
            }, "Profile saved");
          }}
        >
          <Avatar person={me} size={60} />
          <Field label="Name">
            <input
              name="name"
              required
              pattern=".*\S.*"
              defaultValue={me.name}
            />
          </Field>
          <Field label="Email">
            <input name="email" type="email" required defaultValue={me.email} />
          </Field>
          <Field label="Skills">
            <input name="skills" defaultValue={me.skills} />
          </Field>
          <button className="primary">Save profile</button>
        </form>
      ) : (
        <section className="panel pad">
          <h3>Reminder preferences</h3>
          {reminders.map((s) => (
            <label key={s} className="listRow">
              <input
                type="checkbox"
                checked={team.preferences.includes(s)}
                onChange={() =>
                  commit((t) => {
                    t.preferences = toggle(t.preferences, s);
                  }, "Preferences saved")
                }
              />
              {s}
            </label>
          ))}
          <p>
            Export a meeting or task to your calendar to use reminder alerts.
            Email delivery and automatic sync are offline.
          </p>
        </section>
      )}
    </>
  );
}
