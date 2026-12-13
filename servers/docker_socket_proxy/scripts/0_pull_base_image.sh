#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../../.." && pwd)"
source "${ROOT}/docker/image_tag.env"

docker pull "${DOCKER_SOCKET_PROXY_IMAGE}"
