# Nexa Labs.ai

A frontend-only team production studio built with Next.js, TypeScript, React, Tailwind CSS, Lucide and local Inter fonts. The production build generates static files.

## Run locally

Use Node 22 and run `npm ci` followed by `npm run dev`. Visit [the workspace](http://127.0.0.1:3000/) using the same host each time. Browser storage is separate for localhost and 127.0.0.1.

- [Home](http://127.0.0.1:3000/) opens a populated workspace. Use the team menu to create a blank one.
- [Onboarding](http://127.0.0.1:3000/#Onboarding) walks through the local identity, team, invitations and first project.
- [Members](http://127.0.0.1:3000/#Settings) lets the owner preview another role. Exit preview returns to the owner.
- [Operator preview](http://127.0.0.1:3000/admin/) is separate from the app navigation. It has no authentication boundary. Operator settings simulate changes only.
- Press Ctrl or Command + K to search. Escape closes an open dialog.

## Try a full workflow

1. Open Asset library, select Presets and create a bundle of notes and assets.
2. Start a project from that preset. Choose Banned under Prewritten code to see how Nexa Labs.ai handles flagged assets. Changes to copies leave originals intact.
3. In Intel Lab, add judging weights, past winners and ideas. Save a local summary in the wiki.
4. Schedule a meeting with a link, then open it to add an assigned action item. Export it to a calendar and check My tasks.
5. Open the same workspace in a second tab to try chat. Use More tools for the trip planner, Build Studio, Creative Suite, team skills and learning assignments.

## Persistence and limitations

Workspace state lives under `nexa-labs-ai.studio.v1` in localStorage. Existing workspaces keep their original browser storage key to preserve saved data. Clearing site data removes it. A new browser profile starts from sample data. Small attachments are encoded inline and share the origin storage quota. Files are limited to 2.2 MB each. Concurrent edits can overwrite one another.

Use sample data only. Identity, invitations, role views, AI summaries, moderation, usage and billing are local previews. No backend, API keys, hosted accounts, server access control, emails, remote chat, payment requests, AI calls or provisioning are configured. Calendar downloads use local .ics files. Editors accept a meeting link for external calling. Creative and build tools provide a local logo editor and a layout composer. Connected generation, repository and video workflows remain previews.

## Verification

- `npm run check` checks TypeScript.
- `npm test` runs the model and Playwright tests using installed Chrome. Playwright can start the app automatically.
- `npm run build` writes the static export to `out/`. Serve this directory at the web root.
- `node scripts/covers.mjs` regenerates the three original landscape illustrations. The screenshot scripts expect a running dev server.

## Design references

The interface uses a common type and spacing system for dense views, distinct project illustrations, a short setup flow, explicit empty states and reduced-motion styles. References studied include [Interface Design](https://github.com/Dammyjay93/interface-design), [Impeccable](https://github.com/pbakaus/impeccable) and [Emil Kowalski’s design engineering skills](https://github.com/emilkowalski/skills). Sample portraits come from [Random User](https://randomuser.me/photos/).
