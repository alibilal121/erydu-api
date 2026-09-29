# Getting changes from GitHub and pushing yours back

The whole rule in one line: **work on a branch → push the branch → merge on GitHub → pull on the other machine.** Nobody pushes straight to `main`.

Use the helper `scripts/gitsync.sh` (called `gitsync` below). It does the safe version of everything in this page.

## One-time setup

**Server** (SSH in first):
```bash
ssh -p 7822 eryducom@nl1-cl8-ats1.a2hosting.com
# 1. copy the helper somewhere on your PATH
mkdir -p ~/bin && cp ~/apps/erydu-api/scripts/gitsync.sh ~/bin/gitsync && chmod +x ~/bin/gitsync
echo 'export PATH="$HOME/bin:$PATH"' >> ~/.bashrc && source ~/.bashrc
# 2. tell git who you are
git config --global user.name "Ali Bilal"
git config --global user.email "founder.alibilal@gmail.com"
```
GitHub must accept the server. Check with `ssh -T git@github.com`. If it says "Permission denied":
```bash
ssh-keygen -t ed25519 -C "erydu-server" -N "" -f ~/.ssh/id_ed25519
cat ~/.ssh/id_ed25519.pub     # copy this line
```
GitHub → Settings → SSH and GPG keys → New SSH key → paste. Then `ssh -T git@github.com` again.

**Mac** (for Flutter): same steps. `cp` the script into `~/bin` (or run `bash /path/to/daybook-app/scripts/gitsync.sh`), and run `git config` as above. Make the key with the same `ssh-keygen` command and add it to GitHub.

## Every day

Go into the project folder first, then run `gitsync`:

| Repo | Where | Folder |
|---|---|---|
| erydu-api | server | `~/apps/erydu-api` |
| daybook-admin | server | `~/daybook-admin` |
| daybook-web | server | `~/daybook-web` |
| daybook-app (Flutter) | Mac | wherever you cloned it |

### Get the latest changes from GitHub
```bash
cd ~/apps/erydu-api
gitsync pull
```
If you have edits that aren't saved to git, it refuses and shows them, so nothing gets overwritten. Push or look at them first (see below).

### Send your changes to GitHub
```bash
cd ~/apps/erydu-api
gitsync push "short description of what you changed"
```
It makes a branch if you're on `main`, commits everything, pushes, and prints a link. Open the link → **Create pull request** → **Merge**. It refuses to commit `.env`, keys, keystores and Firebase files.

### See what's going on
```bash
gitsync status
```
Shows changed files and how far you are behind or ahead of GitHub.

## After you merge on GitHub — get it running on the server

**Admin panel**
```bash
cd ~/daybook-admin && git checkout main && gitsync pull
npm ci && npm run build
rm -rf ~/realtime.erydu.com/admin/assets/* && cp -r dist/* ~/realtime.erydu.com/admin/
```
**Web app** — same, in `~/daybook-web`, copying `dist/*` to `~/realtime.erydu.com/app/`.

**API** — back up the database first, then:
```bash
cd ~/apps/erydu-api && gitsync pull && npm ci
# apply any new file in migrations/ (ask Claude which ones), then restart the app in cPanel → Setup Node.js App
```

## If something goes wrong

- **"You have local edits"** — someone edited files directly on the server. Run `gitsync push "server edits"`, merge that PR, then pull. That way the edits are kept in git instead of lost.
- **"not a fast-forward" / conflicts** — stop and paste the message to Claude. Don't force anything.
- **Push asks for a password** — the remote is HTTPS. Switch it to SSH: `git remote set-url origin git@github.com:alibilal121/<repo>.git`.
- **Undo the last pull** — `git reset --hard ORIG_HEAD` (only if you had no unsaved edits).

Never commit: `.env`, `*.pem`, `*.key`, keystores, `google-services.json`, Firebase service-account JSON.
