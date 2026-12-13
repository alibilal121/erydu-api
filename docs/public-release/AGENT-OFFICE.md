# Erydu Agent Office — connected AI development and content operations

Erydu includes an integrated agent orchestration subsystem, separate from learner-facing AI chat and speaking/roleplay exercises. It is not simply a collection of prompts: the repository contains an administration interface, backend APIs, persistent task state, event ingestion, and an OpenCode worker bridge.

## Architecture

```mermaid
flowchart LR
  Admin["Agent Office (Admin)"] --> API["Authenticated Erydu API"]
  API --> DB["Registry, tasks and run state"]
  Worker["Independent OpenCode worker"] -->|"Claim / heartbeat / complete"| API
  Worker --> Workspace["Authorized local Git workspaces"]
  GitHub["GitHub events"] --> API
  API --> Admin
  Feedback["Lesson feedback queue"] --> API
```

## What is in the source

| Area | Implementation |
|---|---|
| Agent registry | Configured roles, schedules, assigned repositories, status and editable metadata |
| Office UI | Office, Roster, Setup, Tasks, Prompts and Control tabs in the administration application |
| Monitoring | Agent state, activity events, health reports and GitHub webhook ingestion; realtime event delivery |
| Task board | Assign work to agents, update tasks and queue tasks for the connected worker |
| Worker bridge | OpenCode runs against explicitly configured local workspaces; claims, heartbeats and completion reports track work |
| Review | Successful worker runs report review status; blocked runs report errors for operator review |
| Control | Registry controls and freeze settings; check actual worker enforcement before relying on them |
| Educational operations | Specialized content roles and a worker queue for lesson feedback processing |
| Feature-session index | Admin-only synchronization of allowed conversation links and role metadata; the index excludes chat contents, emails, cookies and login data |

## Source navigation

- [Agent routes](../../routes/agentOfficeRoutes.js)
- [Registry and task service](../../services/agentOfficeService.js)
- [Worker state service](../../services/agentOfficeWorkerService.js)
- [Feature-session index service](../../services/agentOfficeFeatureService.js)
- [OpenCode worker](../../scripts/erydu-opencode-worker.mjs)
- [Admin Agent Hub](https://github.com/alibilal121/daybook-admin/blob/main/src/pages/agents/AgentHub.jsx)
- [Admin task board](https://github.com/alibilal121/daybook-admin/blob/main/src/pages/agents/TasksTab.jsx)

## Independent installation and safety

Start with the [installation guide](INSTALLATION.md). Provision a local test database and your own test administrator. Review agent-office migrations and authorization before enabling the worker. Use separate operator-owned test credentials, locally configured workspaces, an independently installed OpenCode client, and a non-production API origin. Never reuse the former maintainer's accounts, private configuration, conversations, access tokens or learner data. Run worker tasks only against workspaces you are authorized to modify. Require human review of resulting changes before merging or deploying.

The agent registry and interfaces are present in source; this document is not a claim that every configured agent is online, that external account integrations are available, or that a new installation has been end-to-end verified. Learner-facing chat is distinct from these development/content agents. No private account list, token or conversation link is included here.
