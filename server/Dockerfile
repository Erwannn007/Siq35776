# MewZiqq Audio : Node + yt-dlp + ffmpeg + Deno (dont yt-dlp a besoin pour YouTube)
FROM node:22-slim
RUN apt-get update && apt-get install -y --no-install-recommends python3 python3-pip ffmpeg ca-certificates curl unzip \
 && rm -rf /var/lib/apt/lists/* \
 && pip3 install --no-cache-dir --break-system-packages -U "yt-dlp[default]"
COPY --from=denoland/deno:bin /deno /usr/local/bin/deno
WORKDIR /app
COPY server.js start.sh ./
RUN chmod +x start.sh
ENV PORT=8080 CACHE_DIR=/data
VOLUME /data
EXPOSE 8080
CMD ["./start.sh"]
