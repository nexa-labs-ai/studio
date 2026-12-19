import { ReactNode, ButtonHTMLAttributes } from "react";
import {
  ArrowRight,
  Check,
  Inbox,
  Plus,
  Clock3,
  CalendarDays,
  Ellipsis,
  Video,
  Flag,
} from "lucide-react";
import {
  Person,
  Project,
  Entry,
  colors,
  days,
  format,
  time,
  when,
} from "./model";
import { go, projectPath, useApp } from "./store";
export function IconButton({
  label,
  children,
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button
      type="button"
      className={"icon " + className}
      aria-label={label}
      title={label}
      {...props}
    >
      {children}
    </button>
  );
}
export function PlusButton({
  children,
  onClick,
}: {
  children: ReactNode;
  onClick: () => void;
}) {
  return (
    <button className="primary" onClick={onClick}>
      <Plus />
      {children}
    </button>
  );
}
export function Avatar({
  person: p,
  size = 28,
}: {
  person: Person;
  size?: number;
}) {
  return (
    <span
      className="avatar"
      title={p.name}
      style={{ height: size, width: size }}
    >
      {p.photo != null ? (
        <img alt={p.name} src={"/avatar" + p.photo + ".jpg"} />
      ) : (
        p.name[0]?.toUpperCase()
      )}
    </span>
  );
}
export function People({
  ids,
  limit = 3,
  size = 27,
}: {
  ids: string[];
  limit?: number;
  size?: number;
}) {
  const { person } = useApp();
  return (
    <span className="people">
      {ids.slice(0, limit).map((id) => (
        <Avatar key={id} person={person(id)} size={size} />
      ))}
      {ids.length > limit && (
        <span className="avatar" style={{ width: size, height: size }}>
          +{ids.length - limit}
        </span>
      )}
    </span>
  );
}
export function ProjectName({ id }: { id: string }) {
  const p = useApp().find(id);
  return (
    <span className="pname">
      <i style={{ background: p ? colors[p.cover] : "#8392a9" }} />
      {p?.name || "Team"}
    </span>
  );
}
export function Heading({
  title,
  sub,
  children,
}: {
  title: string;
  sub?: string;
  children?: ReactNode;
}) {
  return (
    <div className="heading">
      <div>
        <h1>{title}</h1>
        {sub && <p>{sub}</p>}
      </div>
      <div className="row actions">{children}</div>
    </div>
  );
}
export function Section({
  title,
  more,
  children,
}: {
  title: string;
  more?: string;
  children?: ReactNode;
}) {
  return (
    <div className="between section">
      <h2>{title}</h2>
      {more ? (
        <button className="link" onClick={() => go(more)}>
          View all
          <ArrowRight />
        </button>
      ) : (
        children
      )}
    </div>
  );
}
export function Empty({
  title,
  children,
}: {
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="empty">
      <Inbox />
      <strong>{title}</strong>
      {children}
    </div>
  );
}
export function Tabs({
  tabs,
  active,
  set,
}: {
  tabs: string[];
  active: string;
  set: (s: string) => void;
}) {
  return (
    <div className="tabs">
      {tabs.map((s) => (
        <button
          key={s}
          aria-pressed={active === s}
          className={s === active ? "selected" : ""}
          onClick={() => set(s)}
        >
          {s}
        </button>
      ))}
    </div>
  );
}
export function Card({ p }: { p: Project }) {
  const { open, team } = useApp(),
    tasks = team.entries.filter((e) => e.kind === "task" && e.project === p.id),
    done = tasks.filter((t) => t.done).length;
  return (
    <article className="projectCard">
      <button
        className="whole"
        aria-label={"Open " + p.name}
        onClick={() => go(projectPath(p.id))}
      />
      <div className="cover">
        <img alt="" src={"/cover" + p.cover + ".webp"} />
      </div>
      <div className="projectBody">
        <div className="between">
          <h3>{p.name}</h3>
          <IconButton
            label={"Options for " + p.name}
            onClick={() => open("access", { editing: p })}
          >
            <Ellipsis />
          </IconButton>
        </div>
        <div className="meta">
          <span>{p.type}</span>
          <b>·</b>
          <Clock3 />
          {days(p.due) < 0
            ? "Past due"
            : days(p.due) === 0
              ? "Due today"
              : days(p.due) === 1
                ? "1 day left"
                : days(p.due) + " days left"}
        </div>
        <div className="between projectFoot">
          <People ids={p.members} />
          <span className="progress">
            <span>
              <i
                style={{
                  background: colors[p.cover],
                  width: (done / (tasks.length || 1)) * 100 + "%",
                }}
              />
            </span>
            {done}/{tasks.length}
          </span>
        </div>
      </div>
    </article>
  );
}
export function TaskRow({
  e,
  showOwner = false,
}: {
  e: Entry;
  showOwner?: boolean;
}) {
  const { view, save, access, person } = useApp();
  return (
    <div className={"taskRow " + (e.done ? "done" : "")}>
      <button
        disabled={!access.write}
        className="check"
        aria-label={(e.done ? "Reopen " : "Complete ") + e.title}
        onClick={() =>
          save(
            { ...e, done: !e.done },
            e.done ? "Task reopened" : "Task completed",
          )
        }
      >
        {e.done && <Check />}
      </button>
      <button onClick={() => view(e)} className="taskMain">
        <span className="taskTitle">
          {e.title}
          {e.blocked && !e.done && <Flag className="warn" />}
        </span>
        {showOwner ? (
          <Avatar person={person(e.owner)} size={25} />
        ) : (
          <ProjectName id={e.project} />
        )}
        <span
          className={
            "due " + (e.due && days(e.due) <= 0 && !e.done ? "warn" : "")
          }
        >
          <CalendarDays />
          {e.due ? when(e.due) : "No date"}
        </span>
      </button>
    </div>
  );
}
export function EventRow({
  e,
}: {
  e: ReturnType<typeof useApp>["events"][number];
}) {
  const { view } = useApp();
  return (
    <button
      className="eventRow"
      onClick={() => (e.kind === "deadline" ? go(projectPath(e.id)) : view(e))}
    >
      <span className="dateBox">
        {format(e.due!, { month: "short" })}
        <strong>{e.due!.slice(-2)}</strong>
      </span>
      <span className="grow">
        <strong>{e.title}</strong>
        <span className="meta">
          {e.kind === "meeting"
            ? time(e.at!) + " · " + e.duration + " min"
            : "Submission due"}
        </span>
      </span>
      {e.kind === "meeting" ? <Video /> : <Flag />}
    </button>
  );
}
export function Activity({ project }: { project?: string }) {
  const { team, person } = useApp();
  const items = team.activity
    .filter((e) => !project || project === e.project)
    .slice(0, 8);
  return (
    <div>
      {items.map((e, i) => {
        const min = Math.round((Date.now() - e.created) / 60000);
        return (
          <div className="listRow" key={i}>
            <Avatar person={person(e.person)} size={31} />
            <span className="grow">
              <strong>{person(e.person).name}</strong> {e.title}
            </span>
            <small>
              {min < 1
                ? "Just now"
                : min < 60
                  ? min + "m ago"
                  : min < 1440
                    ? Math.floor(min / 60) + "h ago"
                    : Math.floor(min / 1440) + "d ago"}
            </small>
          </div>
        );
      })}
      {!items.length && <Empty title="No activity yet" />}
    </div>
  );
}
