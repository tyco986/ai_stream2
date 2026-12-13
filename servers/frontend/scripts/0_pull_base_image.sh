#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../../.." && pwd)"
source "${ROOT}/docker/image_tag.env"

docker pull "${NODE_IMAGE}"
docker pull "${NGINX_IMAGE}"
