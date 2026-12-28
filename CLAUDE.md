# Working in this repo

## Dev servers

Each Conductor workspace runs its own dev server. Use `scripts/dev-server.sh` rather than `npm run dev`, so the port is checked every time.

- **New workspace:** Conductor's setup script starts a fresh server.
- **Archiving:** Conductor's archive script stops every dev server running from that workspace.
- **Working in a workspace again after it was archived:** start a fresh server with `scripts/dev-server.sh start`. A Claude Code hook (`.claude/settings.json`) also does this on your next message.
- **Ports:** the script uses the first free port in the workspace's block (`CONDUCTOR_PORT` to `CONDUCTOR_PORT+9`) and reports who holds any port it skips. If you start a server some other way, check first that no other active workspace is using the port: `lsof -nP -iTCP:<port> -sTCP:LISTEN`.
- **Leftovers:** if a port is held by a workspace that is archived, stop that server. Never stop an active workspace's server.
