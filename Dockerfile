FROM node:24-bookworm-slim
ENV FFMPEG_BIN=/usr/bin/ffmpeg NODE_ENV=production
RUN apt-get update && apt-get install -y --no-install-recommends ffmpeg ca-certificates && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts --no-audit --no-fund
COPY *.mjs ./
RUN chmod 644 package.json *.mjs
USER node
RUN node --test && node --input-type=module -e "import './voice.mjs';import '@snazzah/davey';import 'opusscript'" && ffmpeg -version
CMD ["node","bot.mjs"]
