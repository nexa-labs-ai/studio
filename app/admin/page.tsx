"use client";
import { useState, useEffect } from "react";
import { Provider, useApp } from "../store";
import { Tabs, Heading, Avatar } from "../ui";
import { Field, toggle } from "../forms";
const sections = [
  "Teams",
  "Users",
  "Usage",
  "Feature flags",
  "Moderation",
  "Audit log",
  "Integrations",
  "Billing",
];
function Console() {
  const { db } = useApp(),
    [tab, change] = useState("Teams"),
    [flags, set] = useState<string[]>([]),
    [limit, adjust] = useState("500"),
    [selected, choose] = useState(db.active),
    [blocked, hide] = useState<string[]>([]);
  const team = db.teams.find((t) => t.id === selected) || db.teams[0];
  const key = "operator.preview." + team.id;
  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem(key) || "{}");
    set(saved.flags || []);
    adjust(saved.limit || "500");
    hide(saved.blocked || []);
  }, [key]);
  function update(patch: Record<string, unknown>) {
    localStorage.setItem(
      key,
      JSON.stringify({ flags, limit, blocked, ...patch }),
    );
  }
  return (
    <main>
      <Heading
        title="Nexa Labs.ai operations"
        sub="Operator preview · Local data only. Controls simulate operator changes."
      >
        <select
          aria-label="Team"
          value={selected}
          onChange={(e) => choose(e.target.value)}
        >
          {db.teams.map((t) => (
            <option value={t.id} key={t.id}>
              {t.name}
            </option>
          ))}
        </select>
      </Heading>
      <Tabs tabs={sections} active={tab} set={change} />
      <section className="panel pad">
        <h2>{tab}</h2>
        {tab === "Teams" ? (
          db.teams.map((t) => (
            <button
              key={t.id}
              className="listRow"
              onClick={() => {
                choose(t.id);
                change("Users");
              }}
            >
              {t.name}
              <small>{t.members.length} members</small>
            </button>
          ))
        ) : tab === "Users" ? (
          team.members.map((m) => (
            <div className="listRow" key={m.id}>
              <Avatar person={m} />
              <span className="grow">
                {m.name} · {m.email}
              </span>
              {m.role}
            </div>
          ))
        ) : tab === "Usage" ? (
          <>
            <p>
              {team.entries.length} records · {team.projects.length} projects ·{" "}
              {team.members.length} members
            </p>
            <Field label="Monthly AI credit limit">
              <input
                type="number"
                min="0"
                value={limit}
                onChange={(e) => {
                  adjust(e.target.value);
                  update({ limit: e.target.value });
                }}
              />
            </Field>
          </>
        ) : tab === "Feature flags" ? (
          [
            "Build Studio",
            "Creative Suite",
            "Learning Hub",
            "Trip planner",
          ].map((f) => (
            <label key={f}>
              <input
                type="checkbox"
                checked={flags.includes(f)}
                onChange={() => {
                  const next = toggle(flags, f);
                  set(next);
                  update({ flags: next });
                }}
              />{" "}
              {f}
            </label>
          ))
        ) : tab === "Moderation" ? (
          team.entries
            .filter((e) => e.kind === "message")
            .map((e) => (
              <div className="listRow" key={e.id}>
                <span className="grow">{e.title}</span>
                <button
                  className="secondary"
                  onClick={() => {
                    const next = toggle(blocked, e.id);
                    hide(next);
                    update({ blocked: next });
                  }}
                >
                  {blocked.includes(e.id) ? "Restore" : "Flag"}
                </button>
              </div>
            ))
        ) : tab === "Audit log" ? (
          team.activity.map((a, i) => (
            <div className="listRow" key={i}>
              {team.members.find((m) => m.id === a.person)?.name} {a.title}
              <small>{new Date(a.created).toLocaleDateString()}</small>
            </div>
          ))
        ) : tab === "Integrations" ? (
          [
            "Authentication",
            "Storage",
            "Realtime",
            "Email",
            "AI",
            "Billing",
          ].map((s) => (
            <div key={s} className="listRow">
              {s}
              <small>Disconnected</small>
            </div>
          ))
        ) : (
          <>
            <h3>Free plan · $0 / month</h3>
            <p>No invoices. Connect a payment provider to manage plans.</p>
          </>
        )}
      </section>
    </main>
  );
}
export default function Admin() {
  return (
    <Provider>
      <Console />
    </Provider>
  );
}
