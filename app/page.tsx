"use client";
import { useState } from "react";
import {
  House,
  CircleCheckBig,
  CalendarDays,
  FolderKanban,
  FlaskConical,
  BookOpen,
  Layers3,
  ChevronsUpDown,
  PanelLeft,
  Search,
  Bell,
  Plus,
  Menu,
  ArrowRight,
  Ellipsis,
  Settings,
  ChevronRight,
  Command,
  Blocks,
  MessageSquare,
  LifeBuoy,
} from "lucide-react";
import { date, days, format, tools, colors, projectTabs } from "./model";
import {
  Activity,
  Avatar,
  Heading,
  Section,
  Card,
  TaskRow,
  EventRow,
  People,
  IconButton,
  PlusButton,
  Tabs,
  Empty,
} from "./ui";
import { Provider, useApp, go, projectPath } from "./store";
import { Dialogs } from "./dialogs";
import {
  Library,
  Intel,
  SettingsPage,
  Chat,
  Meetings,
  Overview,
} from "./workspace";
import { MoreTools } from "./tools";
const nav = [
  [
    ["Home", House],
    ["My tasks", CircleCheckBig],
    ["Meetings", CalendarDays],
    ["Chat", MessageSquare],
  ],
  [
    ["Projects", FolderKanban],
    ["Intel Lab", FlaskConical],
    ["Team wiki", BookOpen],
    ["Asset library", Layers3],
    ["More tools", Blocks],
  ],
] as const;
function Sidebar() {
  const { team, page, project, tasks, open, me, mobile, setMobile } = useApp();
  const unread = team.entries.filter(
    (e) => e.kind === "message" && e.author !== me.id && e.created > team.seen,
  ).length;
  const fav = team.projects.filter((p) => p.favorite && !p.archived);
  return (
    <>
      {mobile && (
        <button
          className="shade"
          aria-label="Close navigation"
          onClick={() => setMobile(false)}
        />
      )}
      <aside className={mobile ? "visible" : ""}>
        <a href="#Home" className="brand" onClick={() => setMobile(false)}>
          <img src="/icon.svg" alt="" />
          Nexa Labs.ai
        </a>
        <button className="teamBtn" onClick={() => open("team")}>
          <span className="teamMark">
            <span />
          </span>
          <span className="grow crop">{team.name}</span>
          <ChevronsUpDown />
        </button>
        <nav>
          {nav.map((group, i) => (
            <div className="navGroup" key={i}>
              {i === 1 && <div className="caption">Workspace</div>}
              {group.map(([title, Icon]) => (
                <button
                  key={title}
                  className={
                    page === title ||
                    (title === "More tools" && tools.includes(page))
                      ? "active"
                      : ""
                  }
                  onClick={() =>
                    title === "More tools"
                      ? open("tools")
                      : (go(title), setMobile(false))
                  }
                >
                  <Icon />
                  {title}
                  {title === "My tasks" && tasks.some((t) => !t.done) && (
                    <small>{tasks.filter((t) => !t.done).length}</small>
                  )}
                  {title === "Chat" && unread > 0 && (
                    <small className="unread">{unread}</small>
                  )}
                  {title === "More tools" && (
                    <ChevronRight className="ml-auto" />
                  )}
                </button>
              ))}
            </div>
          ))}
          {!!fav.length && (
            <div className="navGroup">
              <div className="caption">Favorites</div>
              {fav.map((p) => (
                <button
                  key={p.id}
                  className={project?.id === p.id ? "current" : ""}
                  onClick={() => {
                    go(projectPath(p.id));
                    setMobile(false);
                  }}
                >
                  <i
                    className="swatch"
                    style={{ background: colors[p.cover] }}
                  />
                  <span className="crop">{p.name}</span>
                </button>
              ))}
            </div>
          )}
        </nav>
        <div className="navGroup lower">
          <button
            onClick={() => {
              setMobile(false);
              go("Settings");
            }}
          >
            <Settings />
            Settings
          </button>
          <button onClick={() => open("help")}>
            <LifeBuoy />
            Help & shortcuts
          </button>
        </div>
        <button className="account" onClick={() => open("account")}>
          <Avatar person={me} size={33} />
          <span className="grow crop">
            {me.name}
            <small>{me.role}</small>
          </span>
          <ChevronsUpDown />
        </button>
      </aside>
    </>
  );
}
function Topbar() {
  const { page, team, open, project, access, collapse, collapsed, setMobile } =
    useApp();
  return (
    <header>
      <div className="row">
        <IconButton
          className="desktop"
          label="Toggle sidebar"
          onClick={() => collapse(!collapsed)}
        >
          <PanelLeft />
        </IconButton>
        <IconButton
          className="mobile"
          label="Menu"
          onClick={() => setMobile(true)}
        >
          <Menu />
        </IconButton>
        <span className="divider" />
        <button className="crumb" onClick={() => go(page)}>
          {page}
        </button>
        {project && (
          <>
            <ChevronRight />
            <span className="crop">{project.name}</span>
          </>
        )}
      </div>
      <div className="row topActions">
        <button
          className="search"
          aria-label="Search"
          onClick={() => open("search")}
        >
          <Search />
          <span>Search</span>
          <kbd>
            <Command /> K
          </kbd>
        </button>
        <IconButton label="Notifications" onClick={() => open("updates")}>
          <Bell />
          {team.activity.some((e) => e.created > team.seen) && <i />}
        </IconButton>
        <span className="divider" />
        <button aria-label="Team members" onClick={() => go("Settings")}>
          <People ids={team.members.map((m) => m.id)} size={31} />
        </button>
        {access.manage && (
          <IconButton
            label="Invite teammates"
            className="invite"
            onClick={() => open("invite")}
          >
            <Plus />
          </IconButton>
        )}
      </div>
    </header>
  );
}
function Home() {
  const { me, team, access, tasks, upcoming, open } = useApp(),
    h = new Date().getHours(),
    active = team.projects.filter((p) => !p.archived);
  const todo = tasks.filter((t) => !t.done);
  return (
    <>
      <div className="heading welcome">
        <div>
          <h1>
            Good {h < 12 ? "morning" : h < 18 ? "afternoon" : "evening"},{" "}
            {me.name.split(" ")[0]}
            <svg viewBox="0 0 34 34" className="rays" aria-hidden>
              <path d="M5 16L9 3 M13 21L26 10 M17 29L30 27" />
            </svg>
          </h1>
          <p>
            {format(date(), {
              weekday: "long",
              month: "long",
              day: "numeric",
              year: "numeric",
            })}
          </p>
        </div>
        {access.lead && (
          <PlusButton onClick={() => open("project")}>New project</PlusButton>
        )}
      </div>
      <Section title="Active projects" more="Projects" />
      {active.length ? (
        <div className="grid3">
          {active.slice(0, 3).map((p) => (
            <Card key={p.id} p={p} />
          ))}
        </div>
      ) : (
        <Empty title="Create your first project">
          <p>Bring in saved notes and assets with a preset.</p>
        </Empty>
      )}
      <div className="split dashboard">
        <section className="panel">
          <div className="panelHead">
            <h2>
              My tasks <span className="count">{todo.length}</span>
            </h2>
            <div className="row">
              {access.write && (
                <IconButton label="Add task" onClick={() => open("task")}>
                  <Plus />
                </IconButton>
              )}
              <IconButton label="View all tasks" onClick={() => go("My tasks")}>
                <ArrowRight />
              </IconButton>
            </div>
          </div>
          {todo.slice(0, 5).map((e) => (
            <TaskRow key={e.id} e={e} />
          ))}
          {!todo.length && (
            <Empty title="You're all caught up">
              <p>Tasks assigned to you will appear here.</p>
            </Empty>
          )}
        </section>
        <section className="panel">
          <div className="panelHead">
            <h2>Upcoming</h2>
            <IconButton label="View schedule" onClick={() => go("Meetings")}>
              <ArrowRight />
            </IconButton>
          </div>
          {upcoming.slice(0, 4).map((e) => (
            <EventRow e={e} key={e.id} />
          ))}
          {!upcoming.length && <Empty title="No upcoming events" />}
        </section>
      </div>
      <section className="panel">
        <div className="panelHead">
          <h2>Recent activity</h2>
        </div>
        <Activity />
      </section>
    </>
  );
}
function Projects() {
  const { team, access, open } = useApp(),
    [filter, set] = useState("Active");
  const projects = team.projects.filter((p) =>
    filter === "Archived"
      ? p.archived
      : !p.archived && (filter === "Active" || p.favorite),
  );
  return (
    <>
      <Heading title="Projects" sub="Your team’s missions and deadlines.">
        {access.lead && (
          <PlusButton onClick={() => open("project")}>New project</PlusButton>
        )}
      </Heading>
      <Tabs
        tabs={["Active", "Favorites", "Archived"]}
        active={filter}
        set={set}
      />
      {projects.length ? (
        <div className="grid3">
          {projects.map((p) => (
            <Card p={p} key={p.id} />
          ))}
        </div>
      ) : (
        <Empty title={"No " + filter.toLowerCase() + " projects"} />
      )}
    </>
  );
}
function Tasks() {
  const { team, access, open, tasks } = useApp(),
    [filter, set] = useState("Open");
  const items =
    filter === "Team"
      ? team.entries.filter((e) => e.kind === "task")
      : tasks.filter((e) =>
          filter === "Completed"
            ? e.done
            : !e.done && (filter === "Open" || (e.due && days(e.due) === 0)),
        );
  return (
    <>
      <Heading
        title="My tasks"
        sub="Track assignments and meeting action items."
      >
        {access.write && (
          <PlusButton onClick={() => open("task")}>Add task</PlusButton>
        )}
      </Heading>
      <Tabs
        tabs={["Open", "Due today", "Completed", "Team"]}
        active={filter}
        set={set}
      />
      <section className="panel">
        {items.map((e) => (
          <TaskRow e={e} key={e.id} showOwner={filter === "Team"} />
        ))}
        {!items.length && <Empty title="No tasks in this view" />}
      </section>
    </>
  );
}
function ProjectPage() {
  const { project: p, tab, open } = useApp();
  if (!p)
    return (
      <Empty title="Project unavailable">
        <button className="secondary" onClick={() => go("Projects")}>
          Back to projects
        </button>
      </Empty>
    );
  return (
    <>
      <div className="banner">
        <img alt="" src={"/cover" + p.cover + ".webp"} />
      </div>
      <Heading title={p.name} sub={p.type + (p.archived ? " · Archived" : "")}>
        <People ids={p.members} />
        <IconButton
          label="Project options"
          onClick={() => open("access", { editing: p })}
        >
          <Ellipsis />
        </IconButton>
      </Heading>
      <Tabs
        tabs={projectTabs}
        active={tab || "Overview"}
        set={(s) => go(projectPath(p.id, s))}
      />
      {tab === "Wiki" ? (
        <Library />
      ) : tab === "Assets" ? (
        <Library assets />
      ) : tab === "Intel" ? (
        <Intel />
      ) : tab === "Chat" ? (
        <Chat />
      ) : tab === "Meetings" ? (
        <Meetings />
      ) : tab === "Retro" ? (
        <Library retro />
      ) : (
        <Overview />
      )}
    </>
  );
}
function Content() {
  const { page, id } = useApp();
  switch (page) {
    case "Home":
      return <Home />;
    case "My tasks":
      return <Tasks />;
    case "Projects":
      return id ? <ProjectPage /> : <Projects />;
    case "Meetings":
      return <Meetings />;
    case "Chat":
      return <Chat />;
    case "Team wiki":
      return <Library />;
    case "Asset library":
      return <Library assets />;
    case "Intel Lab":
      return <Intel />;
    case "Settings":
      return <SettingsPage />;
    default:
      return tools.includes(page) ? (
        <MoreTools />
      ) : (
        <Empty title="Page unavailable">
          <a href="#Home">Go home</a>
        </Empty>
      );
  }
}
function Shell() {
  const { route, collapsed, me, as, modal } = useApp();
  return (
    <div className={collapsed ? "app collapsed" : "app"}>
      <Sidebar />
      <div className="body">
        <Topbar />
        {me.id !== "me" && (
          <div className="notice">
            Previewing {me.name} · {me.role}
            <button
              onClick={() => {
                as("me");
                go("Settings");
              }}
            >
              Exit preview
            </button>
          </div>
        )}
        <main key={route}>
          <Content />
        </main>
      </div>
      {modal && <Dialogs key={modal.name + (modal.item?.id || "")} />}
      <Feedback />
    </div>
  );
}
function Feedback() {
  const { toast } = useApp();
  return toast ? (
    <div className="toast" role="status">
      {toast}
    </div>
  ) : null;
}
export default function Page() {
  return (
    <Provider>
      <Shell />
    </Provider>
  );
}
