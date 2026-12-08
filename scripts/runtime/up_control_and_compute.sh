#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"

NODE_NAME="${NODE_NAME:-$(hostname)}"
export NODE_NAME

if [[ "$(docker info --format '{{.Swarm.LocalNodeState}}')" != "active" ]]; then
  docker swarm init
fi

docker compose -f "${ROOT}/docker-compose-control-node.yml" up -d --build
docker compose -f "${ROOT}/docker-compose-compute-node.yml" --profile image build deepstream
docker compose -f "${ROOT}/docker-compose-compute-node.yml" up -d --build
