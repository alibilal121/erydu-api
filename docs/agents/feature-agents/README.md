# Feature agents (F1–F15)

One agent per feature, matching `docs/agents/FEATURES.md`. Each file is a Claude Code subagent (Markdown + YAML frontmatter). They live here, in git, as the source of truth. The install script copies them to `~/.claude/agents/` so every repo can use them (a feature crosses API → Admin → Web/App).

| # | Agent | Feature | Room in the Agent Office |
|---|---|---|---|
| F1 | f01-accounts-security | Accounts & Security | Security Office |
| F2 | f02-language-learning | Language Learning | Learning Floor |
| F3 | f03-content-studio | Content Studio | Studio |
| F4 | f04-review-srs | Review & SRS | Learning Floor |
| F5 | f05-practice | Practice | Practice Room |
| F6 | f06-economy-gamification | Economy & Gamification | Game Room |
| F7 | f07-school-curriculum | School Curriculum | School Wing |
| F8 | f08-adventure | Adventure | Game Room |
| F9 | f09-marketplace-payments | Marketplace & Payments | Shop |
| F10 | f10-chat-social | Chat & Social | Comms Hub |
| F11 | f11-notifications | Notifications | Comms Hub |
| F12 | f12-i18n-design | i18n, Content Pages & Design | Design Corner |
| F13 | f13-hear-it | Hear it (clips) | Media Lab |
| F14 | f14-daybook-life | Daybook Life | Life Corner |
| F15 | f15-admin-ops | Admin Platform & Ops | Control Room |

## Install
```bash
bash scripts/install-feature-agents.sh
```

## Use
Start Claude Code in the repo for the step you're on (API first), then:
```
Use the f06-economy-gamification agent to fix #123 (daily quest progress writer).
```

## How they connect to the rest
- **GitHub labels:** each PR/Issue gets `area:F1` … `area:F15`. Requests between agents use `from:<slug>`.
- **Branches:** `feat/<slug>-<short>` / `fix/<slug>-<short>` (the slug is in `roster.json`).
- **Agent Office:** `roster.json` lists the characters, rooms and colours for the admin office.
- **Always risky:** F1, F6, F9 (auth and money). Their PR titles start with `[RISKY]`.

## Create the labels once (GitHub CLI)
```bash
for n in $(seq 1 15); do gh label create "area:F$n" --repo alibilal121/erydu-api --force; done
```
Repeat for daybook-web, daybook-admin and daybook-app.
