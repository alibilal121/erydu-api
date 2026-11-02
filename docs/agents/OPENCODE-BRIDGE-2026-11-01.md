# Erydu Agent Office → OpenCode bridge (2026-11-01)

This extends the existing Agent Office; it does not replace agents, repositories, tasks or the old Erydu AI Chat Manager.

## Server
- A new `agent_office_worker_jobs` table tracks jobs linked to existing Agent Office tasks.
- The admin-only Work Queue tab saves and explicitly queues tasks for the Mac.
- Worker API: `POST /api/internal/agent-office/worker/{ping,claim,heartbeat,complete}`.
- Header: `x-erydu-worker-token`, independently generated and stored as `OFFICE_WORKER_TOKEN` in the server's private environment. Never expose it through the web UI.
- Every queued task has one claim token. Only the owning worker can update it. Results go to `review` or `blocked`, never automatic merge or deployment.

## Model routing
- The local Mac coding worker now uses `scripts/opencode-model-fallback.js` for Agent Office tasks. It tries the free models in order, then local `ollama/ornith-1.5:9b`; the OpenCode CLI prompt is sent through stdin and the worker credential is removed from the model environment.
- The coding chain tries the configured OpenCode free models in order: Flint 40B, Nemotron 3.5 Super VL, MiMo V2.6 Flash, DeepSeek V4.1 Flash, GLM 5.3 Flash, Nemotron 3.5 Lightning, and Big Pickle. On timeout, provider error, empty reply, or invalid result, it continues to the next model, then tries local `ollama/ornith-1.5:9b`.
- Beam Free is omitted because the provider does not serve Iraq.
- The lesson reviewer now uses the narrower DeepSeek/GLM/local sequence in `scripts/erydu-lesson-feedback-worker.mjs`. The owner approved sending redacted feedback to the two free providers. If every model fails, feedback remains pending or enters human review and earns no lesson credit.
- Both worker processes run on the authorized Mac; Ollama is the last-resort local model. They must not run on the production web server, and the Mac must remain online for local fallback.

## Local pairing
1. Connect the authorized Mac to the private server using the existing Desktop Commander remote connection or a private SSH channel.
2. Securely copy the worker scripts to the Mac, ideally into `~/.erydu/worker/`. Do not place credentials in source control.
3. Create `~/.erydu/workspaces.json` as JSON with explicit local paths. Only add repositories the owner authorizes.
4. Set `ERYDU_WORKER_TOKEN` through a protected local environment file (permissions 600), never via shell history or chat. Use the private token from the server environment.
5. Start with a read-only connectivity check: `node ~/.erydu/worker/erydu-opencode-worker.mjs --probe`.
6. Once credentials, repository paths, and OpenCode permissions are verified, start with `--once`. Inspect the local diff before any commit, push, or deployment. Use `--loop` only after a human approves persistent operation.

## Safeguards
- Never run coding agents on the production web server.
- Require clean local Git worktrees and dedicated `erydu/ai-job-<id>` branches.
- By default, the client does not push, merge, deploy, or alter production. Results stay local until a human inspects and approves them.
- Treat task text as untrusted. The coding agent must not read secrets or change another Erydu project.

## Monitoring
- `GET /api/admin/agent-office/worker/status` is authenticated and shows queued, running, review and blocked tasks plus the last heartbeat.
- Server-device connectivity and local worker connectivity are separate. Both Mac workers are active; authenticated heartbeat checks to the API returned HTTP 200. Synthetic checks confirmed one free provider and the local scoring fallback. Production app/API changes still require the owner's merge and deployment steps.
- The existing server availability monitor continues separately every 15 minutes.
