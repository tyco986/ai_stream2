#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"

NODE_NAME="${NODE_NAME:-$(hostname)}"
export NODE_NAME

docker compose --env-file "${ROOT}/docker/image_tag.env" -f "${ROOT}/docker/docker-compose-compute-node.yml" --profile proxy up -d
