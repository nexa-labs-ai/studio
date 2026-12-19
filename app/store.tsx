"use client";
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  ReactNode,
} from "react";
import {
  Studio,
  Team,
  Person,
  Project,
  Entry,
  Kind,
  initial,
  visible,
  rights,
  days,
} from "./model";
type Overlay = {
  name:
    | Kind
    | "project"
    | "search"
    | "updates"
    | "team"
    | "invite"
    | "account"
    | "start"
    | "help"
    | "copy"
    | "detail"
    | "tools"
    | "confirm"
    | "access";
  item?: Entry;
  project?: string;
  editing?: Project;
  defaults?: Partial<Entry>;
  confirm?: () => void;
  title?: string;
};
// Keep existing workspaces in place, including ones close to the storage quota.
function workspaceKey() {
  const current = "nexa-labs-ai.studio.v1";
  const legacy = "kitbash.studio.v1";
  return localStorage.getItem(current) === null &&
    localStorage.getItem(legacy) !== null
    ? legacy
    : current;
}
export function go(route: string) {
  location.hash = route;
}
export function projectPath(id: string, tab = "Overview") {
  return "Projects/" + id + "/" + tab;
}
export function routeOf(e: Entry) {
  const page = (
    {
      message: "Chat",
      meeting: "Meetings",
      note: "Wiki",
      decision: "Wiki",
      asset: "Assets",
      competition: "Intel",
      idea: "Intel",
      winner: "Intel",
      retro: "Retro",
    } as Partial<Record<Kind, string>>
  )[e.kind];
  return e.project
    ? projectPath(e.project, page)
    : page === "Wiki"
      ? "Team wiki"
      : page === "Assets"
        ? "Asset library"
        : page || "Home";
}
function useWorkspace() {
  const [db, setDb] = useState<Studio>(),
    [failed, fail] = useState(""),
    [route, setRoute] = useState("Home"),
    [modal, show] = useState<Overlay>(),
    [toast, setToast] = useState(""),
    [mobile, setMobile] = useState(false),
    [collapsed, collapse] = useState(false),
    [preview, as] = useState("me");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  function notify(s: string) {
    setToast(s);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(""), 3100);
  }
  function open(name: Overlay["name"], options: Omit<Overlay, "name"> = {}) {
    setMobile(false);
    show({ name, ...options });
  }
  function close() {
    if (/^#(Join\/|Onboarding)/.test(location.hash))
      history.replaceState(null, "", "#Home");
    show(undefined);
  }
  useEffect(() => {
    function read() {
      try {
        const key = workspaceKey();
        const stored = localStorage.getItem(key);
        const data: Studio = stored ? JSON.parse(stored) : initial();
        if (!data.teams?.some((t) => t.id === data.active)) throw new Error();
        if (!stored) localStorage.setItem(key, JSON.stringify(data));
        setDb(data);
      } catch {
        fail(
          "Cannot open this workspace. Check that this browser allows local storage.",
        );
      }
    }
    function change() {
      let path = "Home";
      try {
        path = decodeURIComponent(location.hash.slice(1)) || "Home";
      } catch {}
      const setup = path.startsWith("Join/") || path === "Onboarding";
      setRoute(setup ? "Home" : path);
      if (setup) open("start");
      else close();
      setMobile(false);
      window.scrollTo(0, 0);
    }
    function shortcuts(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        open("search");
      }
      if (e.key === "Escape") setMobile(false);
    }
    function sync(event: StorageEvent) {
      if (event.key === workspaceKey()) read();
    }
    read();
    change();
    window.addEventListener("hashchange", change);
    window.addEventListener("keydown", shortcuts);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("hashchange", change);
      window.removeEventListener("keydown", shortcuts);
      window.removeEventListener("storage", sync);
    };
  }, []);
  const original = db?.teams.find((t) => t.id === db.active);
  const me = (original?.members.find((m) => m.id === preview) ||
    original?.members[0]) as Person;
  const team = (original && visible(original, me)) as Team;
  const access = rights(me?.role);
  const [page, id, tab] = route.split("/");
  const project = team?.projects.find((p) => p.id === id);
  function person(id?: string) {
    return team.members.find((p) => p.id === id) ?? me;
  }
  function find(id: string) {
    return team.projects.find((p) => p.id === id);
  }
  function commit(
    fn: (t: Team, d: Studio) => void,
    msg = "",
    activity = "",
    project = "",
  ) {
    const draft = structuredClone(db!);
    const team = draft.teams.find((t) => t.id === draft.active)!;
    fn(team, draft);
    if (activity)
      team.activity.unshift({
        title: activity,
        person: me.id,
        project,
        created: Date.now(),
      });
    try {
      localStorage.setItem(workspaceKey(), JSON.stringify(draft));
    } catch {
      notify("Storage full. Remove a large attachment and retry.");
      return false;
    }
    setDb(draft);
    if (msg) notify(msg);
    return true;
  }
  function save(entry: Entry, msg = "Saved") {
    const exists = team.entries.some((e) => e.id === entry.id);
    return commit(
      (t) => {
        if (exists)
          t.entries = t.entries.map((e) => (e.id === entry.id ? entry : e));
        else t.entries.unshift({ ...entry, author: me.id });
        if (entry.kind === "competition") {
          const p = t.projects.find((p) => p.id === entry.project);
          if (p) {
            p.rule = entry.rule!;
            p.due = entry.due!;
          }
        }
      },
      msg,
      entry.kind === "message" || entry.visibility === "Leads only"
        ? ""
        : (exists ? "updated " : "added ") + entry.title,
      entry.project,
    );
  }
  function remove(item: Entry) {
    open("confirm", {
      title: "Delete “" + item.title + "”?",
      confirm: () => {
        commit((t) => {
          t.entries = t.entries.filter((e) => e.id !== item.id);
          t.entries.forEach((e) => {
            if (e.meeting === item.id) e.meeting = undefined;
            if (e.items) e.items = e.items.filter((i) => i !== item.id);
          });
        }, "Deleted");
        close();
      },
    });
  }
  function view(item: Entry) {
    open("detail", { item });
  }
  function switchTo(id: string) {
    commit((_, d) => {
      d.active = id;
    });
    as("me");
    close();
    go("Home");
  }
  const tasks =
    team?.entries
      .filter(
        (e) =>
          e.kind === "task" && e.owner === me.id && !find(e.project)?.archived,
      )
      .sort((a, b) => (a.due || "z").localeCompare(b.due || "z")) || [];
  const events = team
    ? [
        ...team.entries.filter(
          (e) => e.kind === "meeting" && !find(e.project)?.archived,
        ),
        ...team.projects
          .filter((p) => !p.archived)
          .map((p) => ({
            title: p.name + " deadline",
            project: p.id,
            id: p.id,
            due: p.due,
            kind: "deadline" as const,
            at: "23:59",
          })),
      ].sort((a, b) => (a.due + a.at!).localeCompare(b.due + b.at!))
    : [];
  const upcoming = events.filter((e) => days(e.due!) >= 0);
  return {
    db: db!,
    failed,
    route,
    page,
    id,
    tab,
    team,
    project,
    me,
    access,
    person,
    find,
    modal,
    open,
    close,
    notify,
    toast,
    mobile,
    setMobile,
    collapsed,
    collapse,
    commit,
    save,
    remove,
    view,
    switchTo,
    as,
    tasks,
    events,
    upcoming,
  };
}
const Context = createContext<ReturnType<typeof useWorkspace> | null>(null);
export function useApp() {
  return useContext(Context)!;
}
export function Provider({ children }: { children: ReactNode }) {
  const state = useWorkspace();
  if (state.failed)
    return (
      <main className="centered">
        <h2>Workspace unavailable</h2>
        <p>{state.failed}</p>
        <button className="primary" onClick={() => location.reload()}>
          Try again
        </button>
      </main>
    );
  if (!state.db)
    return (
      <div className="skeleton" aria-label="Loading workspace" role="status">
        <i />
        <i />
        <i />
        <i />
        <i />
      </div>
    );
  return <Context.Provider value={state}>{children}</Context.Provider>;
}
