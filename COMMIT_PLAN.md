# Four members · six commits each

Use this as a contribution schedule during the exam. Each member must review, change or take responsibility for their assigned feature, test it, and personally commit and push from their own GitHub account. An author string identifies a commit; it does not authenticate a GitHub user. Local scripts have no remote or push side effects.

## Before the first turn
1. Create one empty GitHub repository, with no starter README, and invite the four real accounts.
2. Keep this project as the source packet. On a shared lab workstation work inside the project folder. On separate computers, clone the empty team repository, then copy only the files for the current turn into that clone from the packet. Keep an untracked copy of the scripts and scripts/turn.js available in every working copy until their scheduled commit. Before pulling commits that would introduce these helpers, move the identical untracked helper copies outside the clone.
3. Set the current member's identity using their real name and an address verified by GitHub. In a new uninitialized folder run `git init -b main` before setting local config. Configure the empty repository as origin using its actual GitHub URL. Each person authenticates their own Git push in Git Credential Manager or their own terminal. Member numbers are roles, not synthetic authors.
4. Run `git status --short`, review the exact paths below, and test the feature in the complete working copy. Do not stage unrelated changes. No empty commits or rewritten dates are used.

```bash
git config --local user.name "Your actual GitHub name"
git config --local user.email "Your verified GitHub email"
git config --get user.name
git config --get user.email
```

## One turn per invocation
On Windows run `.\\commit_plan.bat 1` for Member 1's turn. In Bash run `bash commit_plan.sh 1`. The next member runs the same command with their number. Cycle 1, 2, 3, 4 six times. The scripts initialize main if needed, enforce order and author consistency, and run the literal add and commit commands listed below. After the first commit each turn uses a feature branch and fast-forward merge into main so there are exactly 24 commits. The checked-out branch at the end of each successful turn is main. A failed commit leaves the staged files and feature branch for inspection. Correct the cause, run the listed commit there, switch to main and fast-forward merge the feature branch before continuing.

On separate clones, synchronize main with `git pull --ff-only origin main` before each turn after the first. Push each completed turn using `git push -u origin main` from that member's authenticated account. With protected branches, open a PR and use a history-preserving fast-forward workflow supported by your repository. An extra merge commit or squash changes the target history.

| Turn | Member | Commit | Exact paths owned |
|---:|---|---|---|
| 1 | M1 · 1/6 | `chore: scaffold the Node and MongoDB workspace` | `.env.example`, `.gitignore`, `compose.yaml`, `package.json`, `scripts/setup.js` |
| 2 | M2 · 1/6 | `feat: define shared publishing limits and request validation` | `shared/rules.js`, `server/validation.js`, `SPEC.md` |
| 3 | M3 · 1/6 | `feat: connect studio navigation and account forms` | `index.html`, `client/main.jsx`, `client/api.js` |
| 4 | M4 · 1/6 | `feat: localize the story interface in three languages` | `locales/en.json`, `locales/hi.json`, `locales/hinglish.json` |
| 5 | M1 · 2/6 | `feat: model the studio collections and indexes` | `server/models.js` |
| 6 | M2 · 2/6 | `feat: sign uploads and verify cloud asset metadata` | `server/media.js` |
| 7 | M3 · 2/6 | `style: build the responsive studio and mobile preview layout` | `client/studio.css` |
| 8 | M4 · 2/6 | `feat: compose three animated story layouts` | `client/story/Story.jsx`, `client/story/story.css` |
| 9 | M1 · 3/6 | `feat: add authenticated creator sessions` | `server/http.js`, `server/accounts.js` |
| 10 | M2 · 3/6 | `feat: implement owner page lifecycle and stable publishing` | `server/pages.js` |
| 11 | M3 · 3/6 | `feat: implement occasion recipient message and style fields` | `client/wizard/Fields.jsx` |
| 12 | M4 · 3/6 | `feat: add accessible letter reveals audio and celebration` | `client/story/Letter.jsx`, `client/story/effects.js` |
| 13 | M1 · 4/6 | `feat: implement admin moderation and platform counts` | `server/admin.js` |
| 14 | M2 · 4/6 | `feat: enforce reveal gates and record visits and wishes` | `server/public.js` |
| 15 | M3 · 4/6 | `feat: compress upload caption and arrange page media` | `client/wizard/Media.jsx` |
| 16 | M4 · 4/6 | `feat: connect public locks and the moderated wishes wall` | `client/Public.jsx`, `client/story/Wall.jsx` |
| 17 | M1 · 5/6 | `feat: seed role accounts and three sample keepsakes` | `server/seed.js`, `shared/samples.js` |
| 18 | M2 · 5/6 | `feat: generate rich link cards and downloadable share kits` | `server/share.js`, `client/Share.jsx` |
| 19 | M3 · 5/6 | `feat: integrate wizard autosave preview review and generation` | `client/wizard/Wizard.jsx` |
| 20 | M4 · 5/6 | `chore: add the four-member contribution workflow` | `commit_plan.sh`, `commit_plan.bat` |
| 21 | M1 · 6/6 | `feat: deliver creator dashboard insights and moderation screens` | `client/Dashboard.jsx`, `tests/live.mjs`, `COMMIT_PLAN.md` |
| 22 | M2 · 6/6 | `feat: serve the integrated app and verify publishing rules` | `server/index.js`, `tests/rules.test.js`, `README.md`, `eslint.config.js`, `scripts/turn.js` |
| 23 | M3 · 6/6 | `feat: present template gallery and sample occasion journeys` | `client/Landing.jsx`, `PROMPTS.md`, `public/samples/china.jpg`, `public/samples/flower.jpg`, `public/samples/CREDITS.txt` |
| 24 | M4 · 6/6 | `docs: add the project viva and demonstration guide` | `Project_Viva_Guide.pdf` |

If npm install generated package-lock.json before turn 1, both scripts include it in Member 1's setup commit. Use distinct real display names for the four-member shortlog.

## Literal staging and commit sequence
Run only the commands for your own current turn. The scripts also perform branch and identity checks. Bash notation below uses the current member's verified Git identity.

```bash
git init -b main
author="$(git config user.name) <$(git config user.email)>"
# Turn 1, Member 1
git add -- ".env.example" ".gitignore" "compose.yaml" "package.json" "scripts/setup.js"
git commit --author="$author" -m "chore: scaffold the Node and MongoDB workspace"

# Turn 2, Member 2
git add -- "shared/rules.js" "server/validation.js" "SPEC.md"
git commit --author="$author" -m "feat: define shared publishing limits and request validation"

# Turn 3, Member 3
git add -- "index.html" "client/main.jsx" "client/api.js"
git commit --author="$author" -m "feat: connect studio navigation and account forms"

# Turn 4, Member 4
git add -- "locales/en.json" "locales/hi.json" "locales/hinglish.json"
git commit --author="$author" -m "feat: localize the story interface in three languages"

# Turn 5, Member 1
git add -- "server/models.js"
git commit --author="$author" -m "feat: model the studio collections and indexes"

# Turn 6, Member 2
git add -- "server/media.js"
git commit --author="$author" -m "feat: sign uploads and verify cloud asset metadata"

# Turn 7, Member 3
git add -- "client/studio.css"
git commit --author="$author" -m "style: build the responsive studio and mobile preview layout"

# Turn 8, Member 4
git add -- "client/story/Story.jsx" "client/story/story.css"
git commit --author="$author" -m "feat: compose three animated story layouts"

# Turn 9, Member 1
git add -- "server/http.js" "server/accounts.js"
git commit --author="$author" -m "feat: add authenticated creator sessions"

# Turn 10, Member 2
git add -- "server/pages.js"
git commit --author="$author" -m "feat: implement owner page lifecycle and stable publishing"

# Turn 11, Member 3
git add -- "client/wizard/Fields.jsx"
git commit --author="$author" -m "feat: implement occasion recipient message and style fields"

# Turn 12, Member 4
git add -- "client/story/Letter.jsx" "client/story/effects.js"
git commit --author="$author" -m "feat: add accessible letter reveals audio and celebration"

# Turn 13, Member 1
git add -- "server/admin.js"
git commit --author="$author" -m "feat: implement admin moderation and platform counts"

# Turn 14, Member 2
git add -- "server/public.js"
git commit --author="$author" -m "feat: enforce reveal gates and record visits and wishes"

# Turn 15, Member 3
git add -- "client/wizard/Media.jsx"
git commit --author="$author" -m "feat: compress upload caption and arrange page media"

# Turn 16, Member 4
git add -- "client/Public.jsx" "client/story/Wall.jsx"
git commit --author="$author" -m "feat: connect public locks and the moderated wishes wall"

# Turn 17, Member 1
git add -- "server/seed.js" "shared/samples.js"
git commit --author="$author" -m "feat: seed role accounts and three sample keepsakes"

# Turn 18, Member 2
git add -- "server/share.js" "client/Share.jsx"
git commit --author="$author" -m "feat: generate rich link cards and downloadable share kits"

# Turn 19, Member 3
git add -- "client/wizard/Wizard.jsx"
git commit --author="$author" -m "feat: integrate wizard autosave preview review and generation"

# Turn 20, Member 4
git add -- "commit_plan.sh" "commit_plan.bat"
git commit --author="$author" -m "chore: add the four-member contribution workflow"

# Turn 21, Member 1
git add -- "client/Dashboard.jsx" "tests/live.mjs" "COMMIT_PLAN.md"
git commit --author="$author" -m "feat: deliver creator dashboard insights and moderation screens"

# Turn 22, Member 2
git add -- "server/index.js" "tests/rules.test.js" "README.md" "eslint.config.js" "scripts/turn.js"
git commit --author="$author" -m "feat: serve the integrated app and verify publishing rules"

# Turn 23, Member 3
git add -- "client/Landing.jsx" "PROMPTS.md" "public/samples/china.jpg" "public/samples/flower.jpg" "public/samples/CREDITS.txt"
git commit --author="$author" -m "feat: present template gallery and sample occasion journeys"

# Turn 24, Member 4
git add -- "Project_Viva_Guide.pdf"
git commit --author="$author" -m "docs: add the project viva and demonstration guide"
git shortlog -sn HEAD
git log --reverse --format="%h %an <%ae> %s"
git rev-list --count HEAD
```

On an interactive terminal `git shortlog -sn` also summarizes the current branch. Expect four distinct contributors with 6 commits each and a total of 24. This packet contains no pre-created student commits.
