# Keepsake · Custom Occasion Page Generator · PS13

A creator turns photos and personal messages into a multilingual animated wish page. Express serves the React build and API from one origin. MongoDB stores structured stories, accounts, wishes and visits. Cloudinary stores creator uploads. Seeded photographs are bundled so all three example pages work before you configure an upload account.

## Run on Windows
Install Node.js 22 or later and Git. Use Docker Desktop with Linux containers, a running MongoDB 7 server, or an Atlas connection. A Cloudinary account is required to upload fresh media. Run these commands in PowerShell from the parent folder:

```powershell
cd .\Custom-Occasion-Page-Generator
npm.cmd install
npm.cmd run setup
notepad .env
docker compose up -d
npm.cmd run seed
npm.cmd run build
npm.cmd start
```

In .env enter your Cloudinary cloud name, API key and API secret. Leave the generated JWT secret in place. If using Atlas, set MONGO_URI and skip Docker. When using local Docker, wait until MongoDB has started accepting connections before seeding. If seed reports a connection timeout, verify Docker Desktop is running and rerun the seed. Re-running seed preserves existing sample content. npm install creates a package-lock.json on your machine; include it with Member 1's package.json in turn 1 if generated before the history starts. See below.

Open [the studio](http://localhost:3000). On macOS/Linux use npm in place of npm.cmd and edit .env with your usual editor. After changing React files run npm run build again. Restart the Node process after server or environment changes. For a phone on the same Wi-Fi, set APP_URL to the computer's reachable LAN origin, restart, allow the app port through the host firewall and use that origin for the QR. A localhost QR points to the scanning device.

## Demo accounts
| Role | Email | Password |
|---|---|---|
| Creator | creator@demo.test | Creator@123 |
| Admin | admin@demo.test | Admin@123 |
| Viewer | Open a published link | None on the three seed pages |

These credentials are deliberately public for a local evaluation. Use private credentials and a separate database for a public deployment.

## Sample links and delivery
| Template | Occasion / language | Seeded page |
|---|---|---|
| Neon Night | Birthday / Hinglish | [Riya](http://localhost:3000/w/riya-midnight) |
| Pastel Dream | Anniversary / English | [Aditi and Dev](http://localhost:3000/w/aditi-dev-spring) |
| Royal Gold | Birthday / Hindi | [Meera](http://localhost:3000/w/meera-gold) |

Local frontend and API share port 3000. Public hosted URLs, an authenticated team repository, and a narrated recording have not been supplied. To host this build, use a Node web service with install/build commands above, set the environment there, point MONGO_URI at Atlas, set APP_URL to the public HTTPS origin and run the seed against that database. Actual rich cards on messaging platforms require a reachable public URL. Public cloud upload URLs already obtained by viewers can still be opened directly.

## Team and source
Member 1 owns data, accounts, dashboard and moderation. Member 2 owns publishing, public access, sharing and service integration. Member 3 owns creator UX and uploads. Member 4 owns interactive stories, localization and Git runners. Record each teammate's real name, roll number and GitHub account when the team registers. See COMMIT_PLAN.md for exact ownership and all 24 messages.

## Architecture and libraries
```mermaid
flowchart TD
  A["React studio and public renderer"] -->|JSON| B["Express API"]
  B -->|Mongoose| C["MongoDB"]
  B -->|Sign and verify| D["Cloudinary"]
  A -->|Signed file upload| D
  D -->|Optimized media| A
```
React 19 and Vite build the UI. Framer Motion, Lenis, canvas-confetti, Web Audio and locally bundled Noto Sans Devanagari power the renderer. Zod validates requests. bcryptjs hashes passwords, jsonwebtoken signs access and view tokens. Helmet, CORS and express-rate-limit protect routes. Sharp generates OG PNGs and qrcode creates downloadable QR images.

## Features and demonstration
- [x] Auth, protected dashboard, seeded admin and server-side ownership.
- [x] Six steps, validated fields, local/server autosave, live preview and review route.
- [x] Three story compositions, localized public copy, grapheme typewriter, parallax, photo lightbox, timeline, video, optional music and interactive confetti finale.
- [x] Signed photo/video upload, provider verification, compression where the browser can decode the image, progress, captions and reordering.
- [x] Stable share URL, QR PNG, copy, WhatsApp and Instagram handoff. Instagram uses the OS share sheet when available or a copyable link for direct messages.
- [x] Server-enforced countdown/password, public wishes, creator moderation, unique visitor counts, daily insights, admin disable/restore and template availability.
- [ ] Deployment-per-page and AI message suggestions are optional P2 features outside this implementation.
- [ ] Measure Lighthouse mobile score (target 80+), 360px layout and provider upload on the running installation.

## API quick reference
Prefix all paths below with /api/v1. Responses wrap data as {success:true,data}. Errors wrap a code and message. List queries support page, limit, search and sort. Include Authorization: Bearer followed by the access token on protected requests. For locked stories send the unlock response's viewToken in X-View-Token.

| Method | Path | Access / purpose |
|---|---|---|
| POST | /auth/register, /auth/login, /auth/logout | Create account, issue token, revoke account sessions |
| GET | /auth/me, /templates | Current account (protected), active catalogue (public) |
| POST | /pages | Creator; partial draft |
| GET | /pages/mine, /pages/:id | Owner list and editable record; admin can inspect a record |
| PATCH, DELETE | /pages/:id | Owner edits; owner/admin deletes |
| POST | /pages/:id/publish, /unpublish, /duplicate (same page prefix) | Validate/generate, take offline or clone |
| POST | /uploads/sign, /media | Sign direct upload; verify and register the cloud result |
| GET | /public/pages/:slug | Public story or a minimal lock response |
| POST | /public/pages/:slug/unlock, /public/pages/:slug/view | Unlock; count eligible visit |
| GET, POST | /public/pages/:slug/wishes | List / post wishes on an open wall |
| GET | /pages/:id/insights | Owner/admin counts, daily events and wish list |
| DELETE | /pages/:id/wishes/:wishId | Owner/admin moderation |
| GET | /admin/stats, /admin/pages, /admin/users, /admin/wishes, /admin/templates | Admin dashboard |
| PATCH | /admin/pages/:id, /admin/templates/:id | Disable/restore; change template availability |
| GET | /w/:slug and /api/og/:slug (outside API prefix) | Crawler-readable HTML and dynamic PNG |

## Tests
```powershell
npm.cmd test
npm.cmd run lint
node tests/live.mjs http://localhost:3000
```
The first command runs dependency-free rule tests. The live suite requires a running, seeded app. It creates a temporary copy of Riya's sample, tests authorization, scheduling, passwords, QR, view deduplication, wishes, insights and unpublishing, then deletes its copy. It does not send files to Cloudinary. Test a real JPG and MP4 in the wizard as part of the demo. Inspect .env if the upload screen reports missing cloud configuration.

## Four-minute recording outline
1. 0:00–0:35 · Open the landing page and preview the three themes. Sign in as creator.
2. 0:35–1:45 · Start a draft, enter occasion, recipient and message, upload a photo and MP4, add captions, reorder, select Hindi and review. A dated memory can be linked to a photo by navigating back to Words.
3. 1:45–2:45 · Publish, download the PNG and open the shared URL in a 360px device emulator or on a phone. Tap to begin, play music and open the finale.
4. 2:45–3:30 · Post a wish, check creator insights, edit the recipient and verify the same URL. Show duplicate and unpublish.
5. 3:30–4:00 · Show the admin disable action and the public unavailable screen. Use a temporary duplicate to demonstrate destructive actions.

## Submission and limitations
The original brief requests real GitHub participation, 10–20 actual prompts, a voiced 3–5 minute demo with mobile footage and three reachable sample links. Keep PROMPTS.md as the team works. Submit the team's real account details, repository and video links before the deadline. Demo data and URLs above are local. Visitor identity is browser-cookie based; clearing cookies changes it. The anti-spam quota uses a hashed network address, so people behind one NAT share the three-wish allowance on a page. Browser HEIC compression and OS sharing vary by device. Background music is original synthesized audio. See Project_Viva_Guide.pdf for the schema, flow, questions and limitations.
