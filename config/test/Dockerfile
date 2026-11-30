FROM alpine:edge
RUN apk add --no-cache -X https://dl-cdn.alpinelinux.org/alpine/edge/community -X https://dl-cdn.alpinelinux.org/alpine/edge/testing \
    sway waybar eww grim python3 jq playerctl curl bash procps coreutils dbus fontconfig \
    font-inter font-jetbrains-mono-nerd font-noto-cjk librsvg gdk-pixbuf mesa-dri-gallium mesa-egl seatd swaybg \
 && mkdir -p /usr/share/fonts/dusk && cd /usr/share/fonts/dusk \
 && curl -fsSL -o Oxanium.ttf 'https://github.com/google/fonts/raw/main/ofl/oxanium/Oxanium%5Bwght%5D.ttf' \
 && curl -fsSL -o Doto.ttf 'https://github.com/google/fonts/raw/main/ofl/doto/Doto%5BROND%2Cwght%5D.ttf' \
 && curl -fsSL -o DotGothic16.ttf 'https://github.com/google/fonts/raw/main/ofl/dotgothic16/DotGothic16-Regular.ttf' \
 && fc-cache -f
