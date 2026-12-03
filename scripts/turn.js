import { execFileSync, spawnSync } from "node:child_process";
const git = (...args) => execFileSync("git", args, {
  encoding: "utf8",
  stdio: ["ignore", "pipe", "pipe"]
}).trim();
function stop(message) {
  console.error(message);
  process.exit(1);
}
const expected = ["chore: scaffold the Node and MongoDB workspace", "feat: define shared publishing limits and request validation", "feat: connect studio navigation and account forms", "feat: localize the story interface in three languages", "feat: model the studio collections and indexes", "feat: sign uploads and verify cloud asset metadata", "style: build the responsive studio and mobile preview layout", "feat: compose three animated story layouts", "feat: add authenticated creator sessions", "feat: implement owner page lifecycle and stable publishing", "feat: implement occasion recipient message and style fields", "feat: add accessible letter reveals audio and celebration", "feat: implement admin moderation and platform counts", "feat: enforce reveal gates and record visits and wishes", "feat: compress upload caption and arrange page media", "feat: connect public locks and the moderated wishes wall", "feat: seed role accounts and three sample keepsakes", "feat: generate rich link cards and downloadable share kits", "feat: integrate wizard autosave preview review and generation", "chore: add the four-member contribution workflow", "feat: deliver creator dashboard insights and moderation screens", "feat: serve the integrated app and verify publishing rules", "feat: present template gallery and sample occasion journeys", "docs: add the project viva and demonstration guide"];
if (git("symbolic-ref", "--short", "HEAD") !== "main") stop("Start on main. Finish or recover any previous feature turn first.");
const hasHistory = spawnSync("git", ["rev-parse", "--verify", "HEAD"], {
  stdio: "ignore"
}).status === 0;
const history = hasHistory ? git("log", "--reverse", "--format=%s%x09%an%x09%ae").split("\n") : [];
if (history.length > 24 || history.some((row, i) => row.split("\t")[0] !== expected[i])) stop("This is not the planned history. Use a fresh project repository or inspect the unexpected commit.");
if (history.length === 24) {
  console.log("done");
  process.exit(0);
}
const member = history.length % 4 + 1;
if (Number(process.argv[2]) !== member) stop("Next turn belongs to Member " + member + ". Pass that member number after reviewing the change.");
if (git("diff", "--cached", "--name-only")) stop("The index already contains staged files. Review them before continuing.");
let name, email;
try {
  name = git("config", "user.name");
  email = git("config", "user.email");
} catch {
  stop("Set this member's git user.name and verified user.email first.");
}
if (!name || !email.includes("@") || /[<>\r\n"]/.test(name + email)) stop("Set a valid Git name and verified email.");
for (const [i, row] of history.entries()) {
  const [, oldName, oldEmail] = row.split("\t");
  if (i % 4 + 1 === member && (oldEmail !== email || oldName !== name)) stop("Use the same member identity as the earlier turn.");
  if (i % 4 + 1 !== member && (oldEmail === email || oldName === name)) stop("This email belongs to another member's turn.");
}
console.log(history.length + 1);
