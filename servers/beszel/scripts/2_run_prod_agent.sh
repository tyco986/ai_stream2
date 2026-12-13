#!/usr/bin/env bash
# Run from project root. Compose starts the agent; 5_agent_start.sh fetches KEY and TOKEN.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../../.." && pwd)"

docker compose --env-file "${ROOT}/docker/image_tag.env" -f "${ROOT}/docker/docker-compose-control-node.yml" up -d beszel_agent
