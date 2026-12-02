#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../../.." && pwd)"
PROJECT_NAME=ai_stream2

docker build -f "${ROOT}/servers/ffmpeg/Dockerfile" -t "${PROJECT_NAME}_ffmpeg" "${ROOT}/servers/ffmpeg"
