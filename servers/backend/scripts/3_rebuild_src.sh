#!/usr/bin/env bash
# Incremental rebuild inside the running dev container, then restart the process.
set -euo pipefail

PROJECT_NAME=ai_stream2
CONTAINER="${PROJECT_NAME}_backend"

docker exec "${CONTAINER}" /bin/bash -c '[[ -f /tmp/build/CMakeCache.txt ]] || cmake -S /src -B /tmp/build -DCMAKE_BUILD_TYPE=Release; cmake --build /tmp/build -j"$(nproc)"'
docker restart "${CONTAINER}"
echo "Restarted ${CONTAINER}"
