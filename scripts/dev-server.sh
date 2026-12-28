#!/usr/bin/env bash
# Dev server lifecycle for Conductor workspaces.
#
#   start    start a server if this workspace has none running (safe to repeat)
#   restart  stop this workspace's servers, then start a fresh one
#   stop     stop this workspace's servers
#   hook     `start` for the Claude Code hook: silent unless it has something to report,
#            and does nothing outside Conductor
set -euo pipefail

mode=${1:-start}
if [ "$mode" = hook ] && [ -z "${CONDUCTOR_PORT:-}" ]; then exit 0; fi

root=$(cd "$(dirname "$0")/.." && pwd -P)
cd "$root"

# PIDs listening on a TCP port, or on any port if none is given.
listeners() { lsof -nP -t "-iTCP${1:+:$1}" -sTCP:LISTEN 2>/dev/null | sort -u || true; }
cwd_of() { lsof -a -p "$1" -d cwd -Fn 2>/dev/null | sed -n 's/^n//p' || true; }
port_of() { lsof -nP -a -p "$1" -iTCP -sTCP:LISTEN -Fn 2>/dev/null | sed -n 's/^n.*://p' | head -1 || true; }

# Listeners started from inside this workspace.
my_listeners() {
  local pid
  for pid in $(listeners); do
    case "$(cwd_of "$pid")" in "$root" | "$root"/*) echo "$pid" ;; esac
  done
}

stop_servers() {
  local pid
  for pid in $(my_listeners); do
    echo "Stopping dev server on port $(port_of "$pid") (pid $pid)."
    kill "$pid" 2>/dev/null || true
  done
  for _ in 1 2 3 4 5 6 7 8 9 10; do
    [ -z "$(my_listeners)" ] && return 0
    sleep 0.5
  done
  echo "A dev server in $root did not stop." >&2
  return 1
}

start_server() {
  local pid port base chosen="" output

  for pid in $(my_listeners); do
    if ps -o command= -p "$pid" | grep -q 'astro.* dev'; then
      [ "$mode" = hook ] || echo "Dev server already running: http://localhost:$(port_of "$pid")/"
      return 0
    fi
  done

  # Only one start at a time (the setup script and the hook can overlap).
  local lock="$root/.context/tmp/dev-server.lock"
  mkdir -p "$(dirname "$lock")"
  find "$lock" -maxdepth 0 -mmin +10 -exec rmdir {} \; 2>/dev/null || true
  if ! mkdir "$lock" 2>/dev/null; then
    echo "Another dev server start is already in progress."
    return 0
  fi
  trap "rmdir '$lock'" EXIT

  [ -x node_modules/.bin/astro ] || npm ci --no-audit --no-fund >&2

  # Take the first free port in this workspace's block of ten, naming whoever holds the others.
  base=${CONDUCTOR_PORT:-4321}
  for port in $(seq "$base" $((base + 9))); do
    if [ -z "$(listeners "$port")" ]; then
      chosen=$port
      break
    fi
    for pid in $(listeners "$port"); do
      echo "Port $port is already in use by $(cwd_of "$pid") (pid $pid)."
    done
  done
  if [ -z "$chosen" ]; then
    echo "No free port between $base and $((base + 9))." >&2
    return 1
  fi

  if ! output=$(node_modules/.bin/astro dev --background --port "$chosen" 2>&1); then
    echo "$output" >&2
    return 1
  fi
  for pid in $(listeners "$chosen"); do
    case "$(cwd_of "$pid")" in
      "$root" | "$root"/*)
        echo "Started a fresh dev server: http://localhost:$chosen/"
        return 0
        ;;
    esac
  done
  echo "$output" >&2
  echo "The dev server is not listening on port $chosen. Check: npx astro dev status" >&2
  return 1
}

case "$mode" in
  start) start_server ;;
  restart) stop_servers && start_server ;;
  stop) stop_servers ;;
  # Never block a prompt on a dev server problem.
  hook) start_server 2>&1 || true ;;
  *)
    echo "Usage: $0 start|restart|stop|hook" >&2
    exit 64
    ;;
esac
