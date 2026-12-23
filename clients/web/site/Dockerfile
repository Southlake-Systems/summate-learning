# syntax=docker/dockerfile:1

# ---- Build stage: Next.js standalone build ----
# The content API must be reachable while building: pages and metadata are
# statically generated from CMS content.
FROM node:22-slim AS build

WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

COPY . .

ARG INTERNAL_API_BASE=http://backend:8000
ARG NEXT_PUBLIC_GA_ID=
ARG NEXT_PUBLIC_META_PIXEL_ID=
ENV INTERNAL_API_BASE=$INTERNAL_API_BASE \
    NEXT_PUBLIC_GA_ID=$NEXT_PUBLIC_GA_ID \
    NEXT_PUBLIC_META_PIXEL_ID=$NEXT_PUBLIC_META_PIXEL_ID \
    NEXT_TELEMETRY_DISABLED=1
RUN npm run build

# ---- Runtime stage ----
FROM node:22-slim AS runtime

RUN groupadd --system nodeapp \
    && useradd --system --gid nodeapp --home-dir /app nodeapp

ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0

WORKDIR /app
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
COPY --from=build /app/public ./public
COPY --from=build /app/data ./data
COPY docker/entrypoint-secret-shim /usr/local/bin/entrypoint-secret-shim
RUN chmod 0755 /usr/local/bin/entrypoint-secret-shim \
    && chown -R nodeapp:nodeapp /app

USER nodeapp
EXPOSE 3000
ENTRYPOINT ["/usr/local/bin/entrypoint-secret-shim"]
CMD ["node", "server.js"]
