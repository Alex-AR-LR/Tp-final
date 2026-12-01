#!/bin/sh
# Al iniciar el contenedor: aplica las migraciones pendientes, crea el
# administrador y los datos de ejemplo (el seed es idempotente) y levanta la app.
set -e

echo "→ Aplicando migraciones…"
npx prisma migrate deploy

echo "→ Ejecutando seed…"
npx prisma db seed

echo "→ Iniciando aplicación…"
exec npx next start -p "${PORT:-3000}"
