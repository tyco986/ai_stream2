#!/usr/bin/env bash
# Restart the running dev container.
set -euo pipefail

PROJECT_NAME=ai_stream2
CONTAINER="${PROJECT_NAME}_backend"

docker restart "${CONTAINER}"
echo "Restarted ${CONTAINER}"
