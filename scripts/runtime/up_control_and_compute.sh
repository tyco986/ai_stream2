#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"

NODE_NAME="${NODE_NAME:-$(hostname)}"
export NODE_NAME

if [[ "$(docker info --format '{{.Swarm.LocalNodeState}}')" != "active" ]]; then
  ADVERTISE_ADDR="${ADVERTISE_ADDR:-$(hostname -I | awk '{print $1}')}"
  docker swarm init --advertise-addr "${ADVERTISE_ADDR}"
fi

docker compose --env-file "${ROOT}/docker/image_tag.env" -f "${ROOT}/docker/docker-compose-control-node.yml" up -d
docker compose --env-file "${ROOT}/docker/image_tag.env" -f "${ROOT}/docker/docker-compose-compute-node.yml" --profile image build deepstream
docker compose --env-file "${ROOT}/docker/image_tag.env" -f "${ROOT}/docker/docker-compose-compute-node.yml" up -d
