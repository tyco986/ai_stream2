#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"

docker compose --env-file "${ROOT}/docker/image_tag.env" -f "${ROOT}/docker/docker-compose-control-node.yml" up -d
