#!/usr/bin/env bash
# Pull the base images used by servers/frontend/Dockerfile.
set -euo pipefail

docker pull node:22-trixie-slim
docker pull nginx:stable-alpine
