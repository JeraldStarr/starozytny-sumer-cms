# Stage 1: Build
FROM node:24-bookworm-slim AS build

WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends \
    python3 \
    make \
    g++ \
    && rm -rf /var/lib/apt/lists/*

COPY package.json package-lock.json ./

RUN npm ci

COPY . .

ENV NODE_ENV=production

RUN npm run build
RUN npm prune --omit=dev


# Stage 2: Runtime
FROM node:24-bookworm-slim AS runtime

WORKDIR /app

ENV NODE_ENV=production \
    HOST=0.0.0.0 \
    PORT=1337 \
    SEED_HOME=false \
    SEED_UR=false

COPY --from=build --chown=node:node /app /app

# Keep static assets outside the mounted public volume
RUN mkdir -p /app/public-static \
    && cp -a /app/public/. /app/public-static/ \
    && rm -rf /app/public-static/uploads \
    && mkdir -p /app/public/uploads /app/database/migrations \
    && chown node:node /app \
    && chown -R node:node /app/public /app/public-static /app/database

COPY --chmod=755 docker-entrypoint.sh /usr/local/bin/strapi-entrypoint.sh

USER node

EXPOSE 1337

ENTRYPOINT ["/usr/local/bin/strapi-entrypoint.sh"]

CMD ["npm", "run", "start"]
