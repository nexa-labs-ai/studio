import { test, expect, Page } from "@playwright/test";
import { demo, copyItems, rights, visible } from "../app/model";
function click(p: Page, name: string) {
  return p.getByRole("button", { name, exact: true }).first().click();
}
test("roles restrict private notes and project chat", () => {
  const t = demo(),
    guest = t.members.at(-1)!;
  expect(rights(guest.role).write).toBe(false);
  expect(visible(t, guest).entries).toHaveLength(0);
  const member = t.members[4];
  expect(
    visible(t, member).entries.some(
      (e) => e.kind === "message" && e.project === "nova",
    ),
  ).toBe(false);
  expect(rights("Coordinator").lead).toBe(false);
});
test("copy skips banned code and isolates edits", () => {
  const t = demo(),
    a = t.entries.find((e) => e.code)!;
  expect(copyItems(t.entries, t.projects[0], [a.id])).toHaveLength(0);
  const [copy] = copyItems(t.entries, t.projects[0], [a.id], true);
  copy.title = "new";
  expect(a.title).not.toBe(copy.title);
});
test("start from preset and persist copied notes", async ({ page: p }) => {
  await p.goto("/");
  await click(p, "New project");
  await p.getByLabel("Project name").fill("City demo");
  await p.getByLabel("Start from a preset").selectOption({ index: 1 });
  await click(p, "Create project");
  await click(p, "Wiki");
  await expect(
    p.getByText("Pitch deck outline", { exact: true }),
  ).toBeVisible();
  await p.reload();
  await click(p, "Assets");
  await expect(
    p.getByRole("heading", { name: "Submission checklist" }),
  ).toBeVisible();
});
test("schedule and assign an action item", async ({ page: p }) => {
  await p.goto("/#Meetings");
  await click(p, "Schedule meeting");
  const dlg = p.getByRole("dialog");
  await dlg.getByLabel("Title").fill("Launch review");
  await dlg.getByLabel("Date", { exact: true }).fill("2035-01-02");
  await dlg.getByLabel("Start time").fill("13:45");
  await dlg
    .getByLabel("Google Meet or Zoom link")
    .fill("https://meet.google.com/");
  await dlg.getByRole("button", { name: "Schedule meeting" }).click();
  await p.getByText("Launch review", { exact: true }).click();
  await click(p, "Add action item");
  await dlg.getByLabel("Title").fill("Review budget");
  await click(p, "Save task");
  await p.goto("/#My%20tasks");
  await expect(p.getByText("Review budget", { exact: true })).toBeVisible();
});
test("chat syncs across local tabs", async ({ page: p, context }) => {
  const other = await context.newPage();
  await p.goto("/#Chat");
  await other.goto("/#Chat");
  await other.getByLabel("Message", { exact: true }).waitFor();
  await p
    .getByLabel("Message", { exact: true })
    .fill("Hello @Maya https://example.org");
  await click(p, "Send message");
  await expect(
    other.getByRole("link", { name: "https://example.org" }),
  ).toBeVisible();
});
test("onboarding, team switching and invite acceptance", async ({
  page: p,
}) => {
  await p.goto("/#Onboarding");
  await click(p, "Continue");
  await p.getByLabel("Team name").fill("Daybreak");
  await click(p, "Continue");
  await click(p, "Skip for now");
  await p.getByLabel("Project name").fill("Sprint one");
  await click(p, "Open workspace");
  await expect(p.getByRole("button", { name: "Daybreak" })).toBeVisible();
  await click(p, "Invite teammates");
  await p.getByLabel("Email address").fill("jo@example.org");
  await click(p, "Create invite link");
  const url = await p.getByLabel("Invite link", { exact: true }).inputValue();
  await p.goto(url);
  await click(p, "Join workspace");
  await expect(p.getByText("Previewing jo", { exact: false })).toBeVisible();
  await click(p, "Exit preview");
  await click(p, "Daybreak");
  await click(p, "Orbit Studio");
  await expect(p.getByText("Hack the North").first()).toBeVisible();
});
test("create and save intel summary", async ({ page: p }) => {
  await p.goto("/#Intel%20Lab");
  await click(p, "Past winners");
  await click(p, "Summarize winners");
  await expect(p.getByRole("dialog")).toContainText("Repeated technologies");
  await click(p, "Close");
  await p.goto("/#Team%20wiki");
  await expect(
    p.getByRole("heading", { name: /Winner patterns/ }),
  ).toBeVisible();
});
test("mobile project tabs and extra tools fit", async ({ page: p }) => {
  await p.setViewportSize({ width: 375, height: 812 });
  const errors: string[] = [];
  p.on("pageerror", (e) => errors.push(e.message));
  for (const route of [
    "Home",
    "Projects/pulse/Overview",
    "Projects/pulse/Intel",
    "Projects/pulse/Chat",
    "Projects/pulse/Wiki",
    "Asset library",
    "Meetings",
    "Team skills",
    "Build Studio",
    "Creative Suite",
    "Trip planner",
    "Learning Hub",
    "Settings",
    "Settings/Notifications",
  ]) {
    await p.goto("/#" + route);
    await p.locator("main").waitFor();
    await p.waitForTimeout(125);
    expect(
      await p.evaluate(() => document.body.scrollWidth),
      route,
    ).toBeLessThanOrEqual(375);
  }
  await p.goto("/admin/");
  await expect(
    p.getByRole("heading", { name: "Nexa Labs.ai operations" }),
  ).toBeVisible();
  expect(errors).toEqual([]);
});

test("a banned-code preset warns and excludes code by default", async ({
  page: p,
}) => {
  await p.goto("/#Asset%20library");
  await click(p, "Presets");
  await click(p, "New preset");
  await p
    .getByRole("dialog")
    .getByLabel("Name", { exact: true })
    .fill("UI helpers");
  await p.getByLabel("Loading indicator · asset").check();
  await p.getByLabel("Submission checklist · asset").check();
  await click(p, "Save preset");
  await p.goto("/#Home");
  await click(p, "New project");
  await p.getByLabel("Project name").fill("Fair play");
  await p
    .getByRole("combobox", { name: "Prewritten code" })
    .selectOption("Banned");
  await p
    .getByLabel("Start from a preset")
    .selectOption({ label: "UI helpers (2 items)" });
  await expect(p.getByRole("dialog")).toContainText("bans prewritten code");
  await click(p, "Create project");
  await click(p, "Assets");
  await expect(
    p.getByRole("heading", { name: "Submission checklist" }),
  ).toBeVisible();
  await expect(p.getByText("Loading indicator")).toHaveCount(0);
});
test("calendar export carries reminder preferences and a timezone", async ({
  page: p,
}) => {
  await p.goto("/#Meetings");
  await p.getByText("Team standup", { exact: true }).click();
  const href = await p
    .getByRole("link", { name: /Add to calendar/ })
    .getAttribute("href");
  const ics = decodeURIComponent(href!);
  expect(ics).toContain("DTSTART;TZID=");
  expect(ics).toContain("TRIGGER:-P1D");
  expect(ics).toContain("TRIGGER:-PT15M");
});
test("new note is found by body and edited from search", async ({
  page: p,
}) => {
  await p.goto("/#Team%20wiki");
  await click(p, "New note");
  await p.getByRole("dialog").getByLabel("Title").fill("Retrospective notes");
  await p
    .getByLabel("Note · Markdown")
    .fill("## Next year\nRemember the extra projector.");
  await click(p, "Save note");
  await p.keyboard.press("Control+k");
  await p
    .getByRole("searchbox", { name: "Search workspace" })
    .first()
    .fill("projector");
  await p.getByText("Retrospective notes", { exact: true }).last().click();
  await expect(p.getByRole("dialog")).toContainText("Next year");
  await click(p, "Edit note");
  await p.getByRole("dialog").getByLabel("Title").fill("Demo checklist");
  await click(p, "Save changes");
  await expect(
    p.getByRole("heading", { name: "Demo checklist" }),
  ).toBeVisible();
});
