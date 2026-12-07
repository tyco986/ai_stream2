FROM node:22-trixie-slim AS base

RUN corepack enable && corepack prepare pnpm@10.33.4 --activate

WORKDIR /app
COPY vue-vben-admin-5.7.0/ /app/
ENV CI=true
RUN pnpm install


FROM base AS dev

ENV VITE_PORT=5666
EXPOSE 5666
CMD ["pnpm", "dev:antd"]


FROM base AS build

ENV NODE_OPTIONS=--max-old-space-size=8192
RUN pnpm run build:antd


FROM nginx:stable-alpine AS prod

COPY nginx.conf /etc/nginx/nginx.conf
COPY --from=build /app/apps/web-antd/dist /usr/share/nginx/html
EXPOSE 5666
CMD ["nginx", "-g", "daemon off;"]
