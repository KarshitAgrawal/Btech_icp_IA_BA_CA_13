#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
if [[ ! -d .git ]]; then git init -b main; fi
turn=$(node scripts/turn.js "${1:-}")
if [[ "$turn" == done ]]; then git shortlog -sn HEAD; exit 0; fi
name=$(git config user.name)
email=$(git config user.email)
author="$name <$email>"
if [[ "$turn" != 1 ]]; then git switch -c "feature/member-$1-turn-$turn"; fi
case "$turn" in
  1)
    git add -- ".env.example" ".gitignore" "compose.yaml" "package.json" "scripts/setup.js"
    if [[ -f package-lock.json ]]; then git add -- package-lock.json; fi
    git commit --author="$author" -m "chore: scaffold the Node and MongoDB workspace"
    ;;
  2)
    git add -- "shared/rules.js" "server/validation.js" "SPEC.md"
    git commit --author="$author" -m "feat: define shared publishing limits and request validation"
    ;;
  3)
    git add -- "index.html" "client/main.jsx" "client/api.js"
    git commit --author="$author" -m "feat: connect studio navigation and account forms"
    ;;
  4)
    git add -- "locales/en.json" "locales/hi.json" "locales/hinglish.json"
    git commit --author="$author" -m "feat: localize the story interface in three languages"
    ;;
  5)
    git add -- "server/models.js"
    git commit --author="$author" -m "feat: model the studio collections and indexes"
    ;;
  6)
    git add -- "server/media.js"
    git commit --author="$author" -m "feat: sign uploads and verify cloud asset metadata"
    ;;
  7)
    git add -- "client/studio.css"
    git commit --author="$author" -m "style: build the responsive studio and mobile preview layout"
    ;;
  8)
    git add -- "client/story/Story.jsx" "client/story/story.css"
    git commit --author="$author" -m "feat: compose three animated story layouts"
    ;;
  9)
    git add -- "server/http.js" "server/accounts.js"
    git commit --author="$author" -m "feat: add authenticated creator sessions"
    ;;
  10)
    git add -- "server/pages.js"
    git commit --author="$author" -m "feat: implement owner page lifecycle and stable publishing"
    ;;
  11)
    git add -- "client/wizard/Fields.jsx"
    git commit --author="$author" -m "feat: implement occasion recipient message and style fields"
    ;;
  12)
    git add -- "client/story/Letter.jsx" "client/story/effects.js"
    git commit --author="$author" -m "feat: add accessible letter reveals audio and celebration"
    ;;
  13)
    git add -- "server/admin.js"
    git commit --author="$author" -m "feat: implement admin moderation and platform counts"
    ;;
  14)
    git add -- "server/public.js"
    git commit --author="$author" -m "feat: enforce reveal gates and record visits and wishes"
    ;;
  15)
    git add -- "client/wizard/Media.jsx"
    git commit --author="$author" -m "feat: compress upload caption and arrange page media"
    ;;
  16)
    git add -- "client/Public.jsx" "client/story/Wall.jsx"
    git commit --author="$author" -m "feat: connect public locks and the moderated wishes wall"
    ;;
  17)
    git add -- "server/seed.js" "shared/samples.js"
    git commit --author="$author" -m "feat: seed role accounts and three sample keepsakes"
    ;;
  18)
    git add -- "server/share.js" "client/Share.jsx"
    git commit --author="$author" -m "feat: generate rich link cards and downloadable share kits"
    ;;
  19)
    git add -- "client/wizard/Wizard.jsx"
    git commit --author="$author" -m "feat: integrate wizard autosave preview review and generation"
    ;;
  20)
    git add -- "commit_plan.sh" "commit_plan.bat"
    git commit --author="$author" -m "chore: add the four-member contribution workflow"
    ;;
  21)
    git add -- "client/Dashboard.jsx" "tests/live.mjs" "COMMIT_PLAN.md"
    git commit --author="$author" -m "feat: deliver creator dashboard insights and moderation screens"
    ;;
  22)
    git add -- "server/index.js" "tests/rules.test.js" "README.md" "eslint.config.js" "scripts/turn.js"
    git commit --author="$author" -m "feat: serve the integrated app and verify publishing rules"
    ;;
  23)
    git add -- "client/Landing.jsx" "PROMPTS.md" "public/samples/china.jpg" "public/samples/flower.jpg" "public/samples/CREDITS.txt"
    git commit --author="$author" -m "feat: present template gallery and sample occasion journeys"
    ;;
  24)
    git add -- "Project_Viva_Guide.pdf"
    git commit --author="$author" -m "docs: add the project viva and demonstration guide"
    ;;
esac
if [[ "$turn" != 1 ]]; then
  git switch main
  git merge --ff-only "feature/member-$1-turn-$turn"
fi
git shortlog -sn HEAD
