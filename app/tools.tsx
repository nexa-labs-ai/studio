import { useState } from "react";
import { useApp } from "./store";
import { tools, Kind, makeEntry } from "./model";
import { Heading, PlusButton, Tabs, Empty, Section } from "./ui";
import { Field, Options, labels } from "./forms";
import { Tile } from "./workspace";
const trip = {
  Expenses: "expense",
  Funding: "funding",
  Itinerary: "itinerary",
  Talks: "talk",
  Contacts: "contact",
} as const;
export function MoreTools() {
  const { team, page, open, access } = useApp(),
    [id, set] = useState(team.projects[0]?.id || ""),
    [tab, select] = useState<keyof typeof trip>("Expenses");
  const planner = page === tools[0],
    k: Kind = planner ? trip[tab] : page === tools[3] ? "skill" : "lesson";
  const items = team.entries.filter((e) => !planner || e.project === id),
    entries = items.filter((e) => e.kind === k);
  const total = (kind: Kind) =>
    items
      .filter((e) => e.kind === kind)
      .reduce((s, x) => s + Number(x.amount), 0);
  return (
    <>
      <Heading
        title={page}
        sub={
          planner
            ? "Organize travel, funding and conference plans."
            : k === "skill"
              ? "Reusable instructions for your team."
              : page === tools[4]
                ? "Materials and check-ins for the team."
                : "Local studio preview"
        }
      >
        {(planner || tools.slice(1, 3).includes(page)) && (
          <select
            aria-label="Project"
            value={id}
            onChange={(e) => set(e.target.value)}
          >
            <option value="">Team-wide</option>
            {team.projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        )}
      </Heading>
      {planner && (
        <>
          <section className="panel pad mb-6">
            <h3>Travel budget</h3>
            <div className="between wrap">
              <span>Funding ${total("funding").toFixed(2)}</span>
              <span>Expenses ${total("expense").toFixed(2)}</span>
              <strong>
                Balance ${(total("funding") - total("expense")).toFixed(2)}
              </strong>
            </div>
          </section>
          <Tabs
            tabs={Object.keys(trip)}
            active={tab}
            set={(s) => select(s as keyof typeof trip)}
          />
        </>
      )}
      {page === tools[1] ? (
        <Build key={id} id={id} />
      ) : page === tools[2] ? (
        <Creative key={id} id={id} />
      ) : (
        <>
          <Section
            title={
              planner
                ? tab
                : k === "skill"
                  ? "Team instructions"
                  : "Assignments"
            }
          >
            {access.write && (
              <PlusButton
                onClick={() => open(k, { project: planner ? id : "" })}
              >
                Add {labels[k]}
              </PlusButton>
            )}
          </Section>
          {entries.length ? (
            <div className="grid3">
              {entries.map((e) => (
                <Tile key={e.id} e={e} />
              ))}
            </div>
          ) : (
            <Empty title={"No " + labels[k] + " entries yet"} />
          )}
        </>
      )}
    </>
  );
}
function Creative({ id }: { id: string }) {
  const { team, commit, access } = useApp(),
    [color, set] = useState("#e54c24"),
    [mark, choose] = useState("✳"),
    [title, name] = useState(
      team.projects.find((p) => p.id === id)?.name || team.name,
    ),
    [font, style] = useState("sans-serif");
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 300"><rect width="600" height="300" fill="' +
    color +
    '"/><text text-anchor="middle" x="300" y="150" font-size="108" fill="white">' +
    mark +
    '</text><text x="300" y="222" text-anchor="middle" font-family="' +
    font +
    '" font-weight="bold" font-size="36" fill="white">' +
    title.replaceAll("&", "&amp;").replaceAll("<", "&lt;") +
    "</text></svg>";
  const file = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  return (
    <div className="split">
      <section className="panel pad">
        <h2>Brand preview</h2>
        <img alt="Logo preview" src={file} />
        <a className="link" download="logo.svg" href={file}>
          Download SVG
        </a>
      </section>
      <section className="panel pad">
        <h3>Logo maker</h3>
        <Field label="Wordmark">
          <input
            value={title}
            maxLength={24}
            onChange={(e) => name(e.target.value)}
          />
        </Field>
        <Field label="Symbol">
          <select value={mark} onChange={(e) => choose(e.target.value)}>
            <Options values={["✳", "◉", "✦", "◆", "☀", "▲"]} />
          </select>
        </Field>
        <Field label="Typeface">
          <select value={font} onChange={(e) => style(e.target.value)}>
            <Options values={["sans-serif", "serif", "monospace"]} />
          </select>
        </Field>
        <Field label="Brand color">
          <input
            type="color"
            value={color}
            onChange={(e) => set(e.target.value)}
          />
        </Field>
        <button
          className="primary"
          disabled={!access.write || !title.trim()}
          onClick={() =>
            commit((t) => {
              t.entries.unshift(
                makeEntry("asset", title + " logo", id, {
                  type: "Logo",
                  body: mark + " " + color + " " + font,
                  file,
                  filename: "logo.svg",
                  tags: "Brand",
                }),
              );
              const p = t.projects.find((x) => x.id === id);
              if (p) p.logo = file;
            }, "Logo saved to library")
          }
        >
          Save to library
        </button>
        <small>
          AI image, animation and video generation require a connected service.
        </small>
      </section>
    </div>
  );
}
function Build({ id }: { id: string }) {
  const { team, save, view, access } = useApp(),
    [layout, set] = useState<string[]>(
      team.entries.find((e) => e.project === id && e.tags === "Studio layout")
        ?.items || [],
    );
  const available = team.entries.filter(
    (e) => ["asset", "preset"].includes(e.kind) && e.tags !== "Studio layout",
  );
  function add(item: string) {
    const e = available.find((x) => x.id === item);
    if (e) set([...new Set([...layout, ...(e.items || [item])])]);
  }
  return (
    <div className="split">
      <section
        className="panel pad"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => add(e.dataTransfer.getData("text/plain"))}
      >
        <h2>Page canvas</h2>
        {!layout.length && (
          <Empty title="Drag a preset here or select an asset" />
        )}
        {layout.map((i) => {
          const e = team.entries.find((x) => x.id === i);
          return (
            e && (
              <div key={i} className="listRow">
                <button className="grow" onClick={() => view(e)}>
                  {e.title}
                </button>
                <button onClick={() => set(layout.filter((x) => x !== i))}>
                  Remove
                </button>
              </div>
            )
          );
        })}
        <button
          className="primary"
          disabled={!access.write || !layout.length}
          onClick={() =>
            save(
              makeEntry("asset", "Page layout", id, {
                tags: "Studio layout",
                type: "Design",
                items: layout,
                body: layout
                  .map((i) => team.entries.find((e) => e.id === i)?.title)
                  .join("\n"),
              }),
              "Saved to library",
            )
          }
        >
          Save layout
        </button>
      </section>
      <section className="panel pad">
        <h3>Assets & presets</h3>
        {available.map((e) => (
          <button
            draggable
            onDragStart={(event) =>
              event.dataTransfer.setData("text/plain", e.id)
            }
            className="secondary"
            key={e.id}
            onClick={() => add(e.id)}
          >
            {e.title}
          </button>
        ))}
        <h3>Prompt to UI</h3>
        <textarea
          aria-label="Design prompt"
          placeholder="Describe your screen…"
        />
        <button className="secondary" disabled>
          Generate · Offline
        </button>
        <small>
          GitHub, database setup, coding agents and demo generation need
          connections.
        </small>
      </section>
    </div>
  );
}
