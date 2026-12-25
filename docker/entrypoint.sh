#!/bin/sh
set -eu

PORT="${PORT:-80}"

# Auto-use Render's external HTTPS URL if APP_URL is not explicitly set
if [ -z "${APP_URL:-}" ] && [ -n "${RENDER_EXTERNAL_URL:-}" ]; then
    export APP_URL="${RENDER_EXTERNAL_URL}"
fi

# Configure Apache to listen on the platform-assigned PORT (Render defaults to 10000)
sed -ri "s/^Listen .*/Listen ${PORT}/" /etc/apache2/ports.conf
sed -ri "s/<VirtualHost \*:[0-9]+>/<VirtualHost *:${PORT}>/" /etc/apache2/sites-available/000-default.conf

# Ensure Laravel runtime directories exist (safe even when a persistent volume is mounted)
mkdir -p \
    /var/www/html/storage/app/private/connection-health \
    /var/www/html/storage/app/public \
    /var/www/html/storage/framework/cache/data \
    /var/www/html/storage/framework/sessions \
    /var/www/html/storage/framework/views \
    /var/www/html/storage/logs \
    /var/www/html/bootstrap/cache

SETTINGS_PATH="${RESEARCH_SETTINGS_FILE:-/var/www/html/storage/app/research-settings.json}"
mkdir -p "$(dirname "${SETTINGS_PATH}")"

if [ -n "${RESEARCH_CONNECTION_METADATA_DIR:-}" ]; then
    mkdir -p "${RESEARCH_CONNECTION_METADATA_DIR}"
    chown -R www-data:www-data "${RESEARCH_CONNECTION_METADATA_DIR}"
fi

# Seed research-settings.json on cold start (useful on Render Free ephemeral disk)
# Never overwrites an existing file (safe with Persistent Disk)
if [ ! -f "${SETTINGS_PATH}" ]; then
    if [ -f /etc/secrets/research-settings.json ]; then
        cp /etc/secrets/research-settings.json "${SETTINGS_PATH}"
        chmod 600 "${SETTINGS_PATH}"
        echo "Seeded settings from Render Secret File (/etc/secrets/research-settings.json)."
    elif [ -n "${RESEARCH_SETTINGS_JSON_BASE64:-}" ]; then
        printf '%s' "${RESEARCH_SETTINGS_JSON_BASE64}" | base64 -d > "${SETTINGS_PATH}"
        chmod 600 "${SETTINGS_PATH}"
        echo "Seeded settings from RESEARCH_SETTINGS_JSON_BASE64."
    elif [ "${RESEARCH_DEMO_MODE:-false}" = "true" ] && [ -f /var/www/html/docker/demo-settings.json ]; then
        cp /var/www/html/docker/demo-settings.json "${SETTINGS_PATH}"
        chmod 600 "${SETTINGS_PATH}"
        echo "Seeded mock demo settings from docker/demo-settings.json."
    fi
fi

chown -R www-data:www-data /var/www/html/storage /var/www/html/bootstrap/cache "$(dirname "${SETTINGS_PATH}")"
chmod -R 775 /var/www/html/storage /var/www/html/bootstrap/cache
if [ -f "${SETTINGS_PATH}" ]; then
    chmod 600 "${SETTINGS_PATH}"
fi

if [ -z "${APP_KEY:-}" ] && [ ! -f /var/www/html/.env ]; then
    echo "ERROR: APP_KEY is not set. Generate one with 'php artisan key:generate --show' and add it to Render Environment Variables." >&2
    exit 1
fi

# Refresh framework caches with live runtime environment variables
php /var/www/html/artisan optimize:clear --no-interaction
php /var/www/html/artisan config:cache --no-interaction
php /var/www/html/artisan route:cache --no-interaction
php /var/www/html/artisan view:cache --no-interaction

chown -R www-data:www-data /var/www/html/storage /var/www/html/bootstrap/cache

exec apache2-foreground
