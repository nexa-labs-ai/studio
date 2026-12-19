import { useState, ReactNode, FormEvent } from "react";
import { Check, Trash2 } from "lucide-react";
import { useApp, go, projectPath } from "./store";
import {
  date,
  Entry,
  Person,
  Project,
  Kind,
  missions,
  uid,
  types,
  makeEntry,
  metrics,
  zone,
  copyItems,
} from "./model";
import { Avatar } from "./ui";
export function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
    </label>
  );
}
export function Options({ values }: { values: string[] }) {
  return (
    <>
      {values.map((v) => (
        <option key={v}>{v}</option>
      ))}
    </>
  );
}
export function Members({
  members,
  ids,
  set,
  locked,
}: {
  members: Person[];
  ids: string[];
  set: (v: string[]) => void;
  locked?: string;
}) {
  return (
    <div>
      <div className="label">Team members</div>
      <div className="choices">
        {members.map((m) => (
          <button
            type="button"
            aria-pressed={ids.includes(m.id)}
            disabled={locked === m.id}
            key={m.id}
            onClick={() => set(toggle(ids, m.id))}
          >
            <Avatar person={m} size={21} />
            {m.name}
            {ids.includes(m.id) && <Check />}
          </button>
        ))}
      </div>
    </div>
  );
}
export const toggle = (ids: string[], id: string) =>
  ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id];
const rules = ["Unclear", "Allowed", "Banned"];
function CodeWarning({
  allow,
  set,
}: {
  allow: boolean;
  set: (v: boolean) => void;
}) {
  return (
    <div className="alert">
      This event bans prewritten code. Copy only designs, research and other
      non-code items for submission.
      <label className="row">
        <input
          type="checkbox"
          checked={allow}
          onChange={(e) => set(e.target.checked)}
        />
        Include code for reference only
      </label>
    </div>
  );
}
export function ProjectEditor() {
  const { modal, team, me, commit, close } = useApp(),
    p = modal?.editing;
  const [cover, setCover] = useState(p?.cover ?? team.projects.length % 3),
    [members, setMembers] = useState(p?.members || [me.id]),
    [rule, setRule] = useState(p?.rule || "Unclear"),
    [preset, setPreset] = useState(""),
    [allow, setAllow] = useState(false),
    [type, setType] = useState(p?.type || missions[0]);
  const items = team.entries.find((e) => e.id === preset)?.items || [],
    warn =
      rule === "Banned" &&
      team.entries.some((e) => items.includes(e.id) && e.code);
  function submit(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const data = new FormData(ev.currentTarget);
    const project: Project = {
      ...p,
      id: p?.id || uid(),
      name: String(data.get("name")).trim(),
      due: String(data.get("due")),
      type,
      description: String(data.get("description")),
      cover,
      members,
      rule,
      favorite: p?.favorite ?? true,
    };
    if (!project.name || !members.length) return;
    const copies = copyItems(team.entries, project, items, allow);
    if (
      commit(
        (t) => {
          if (p) {
            t.projects = t.projects.map((x) => (x.id === p.id ? project : x));
            t.entries.forEach((e) => {
              if (e.project === p.id && e.kind === "competition") {
                e.due = project.due;
                e.rule = rule;
              }
            });
          } else {
            t.projects.unshift(project);
            t.entries.unshift(...copies);
          }
        },
        p
          ? "Project updated"
          : "Project created" +
              (copies.length ? " · " + copies.length + " items copied" : ""),
        (p ? "edited " : "created ") + project.name,
        project.id,
      )
    ) {
      close();
      go(projectPath(project.id));
    }
  }
  return (
    <form onSubmit={submit} className="stack">
      <Field label="Project name">
        <input
          name="name"
          required
          pattern=".*\S.*"
          defaultValue={p?.name}
          placeholder="e.g. CityHack"
          maxLength={100}
        />
      </Field>
      <div className="pair">
        <Field label="Mission type">
          <select value={type} onChange={(e) => setType(e.target.value)}>
            <Options values={missions} />
          </select>
        </Field>
        <Field label="Deadline">
          <input
            type="date"
            name="due"
            required
            defaultValue={p?.due || date(7)}
          />
        </Field>
      </div>
      <Field label="Description">
        <textarea
          name="description"
          defaultValue={p?.description}
          rows={2}
          placeholder="What are you building?"
        />
      </Field>
      <div>
        <div className="label">Cover</div>
        <div className="covers">
          {[0, 1, 2].map((i) => (
            <button
              type="button"
              key={i}
              aria-label={"Cover " + (i + 1)}
              aria-pressed={i === cover}
              onClick={() => setCover(i)}
            >
              <img src={"/cover" + i + ".webp"} alt="" />
            </button>
          ))}
        </div>
      </div>
      <Members
        members={team.members}
        ids={members}
        set={setMembers}
        locked={me.id}
      />
      <Field label="Prewritten code">
        <select
          value={rule}
          onChange={(e) => {
            setRule(e.target.value);
            setAllow(false);
          }}
        >
          <Options values={rules} />
        </select>
      </Field>
      {!p && (
        <Field label="Start from a preset">
          <select
            value={preset}
            onChange={(e) => {
              setPreset(e.target.value);
              setAllow(false);
              setType(
                team.entries.find((x) => x.id === e.target.value)?.type || type,
              );
            }}
          >
            <option value="">Blank project</option>
            {team.entries
              .filter((e) => e.kind === "preset")
              .map((e) => (
                <option key={e.id} value={e.id}>
                  {e.title} ({e.items?.length} items)
                </option>
              ))}
          </select>
        </Field>
      )}
      {warn && <CodeWarning allow={allow} set={setAllow} />}
      <button disabled={!members.length} className="primary">
        {p ? "Save changes" : "Create project"}
      </button>
    </form>
  );
}
export function CopyForm({ item }: { item: Entry }) {
  const { team, commit, close } = useApp(),
    [id, set] = useState(
      team.projects.find((p) => p.id !== item.project)?.id || "",
    ),
    [allow, setAllow] = useState(false);
  const p = team.projects.find((p) => p.id === id);
  return (
    <div className="stack">
      <Field label="Destination">
        <select
          value={id}
          onChange={(e) => {
            set(e.target.value);
            setAllow(false);
          }}
        >
          {team.projects
            .filter((p) => p.id !== item.project)
            .map((x) => (
              <option key={x.id} value={x.id}>
                {x.name}
              </option>
            ))}
        </select>
      </Field>
      {p?.rule === "Banned" && item.code && (
        <CodeWarning allow={allow} set={setAllow} />
      )}
      <button
        className="primary"
        disabled={!p || (p.rule === "Banned" && item.code && !allow)}
        onClick={() => {
          if (
            p &&
            commit(
              (t) =>
                t.entries.unshift(
                  ...copyItems(team.entries, p, [item.id], allow),
                ),
              "Copied to " + p.name,
            )
          )
            close();
        }}
      >
        Copy {item.kind}
      </button>
    </div>
  );
}
export const labels: Record<Kind, string> = {
  task: "task",
  meeting: "meeting",
  competition: "competition",
  idea: "idea",
  winner: "past winner",
  asset: "asset",
  note: "note",
  decision: "decision",
  message: "message",
  preset: "preset",
  expense: "expense",
  funding: "funding source",
  itinerary: "itinerary stop",
  skill: "skill",
  lesson: "lesson",
  retro: "retrospective",
  talk: "talk",
  contact: "contact",
};
export function Editor({ kind: k }: { kind: Kind }) {
  const { modal, me, team, project, save, close, access, remove, find } =
      useApp(),
    old = modal?.item;
  const [e, set] = useState<Entry>(
    () =>
      old ||
      makeEntry(k, "", modal?.project ?? project?.id ?? "", {
        owner: me.id,
        people: [me.id],
        items: [],
        ...modal?.defaults,
      }),
  );
  const [error, fail] = useState(""),
    [loading, busy] = useState(false);
  const patch = (v: Partial<Entry>) => set((prev) => ({ ...prev, ...v }));
  const is = (...keys: Kind[]) => keys.includes(k),
    members = team.members.filter(
      (m) => !e.project || find(e.project)?.members.includes(m.id),
    );
  const input = (
    field: keyof Entry,
    label: string,
    type = "text",
    required = false,
    placeholder = "",
  ) => (
    <Field label={label}>
      <input
        name={field}
        type={type}
        value={String(e[field] ?? "")}
        required={required}
        placeholder={placeholder}
        min={type === "number" ? 0 : undefined}
        step={type === "number" ? 0.01 : undefined}
        onChange={(ev) => patch({ [field]: ev.target.value })}
      />
    </Field>
  );
  const sel = (field: keyof Entry, label: string, values: string[]) => (
    <Field label={label}>
      <select
        value={String(e[field] ?? values[0])}
        onChange={(ev) => patch({ [field]: ev.target.value })}
      >
        <Options values={values} />
      </select>
    </Field>
  );
  const area = (
    field: keyof Entry,
    label: string,
    rows = 4,
    placeholder = "",
  ) => (
    <Field label={label}>
      <textarea
        rows={rows}
        value={String(e[field] || "")}
        onChange={(ev) => patch({ [field]: ev.target.value })}
        placeholder={placeholder}
      />
    </Field>
  );
  function attach(file?: File) {
    if (!file) return;
    if (file.size > 2200000) {
      fail("Choose a file smaller than 2.2 MB for local storage.");
      return;
    }
    const reader = new FileReader();
    busy(true);
    fail("");
    reader.onload = () => {
      patch({ file: String(reader.result), filename: file.name });
      busy(false);
    };
    reader.onerror = () => {
      fail("File could not be read. Choose another file.");
      busy(false);
    };
    reader.readAsDataURL(file);
  }
  function submit(ev: FormEvent) {
    ev.preventDefault();
    const result = {
      ...e,
      title: e.title.trim(),
      author: old?.author || me.id,
    };
    if (!result.title) return fail("Enter a title to continue.");
    if (
      is("competition") &&
      (!Number.isInteger(Number(e.size)) || Number(e.size) < 1)
    )
      return fail("Enter a positive whole number for team size.");
    if (is("asset")) result.type = e.type || types[0];
    if (is("preset")) {
      result.type = e.type || missions[0];
      if (!e.items?.length) return fail("Select at least one note or asset.");
    }
    if (is("meeting", "lesson") && !e.people?.length)
      return fail("Select at least one team member.");
    if (is("meeting")) {
      result.timezone = e.timezone || zone();
      result.duration = e.duration || "30";
      if (+result.duration <= 0)
        return fail("Enter a duration greater than zero.");
    }
    if (is("idea")) result.scores = e.scores || metrics.map(() => 3);
    if (is("competition")) {
      result.rule = e.rule || find(e.project)?.rule || "Unclear";
      if (e.start! > e.due!)
        return fail("End date must be on or after the start date.");
      if (e.criteria) {
        const parts = e.criteria.trim().split("\n");
        if (
          parts.some((s) => !/^.+:\s*\d+%?\s*$/.test(s)) ||
          parts.reduce((a, b) => a + parseInt(b.split(":").pop()!), 0) !== 100
        )
          return fail(
            "Use one criterion per line such as Impact: 50. Weights must total 100.",
          );
      }
    }
    if (save(result)) close();
  }
  const requiredProject = is("idea", "competition", "winner", "retro");
  return (
    <form className="stack" onSubmit={submit}>
      {input(
        "title",
        is("winner")
          ? "Winning project"
          : is("decision")
            ? "Decision"
            : is("asset", "preset", "competition", "contact")
              ? "Name"
              : "Title",
        "text",
        !is("winner"),
      )}
      {!is("preset", "skill", "message") && !old && !e.meeting && (
        <Field label="Project">
          <select
            required={requiredProject}
            value={e.project}
            onChange={(a) => {
              const p = find(a.target.value);
              patch({
                project: a.target.value,
                owner: p?.members[0] || me.id,
                people: [p?.members[0] || me.id],
                rule: p?.rule,
              });
            }}
          >
            <option value="">
              {requiredProject ? "Choose project" : "Team-wide"}
            </option>
            {team.projects
              .filter(
                (p) =>
                  !p.archived &&
                  (!is("competition") ||
                    !team.entries.some(
                      (x) => x.kind === "competition" && x.project === p.id,
                    )),
              )
              .map((p) => (
                <option value={p.id} key={p.id}>
                  {p.name}
                </option>
              ))}
          </select>
        </Field>
      )}
      {is("task", "decision") && (
        <Field label={is("task") ? "Owner" : "Decided by"}>
          <select
            value={e.owner || e.author}
            onChange={(a) => patch({ owner: a.target.value })}
          >
            {members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </Field>
      )}
      {is("competition") && (
        <>
          {input("theme", "Theme")}
          {input("size", "Team size limit", "number", true)}
          {sel("rule", "Prewritten code", [
            ...new Set([
              e.rule || find(e.project)?.rule || "Unclear",
              ...rules,
            ]),
          ])}
          {input("start", "Start date", "date", true)}
        </>
      )}
      {is(
        "task",
        "meeting",
        "decision",
        "competition",
        "itinerary",
        "lesson",
        "talk",
        "expense",
      ) &&
        input(
          "due",
          is("task", "lesson")
            ? "Due date"
            : is("competition")
              ? "End date"
              : "Date",
          "date",
          true,
        )}
      {is("meeting", "talk", "itinerary") &&
        input("at", "Start time", "time", true)}
      {is("meeting") && (
        <div className="pair">
          {sel("timezone", "Time zone", [
            ...new Set([zone(), ...Intl.supportedValuesOf("timeZone")]),
          ])}
          {input("duration", "Minutes", "number", false, "30")}
        </div>
      )}
      {is("meeting", "lesson") && (
        <Members
          members={members}
          ids={e.people || []}
          set={(people) => patch({ people })}
        />
      )}
      {is("task") && (
        <div className="row wrap">
          <label>
            <input
              type="checkbox"
              checked={!!e.blocked}
              onChange={(a) => patch({ blocked: a.target.checked })}
            />{" "}
            Blocked
          </label>
          {e.project && (
            <label>
              <input
                type="checkbox"
                checked={!!e.checklist}
                onChange={(a) => patch({ checklist: a.target.checked })}
              />{" "}
              Submission checklist
            </label>
          )}
        </div>
      )}
      {is("asset") && (
        <>
          {sel("type", "Type", types)}
          <label>
            <input
              type="checkbox"
              checked={!!e.code}
              onChange={(a) => patch({ code: a.target.checked })}
            />{" "}
            Contains prewritten code
          </label>
          {e.code && find(e.project)?.rule === "Banned" && (
            <p className="alert">
              This project bans prewritten code. Keep this asset for reference
              only.
            </p>
          )}
        </>
      )}
      {is("preset") && (
        <>
          {sel("type", "Mission type", missions)}
          <div className="stack">
            <strong>Include in preset</strong>
            {team.entries
              .filter((x) => ["asset", "note"].includes(x.kind))
              .map((x) => (
                <label key={x.id}>
                  <input
                    type="checkbox"
                    checked={e.items?.includes(x.id)}
                    onChange={() =>
                      patch({ items: toggle(e.items || [], x.id) })
                    }
                  />{" "}
                  {x.title} · {x.kind}
                </label>
              ))}
          </div>
        </>
      )}
      {is("winner") && (
        <div className="pair">
          {input("year", "Year")}
          {input("prize", "Prize")}
        </div>
      )}
      {is("note", "asset", "winner", "skill", "retro") &&
        input(
          "tags",
          is("winner") ? "Tech stack" : "Tags",
          "text",
          false,
          "Separate with commas",
        )}
      {is("note") &&
        sel("visibility", "Visibility", [
          e.project ? "Project members" : "Team",
          ...(access.schedule ? ["Leads only"] : []),
        ])}
      {is(
        "asset",
        "note",
        "meeting",
        "competition",
        "winner",
        "lesson",
        "itinerary",
        "talk",
        "contact",
      ) && (
        <Field label={is("meeting") ? "Google Meet or Zoom link" : "Link"}>
          <input
            type="url"
            pattern="https?://.+"
            required={is("meeting")}
            placeholder="https://"
            value={e.url || ""}
            onChange={(a) => {
              const url = a.target.value;
              patch({ url });
            }}
            onBlur={() => {
              if (is("winner") && e.url && !e.title) {
                try {
                  const u = new URL(e.url);
                  patch({
                    title:
                      u.pathname.split("/").filter(Boolean).pop() || u.hostname,
                  });
                } catch {}
              }
            }}
          />
        </Field>
      )}
      {is("itinerary", "expense") &&
        sel("type", "Travel method or category", [
          "Other",
          "Flight",
          "Train",
          "Drive",
          "Rental car",
          "Meals",
          "Lodging",
        ])}
      {is("itinerary") && (
        <>
          {input("theme", "Location or rental office")}
          {input("duration", "Journey or rental duration (minutes)", "number")}
        </>
      )}
      {is("talk") && (
        <>
          {input("theme", "Conference track")}
          {input("tags", "Speaker or booth contact")}
        </>
      )}
      {is("expense", "funding") &&
        input("amount", "Amount (USD)", "number", true)}
      {area(
        "body",
        is("decision")
          ? "Why?"
          : is("meeting")
            ? "Agenda"
            : is("note")
              ? "Note · Markdown"
              : is("asset")
                ? "Code or content"
                : is("competition")
                  ? "Official rules"
                  : is("retro")
                    ? "Lessons and next steps"
                    : "Description",
        is("note", "asset") ? 7 : 3,
      )}
      {is("meeting") && area("notes", "Meeting notes", 3)}
      {is("competition") &&
        area(
          "criteria",
          "Judging criteria and weights (%)",
          4,
          "Impact: 60\nExecution: 40",
        )}
      {is("lesson") && (
        <>
          {input("quiz", "Check-in question (optional)")}
          {e.quiz && input("answer", "Expected answer", "text", true)}
        </>
      )}
      {is("idea") &&
        metrics.map((m, i) => (
          <div key={m} className="between">
            <span>{m}</span>
            <div className="choices">
              {[1, 2, 3, 4, 5].map((v) => (
                <button
                  type="button"
                  key={v}
                  aria-label={m + " " + v}
                  aria-pressed={v === (e.scores?.[i] ?? 3)}
                  onClick={() =>
                    patch({
                      scores: metrics.map((_, j) =>
                        j === i ? v : (e.scores?.[j] ?? 3),
                      ),
                    })
                  }
                >
                  {v}
                </button>
              ))}
            </div>
          </div>
        ))}
      {is("asset", "note", "expense") && (
        <Field label={e.filename || "Attach file · up to 2.2 MB"}>
          <input type="file" onChange={(a) => attach(a.target.files?.[0])} />
        </Field>
      )}
      {error && (
        <p role="alert" className="alert">
          {error}
        </p>
      )}
      <div className="between">
        {old && (
          <button
            className="link warn"
            type="button"
            onClick={() => remove(old)}
          >
            <Trash2 />
            Delete
          </button>
        )}
        <button className="primary grow" disabled={loading}>
          {loading
            ? "Reading file…"
            : old
              ? "Save changes"
              : is("meeting")
                ? "Schedule meeting"
                : "Save " + labels[k]}
        </button>
      </div>
    </form>
  );
}
