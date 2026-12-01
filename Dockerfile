# Imagen de producción del Sistema de Gestión de Presupuestos.
# Uso: docker compose -f docker-compose.prod.yml up --build

# ---------- 1) Dependencias + build ----------
FROM node:24-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts

COPY . .
RUN npx prisma generate && npm run build

# ---------- 2) Imagen final ----------
FROM node:24-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000

# Se copian las dependencias completas porque al iniciar se ejecutan
# `prisma migrate deploy` y el seed (necesitan prisma CLI y tsx).
COPY --from=build /app/package.json /app/package-lock.json ./
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/.next ./.next
COPY --from=build /app/public ./public
COPY --from=build /app/next.config.ts /app/prisma.config.ts ./
COPY --from=build /app/prisma ./prisma
COPY --from=build /app/src/generated ./src/generated
COPY docker/entrypoint.sh /usr/local/bin/entrypoint.sh

RUN chmod +x /usr/local/bin/entrypoint.sh && chown -R node:node /app
USER node

EXPOSE 3000
ENTRYPOINT ["entrypoint.sh"]
