# Deploy a static demo site to GitHub Pages — Claude Code handoff

Hand this whole file to another Claude Code instance. It reproduces how the Lone Star Tan
form was put online. Target: a **static** site (HTML/CSS/JS, no build step) served free on
GitHub Pages. Tested on this Windows 11 (ARM64) machine.

The account `brycehildringadvisors` is already authenticated in `gh` (keyring), so on this
machine you can usually **skip Step 2**. The gotchas in Steps 2 and 4 are the parts that
waste time if you don't know them — read those even if things "look fine."

---

## Environment facts (this machine)

- **Use the Bash tool (git-bash), not PowerShell, for these steps.** Paths below are git-bash style.
- `git` is installed. `gh` (GitHub CLI) installs to **`/c/Program Files/GitHub CLI/gh.exe`** and is
  **NOT on PATH in fresh shells** — always call it by full path (quote it).
- **No Node.** Don't rely on `npx`, `serve`, pptxgenjs, etc.
- **PowerShell `python` is a broken Microsoft Store stub.** A real Python exists for git-bash at
  `/c/Users/bmcdo/AppData/Local/Programs/Python/Python312-arm64/python` if you ever need it
  (you don't, for a static site).
- The Windows Git Credential Manager has a **different** GitHub account cached
  (`brycemcdonaldcls`) — this causes `git push` 403s. See Step 4.

Shorthand used below: `GH="/c/Program Files/GitHub CLI/gh.exe"`

---

## Step 0 — Prereqs

```bash
GH="/c/Program Files/GitHub CLI/gh.exe"
git --version
"$GH" --version 2>/dev/null || echo "gh missing — install it (Step 1a)"
```

### Step 1a — Install gh only if missing
Run in PowerShell (winget is a PowerShell/Windows tool):
```
winget install --id GitHub.cli --silent --accept-source-agreements --accept-package-agreements
```
It won't be on PATH afterward — keep using the full path `/c/Program Files/GitHub CLI/gh.exe`.

---

## Step 2 — Authenticate gh (SKIP if `gh auth status` already shows the right account)

```bash
"$GH" auth status   # if it shows the desired account, skip the rest of Step 2
```

If not logged in, use the browser **device flow**. ⚠️ Two gotchas, both fixed by the one command below:
1. A backgrounded login inherits the **default 2-minute timeout** and gets killed before the user
   can authorize (shows up as `context deadline exceeded`). → set `timeout` to 600000.
2. Piping the prompt answers closes stdin (EOF), which gh also treats as a cancel. → keep stdin
   open with process substitution `< <(printf '\n\n'; sleep 595)`.

Run this with the **Bash tool, `run_in_background: true`, `timeout: 600000`**:
```bash
GH="/c/Program Files/GitHub CLI/gh.exe"
rm -f gh_auth.log
"$GH" auth login --hostname github.com --git-protocol https --web \
  < <(printf '\n\n'; sleep 595) > gh_auth.log 2>&1
```
Then immediately `Read` (or `cat`) `gh_auth.log` to get the one-time code, and tell the user:
> Open https://github.com/login/device — **sign in as the intended account first** — enter
> code `XXXX-XXXX`, click Authorize.

The wrong-account-signed-in case is the usual reason codes "expire" — make the user confirm the
account in the top-right avatar before entering the code. The background task notifies you on
success (exit 0). Verify: `"$GH" auth status` and `"$GH" api user --jq '.login'`.

---

## Step 3 — Build the static site

Keep it framework-free so it runs by opening `index.html` AND on Pages with no build:
- `index.html` + `styles.css` + `app.js` + a **data file** (e.g. `catalog.js`).
- Put editable data in a plain `<script>` that sets a global (`window.FOO = [...]`), **not** a JSON
  file loaded via `fetch()` — `fetch` fails under `file://` (CORS), and a global keeps the
  data editable without a build.

`.gitignore` (don't commit local junk):
```
gh_auth.log
*.zip
*.pdf
```

---

## Step 4 — Create the repo and push  (the 403 gotcha lives here)

```bash
GH="/c/Program Files/GitHub CLI/gh.exe"
OWNER="brycehildringadvisors"        # change per project
REPO="my-demo-site"                  # change per project

git init -q
git config user.name  "$OWNER"
git config user.email "$OWNER@users.noreply.github.com"
git add -A
git commit -q -m "Initial demo site"
git branch -M main

# Creates the repo AND pushes using gh's own token (this first push works):
"$GH" repo create "$OWNER/$REPO" --public --source=. --remote=origin --push \
  --description "Demo site"
```
Pages on a **free** account requires a **public** repo.

**⚠️ Later `git push` returns `403 ... denied to brycemcdonaldcls`?** That's the cached Windows
credential, not gh's token. Fix once per repo, then pushes work:
```bash
"$GH" auth setup-git --hostname github.com
git config --local --replace-all credential.https://github.com.helper \
  '!"/c/Program Files/GitHub CLI/gh.exe" auth git-credential'
git push origin main
```

---

## Step 5 — Enable GitHub Pages (main branch, root)

```bash
GH="/c/Program Files/GitHub CLI/gh.exe"
"$GH" api -X POST repos/$OWNER/$REPO/pages -f "source[branch]=main" -f "source[path]=/"
# Live URL:
echo "https://$OWNER.github.io/$REPO/"
```

Wait for the first build (~1 min):
```bash
for i in $(seq 1 24); do
  s=$("$GH" api repos/$OWNER/$REPO/pages/builds/latest --jq '.status' 2>/dev/null)
  echo "build $i: $s"; [ "$s" = "built" ] || [ "$s" = "errored" ] && break; sleep 8
done
```

---

## Step 6 — VERIFY ON THE LIVE URL IN A REAL BROWSER (do not skip)

The IDE "Launch preview" panel **serves stale assets** and will lie to you. Verify the actual
Pages URL in a real browser. On this machine use the **Chrome MCP** (`mcp__Claude_in_Chrome__*`):
```
navigate -> https://OWNER.github.io/REPO/
find / computer(click) -> exercise the real flows (open modals, submit forms)
javascript_tool / read_console_messages -> inspect DOM + console for errors
```
This is how a real CSS bug was caught after deploy (a `.modal-backdrop{display:grid}` rule
overrode the `[hidden]` attribute, so a modal rendered as an always-on empty overlay; fix was
`.modal-backdrop[hidden]{display:none}`). Static curl checks (HTTP 200, grep the deployed JS)
are a good first pass but won't catch render/interaction bugs — click through it.

Quick curl smoke test:
```bash
BASE="https://$OWNER.github.io/$REPO"
for f in "/" "/app.js" "/styles.css"; do
  echo "$(curl -s -o /dev/null -w '%{http_code}' "$BASE$f")  $BASE$f"
done
```

---

## Step 7 — Updating the site later

Edit files, then:
```bash
git add -A && git commit -m "..." && git push origin main
```
Pages auto-rebuilds in ~1 minute. (If push 403s, you skipped the Step 4 credential fix.)

---

## One-screen checklist
1. `gh` installed? (`/c/Program Files/GitHub CLI/gh.exe`)
2. `gh auth status` → right account (device-flow w/ `timeout 600000` + stdin held open if not)
3. Static files, data as a JS global, `.gitignore`
4. `git init/commit/branch -M main` → `gh repo create --public --source=. --push`
5. 403 on later push → `gh auth setup-git` + local credential helper override
6. `gh api ... /pages` → poll build → live at `https://OWNER.github.io/REPO/`
7. **Verify the live URL in a real browser**, not the IDE preview
