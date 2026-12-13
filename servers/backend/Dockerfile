ARG DEBIAN_IMAGE
FROM ${DEBIAN_IMAGE} AS base

RUN printf '%s\n' \
      'Types: deb' \
      'URIs: http://mirrors.tuna.tsinghua.edu.cn/debian' \
      'Suites: trixie trixie-updates' \
      'Components: main contrib non-free non-free-firmware' \
      'Signed-By: /usr/share/keyrings/debian-archive-keyring.gpg' \
      '' \
      'Types: deb' \
      'URIs: http://mirrors.tuna.tsinghua.edu.cn/debian-security' \
      'Suites: trixie-security' \
      'Components: main contrib non-free non-free-firmware' \
      'Signed-By: /usr/share/keyrings/debian-archive-keyring.gpg' \
      > /etc/apt/sources.list.d/debian.sources \
    && apt-get update \
    && apt-get install -y --no-install-recommends \
      ca-certificates \
      cmake \
      curl \
      g++ \
      git \
      make \
      pkg-config \
      libjsoncpp-dev \
      libpq-dev \
      libhiredis-dev \
      libspdlog-dev \
      libssl-dev \
      uuid-dev \
      zip \
      libzip-dev \
      mediainfo \
      libmediainfo-dev \
      libyaml-cpp-dev \
      zlib1g-dev \
    && rm -rf /var/lib/apt/lists/* \
    && git config --global url."https://gh-proxy.com/https://github.com/".insteadOf "https://github.com/" \
    && git clone --depth 1 --branch v1.7.3 https://github.com/nih-at/libzip.git /tmp/libzip \
    && cmake -S /tmp/libzip -B /tmp/libzip-build -DCMAKE_BUILD_TYPE=Release \
    && cmake --build /tmp/libzip-build -j"$(nproc)" --target zipcmp zipmerge ziptool \
    && find /tmp/libzip-build -type f \( -name zipcmp -o -name zipmerge -o -name ziptool \) -exec cp {} /usr/bin/ \; \
    && rm -rf /tmp/libzip /tmp/libzip-build \
    && git clone --depth 1 --branch v1.9.14 --recursive https://github.com/drogonframework/drogon.git /tmp/drogon \
    && cmake -S /tmp/drogon -B /tmp/drogon-build \
      -DCMAKE_BUILD_TYPE=Release \
      -DCMAKE_CXX_STANDARD=20 \
      -DUSE_COROUTINE=ON \
      -DBUILD_EXAMPLES=OFF \
      -DBUILD_CTL=OFF \
    && cmake --build /tmp/drogon-build -j"$(nproc)" \
    && cmake --install /tmp/drogon-build \
    && rm -rf /tmp/drogon /tmp/drogon-build

WORKDIR /app
EXPOSE 8001


FROM base AS build

COPY servers/backend /src
RUN cmake -S /src -B /tmp/build -DCMAKE_BUILD_TYPE=Release \
    && cmake --build /tmp/build -j"$(nproc)" \
    && mkdir -p /app \
    && cp /tmp/build/backend /app/backend


FROM base AS dev

CMD ["/bin/bash", "-c", "[[ -f /tmp/build/CMakeCache.txt ]] || cmake -S /src -B /tmp/build -DCMAKE_BUILD_TYPE=Release; cmake --build /tmp/build -j\"$(nproc)\" && exec /tmp/build/backend"]


FROM base AS prod

COPY --from=build /app/backend /app/backend
COPY --from=build /src/config.json /app/config.json
COPY --from=build /src/locales /app/locales
COPY --from=build /src/src/db/migrations /app/migrations
CMD ["/app/backend"]
