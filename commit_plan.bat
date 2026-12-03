@echo off
setlocal DisableDelayedExpansion
cd /d "%~dp0"
if not exist .git\ (
  git init -b main
  if errorlevel 1 exit /b 1
)
set "turn="
for /f "delims=" %%T in ('node scripts\turn.js "%~1"') do set "turn=%%T"
if not defined turn exit /b 1
if "%turn%"=="done" goto verify
for /f "delims=" %%N in ('git config user.name') do set "authorName=%%N"
for /f "delims=" %%E in ('git config user.email') do set "authorEmail=%%E"
if not "%turn%"=="1" (
  git switch -c "feature/member-%~1-turn-%turn%"
  if errorlevel 1 exit /b 1
)
goto step%turn%

:step1
git add -- ".env.example" ".gitignore" "compose.yaml" "package.json" "scripts/setup.js"
if errorlevel 1 exit /b 1
if exist package-lock.json git add -- package-lock.json
if errorlevel 1 exit /b 1
git commit --author="%authorName% <%authorEmail%>" -m "chore: scaffold the Node and MongoDB workspace"
if errorlevel 1 exit /b 1
goto finish

:step2
git add -- "shared/rules.js" "server/validation.js" "SPEC.md"
if errorlevel 1 exit /b 1
git commit --author="%authorName% <%authorEmail%>" -m "feat: define shared publishing limits and request validation"
if errorlevel 1 exit /b 1
goto finish

:step3
git add -- "index.html" "client/main.jsx" "client/api.js"
if errorlevel 1 exit /b 1
git commit --author="%authorName% <%authorEmail%>" -m "feat: connect studio navigation and account forms"
if errorlevel 1 exit /b 1
goto finish

:step4
git add -- "locales/en.json" "locales/hi.json" "locales/hinglish.json"
if errorlevel 1 exit /b 1
git commit --author="%authorName% <%authorEmail%>" -m "feat: localize the story interface in three languages"
if errorlevel 1 exit /b 1
goto finish

:step5
git add -- "server/models.js"
if errorlevel 1 exit /b 1
git commit --author="%authorName% <%authorEmail%>" -m "feat: model the studio collections and indexes"
if errorlevel 1 exit /b 1
goto finish

:step6
git add -- "server/media.js"
if errorlevel 1 exit /b 1
git commit --author="%authorName% <%authorEmail%>" -m "feat: sign uploads and verify cloud asset metadata"
if errorlevel 1 exit /b 1
goto finish

:step7
git add -- "client/studio.css"
if errorlevel 1 exit /b 1
git commit --author="%authorName% <%authorEmail%>" -m "style: build the responsive studio and mobile preview layout"
if errorlevel 1 exit /b 1
goto finish

:step8
git add -- "client/story/Story.jsx" "client/story/story.css"
if errorlevel 1 exit /b 1
git commit --author="%authorName% <%authorEmail%>" -m "feat: compose three animated story layouts"
if errorlevel 1 exit /b 1
goto finish

:step9
git add -- "server/http.js" "server/accounts.js"
if errorlevel 1 exit /b 1
git commit --author="%authorName% <%authorEmail%>" -m "feat: add authenticated creator sessions"
if errorlevel 1 exit /b 1
goto finish

:step10
git add -- "server/pages.js"
if errorlevel 1 exit /b 1
git commit --author="%authorName% <%authorEmail%>" -m "feat: implement owner page lifecycle and stable publishing"
if errorlevel 1 exit /b 1
goto finish

:step11
git add -- "client/wizard/Fields.jsx"
if errorlevel 1 exit /b 1
git commit --author="%authorName% <%authorEmail%>" -m "feat: implement occasion recipient message and style fields"
if errorlevel 1 exit /b 1
goto finish

:step12
git add -- "client/story/Letter.jsx" "client/story/effects.js"
if errorlevel 1 exit /b 1
git commit --author="%authorName% <%authorEmail%>" -m "feat: add accessible letter reveals audio and celebration"
if errorlevel 1 exit /b 1
goto finish

:step13
git add -- "server/admin.js"
if errorlevel 1 exit /b 1
git commit --author="%authorName% <%authorEmail%>" -m "feat: implement admin moderation and platform counts"
if errorlevel 1 exit /b 1
goto finish

:step14
git add -- "server/public.js"
if errorlevel 1 exit /b 1
git commit --author="%authorName% <%authorEmail%>" -m "feat: enforce reveal gates and record visits and wishes"
if errorlevel 1 exit /b 1
goto finish

:step15
git add -- "client/wizard/Media.jsx"
if errorlevel 1 exit /b 1
git commit --author="%authorName% <%authorEmail%>" -m "feat: compress upload caption and arrange page media"
if errorlevel 1 exit /b 1
goto finish

:step16
git add -- "client/Public.jsx" "client/story/Wall.jsx"
if errorlevel 1 exit /b 1
git commit --author="%authorName% <%authorEmail%>" -m "feat: connect public locks and the moderated wishes wall"
if errorlevel 1 exit /b 1
goto finish

:step17
git add -- "server/seed.js" "shared/samples.js"
if errorlevel 1 exit /b 1
git commit --author="%authorName% <%authorEmail%>" -m "feat: seed role accounts and three sample keepsakes"
if errorlevel 1 exit /b 1
goto finish

:step18
git add -- "server/share.js" "client/Share.jsx"
if errorlevel 1 exit /b 1
git commit --author="%authorName% <%authorEmail%>" -m "feat: generate rich link cards and downloadable share kits"
if errorlevel 1 exit /b 1
goto finish

:step19
git add -- "client/wizard/Wizard.jsx"
if errorlevel 1 exit /b 1
git commit --author="%authorName% <%authorEmail%>" -m "feat: integrate wizard autosave preview review and generation"
if errorlevel 1 exit /b 1
goto finish

:step20
git add -- "commit_plan.sh" "commit_plan.bat"
if errorlevel 1 exit /b 1
git commit --author="%authorName% <%authorEmail%>" -m "chore: add the four-member contribution workflow"
if errorlevel 1 exit /b 1
goto finish

:step21
git add -- "client/Dashboard.jsx" "tests/live.mjs" "COMMIT_PLAN.md"
if errorlevel 1 exit /b 1
git commit --author="%authorName% <%authorEmail%>" -m "feat: deliver creator dashboard insights and moderation screens"
if errorlevel 1 exit /b 1
goto finish

:step22
git add -- "server/index.js" "tests/rules.test.js" "README.md" "eslint.config.js" "scripts/turn.js"
if errorlevel 1 exit /b 1
git commit --author="%authorName% <%authorEmail%>" -m "feat: serve the integrated app and verify publishing rules"
if errorlevel 1 exit /b 1
goto finish

:step23
git add -- "client/Landing.jsx" "PROMPTS.md" "public/samples/china.jpg" "public/samples/flower.jpg" "public/samples/CREDITS.txt"
if errorlevel 1 exit /b 1
git commit --author="%authorName% <%authorEmail%>" -m "feat: present template gallery and sample occasion journeys"
if errorlevel 1 exit /b 1
goto finish

:step24
git add -- "Project_Viva_Guide.pdf"
if errorlevel 1 exit /b 1
git commit --author="%authorName% <%authorEmail%>" -m "docs: add the project viva and demonstration guide"
if errorlevel 1 exit /b 1
goto finish

:finish
if not "%turn%"=="1" (
  git switch main
  if errorlevel 1 exit /b 1
  git merge --ff-only "feature/member-%~1-turn-%turn%"
  if errorlevel 1 exit /b 1
)
:verify
git shortlog -sn HEAD
exit /b %errorlevel%
