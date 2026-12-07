#!/usr/bin/env bash
# Run from project root.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd)"

docker compose -f "${ROOT}/docker-compose-dev.yml" up -d mediamtx
