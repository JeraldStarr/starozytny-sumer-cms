#!/bin/sh

set -eu

echo "Synchronizing static public assets..."

mkdir -p /app/public/uploads

cp -a /app/public-static/. /app/public/

echo "Static public assets synchronized."

exec "$@"
