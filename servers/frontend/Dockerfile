ARG NODE_IMAGE
ARG NGINX_IMAGE
FROM ${NODE_IMAGE} AS toolchain

RUN corepack enable && corepack prepare pnpm@10.33.4 --activate

WORKDIR /app
ENV CI=true


FROM toolchain AS dev

EXPOSE 5666
CMD ["sh", "-c", "pnpm install && exec pnpm dev:antd"]


FROM toolchain AS build

COPY vue-vben-admin-5.7.0/ /app/
ENV NODE_OPTIONS=--max-old-space-size=8192
RUN pnpm install
RUN pnpm run build:antd


FROM ${NGINX_IMAGE} AS prod

COPY nginx.conf /etc/nginx/nginx.conf
COPY --from=build /app/apps/web-antd/dist /usr/share/nginx/html
EXPOSE 5666
CMD ["nginx", "-g", "daemon off;"]
