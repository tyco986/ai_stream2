#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../../.." && pwd)"

docker compose --env-file "${ROOT}/docker/image_tag.env" -f "${ROOT}/docker/docker-compose-control-node.yml" up -d pgweb

echo "pgweb: http://127.0.0.1:8081"
