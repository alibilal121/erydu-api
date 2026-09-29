#!/usr/bin/env bash
# gitsync — the easy way to get changes from GitHub and push yours back.
# Run it inside any repo folder (server: erydu-api, daybook-admin, daybook-web; Mac: daybook-app).
#
#   gitsync status            what changed here, and how far behind/ahead of GitHub
#   gitsync pull              get the latest from GitHub (safe: never overwrites your edits)
#   gitsync push "message"    commit everything and push it to a BRANCH (never to main)
#   gitsync branch            show the branch you are on
#
# After `push`, open the link it prints and press "Create pull request", then merge on GitHub.
set -euo pipefail

git rev-parse --show-toplevel >/dev/null 2>&1 || { echo "Not inside a git repo. cd into the project folder first."; exit 1; }
cd "$(git rev-parse --show-toplevel)"
repo="$(basename "$PWD")"
branch="$(git branch --show-current)"
cmd="${1:-status}"

secret_check() {
  # never commit secrets
  local bad
  bad="$(git status --porcelain | awk '{print $2}' | grep -E '(^|/)(\.env|.*\.pem|.*\.key|.*\.jks|.*keystore.*|.*service-?account.*\.json|google-services\.json|GoogleService-Info\.plist)$' || true)"
  if [ -n "$bad" ]; then
    echo "STOP: these look like secrets and will NOT be committed:"; echo "$bad"
    echo "Add them to .gitignore (or move them) and run again."; exit 1
  fi
}

case "$cmd" in
  status)
    git fetch -q origin
    echo "Repo: $repo   Branch: $branch"
    git status -sb | head -30
    if git rev-parse --verify -q "origin/$branch" >/dev/null; then
      echo "Behind GitHub: $(git rev-list --count "HEAD..origin/$branch")   Ahead of GitHub: $(git rev-list --count "origin/$branch..HEAD")"
    else
      echo "Branch '$branch' is not on GitHub yet."
    fi
    ;;
  pull)
    if [ -n "$(git status --porcelain)" ]; then
      echo "You have local edits that are not saved to git:"; git status --short
      echo; echo "Run  gitsync push \"what I changed\"  first (or ask Claude to look), then pull again."; exit 1
    fi
    git fetch -q origin
    git pull --ff-only origin "$branch"
    echo "Up to date: $(git log --oneline -1)"
    ;;
  push)
    msg="${2:-}"; [ -n "$msg" ] || { echo 'Usage: gitsync push "what you changed"'; exit 1; }
    secret_check
    if [ "$branch" = "main" ] || [ "$branch" = "master" ]; then
      branch="update-$(hostname -s)-$(date +%Y%m%d-%H%M)"
      git checkout -q -b "$branch"
      echo "You were on main, so I made a branch for you: $branch"
    fi
    git add -A
    if git diff --cached --quiet; then echo "Nothing new to commit."; else git commit -q -m "$msg"; fi
    git push -u origin "$branch"
    remote="$(git remote get-url origin | sed -E 's#^git@github.com:#https://github.com/#; s#\.git$##')"
    echo; echo "Done. Open this link, press 'Create pull request', then merge:"
    echo "  $remote/pull/new/$branch"
    ;;
  branch) echo "$branch" ;;
  *) sed -n 2,11p "$0"; exit 1 ;;
esac
