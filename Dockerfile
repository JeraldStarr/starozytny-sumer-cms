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


FROM node:24-bookworm-slim AS runtime

WORKDIR /app

ENV NODE_ENV=production \
    HOST=0.0.0.0 \
    PORT=1337 \
    SEED_HOME=false

COPY --from=build --chown=node:node /app /app

RUN mkdir -p /app/public/uploads \
    && chown node:node /app/public/uploads

USER node

EXPOSE 1337

CMD ["npm", "run", "start"]