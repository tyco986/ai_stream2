ARG DEBIAN_IMAGE
FROM ${DEBIAN_IMAGE} AS base

RUN printf '%s\n' \
        'Types: deb' \
        'URIs: http://mirrors.tuna.tsinghua.edu.cn/debian' \
        'Suites: trixie trixie-updates' \
        'Components: main' \
        'Signed-By: /usr/share/keyrings/debian-archive-keyring.gpg' \
        '' \
        'Types: deb' \
        'URIs: http://mirrors.tuna.tsinghua.edu.cn/debian-security' \
        'Suites: trixie-security' \
        'Components: main' \
        'Signed-By: /usr/share/keyrings/debian-archive-keyring.gpg' \
        > /etc/apt/sources.list.d/debian.sources


FROM base AS build

RUN apt-get update \
    && apt-get install -y --no-install-recommends \
        g++ make cmake \
        nlohmann-json3-dev libyaml-cpp-dev libzip-dev zipcmp zipmerge ziptool libspdlog-dev libcpp-httplib-dev \
        libopencv-core-dev libopencv-imgproc-dev libjpeg62-turbo-dev \
    && rm -rf /var/lib/apt/lists/*
COPY CMakeLists.txt main.cpp /src/
COPY src /src/src
RUN cmake -S /src -B /tmp/build -DCMAKE_BUILD_TYPE=Release \
    && cmake --build /tmp/build -j"$(nproc)" \
    && mkdir -p /app \
    && cp /tmp/build/generator /app/generator


FROM base

RUN apt-get update \
    && apt-get install -y --no-install-recommends \
        libyaml-cpp0.8 libzip5 libspdlog1.15 libfmt10 \
        libopencv-core410 libopencv-imgproc410 libjpeg62-turbo \
    && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY --from=build /app/generator ./generator
EXPOSE 8091
CMD ["./generator"]
