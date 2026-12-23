#!/bin/sh
# Provision a Cloudflare Origin CA certificate (used under Full/Strict) if one
# is not already stored, then start Caddy.
set -eu

CERT_DIR="/etc/caddy/origin"
CERT_PATH="${CERT_DIR}/origin.pem"
KEY_PATH="${CERT_DIR}/origin.key"
CSR_PATH="${CERT_DIR}/origin.csr"

CADDY_CONFIG="${CADDY_CONFIG:-/etc/caddy/Caddyfile}"

# CF_API_TOKEN arrives as a Docker secret file in production; fall back to the
# plain env var for local/manual runs.
if [ -z "${CF_API_TOKEN:-}" ] && [ -f /run/secrets/cf_api_token ]; then
  CF_API_TOKEN="$(tr -d '\r\n' < /run/secrets/cf_api_token)"
  export CF_API_TOKEN
fi

# The cert and ACME volumes must be writable by the unprivileged caddy user we
# drop to before starting the server.
chown -R caddy:caddy /etc/caddy/origin /data /config 2>/dev/null || true

run_caddy() {
  exec su-exec caddy:caddy caddy run --config "${CADDY_CONFIG}" --adapter caddyfile
}

# Reuse an existing certificate+key if present (no re-issue on every boot).
if [ -f "${CERT_PATH}" ] && [ -f "${KEY_PATH}" ]; then
  run_caddy
fi

if [ -z "${CF_API_TOKEN:-}" ]; then
  echo "CF_API_TOKEN is required to generate a Cloudflare Origin CA cert" 1>&2
  exit 1
fi

if [ -z "${CF_ORIGIN_HOSTNAMES:-}" ]; then
  echo "CF_ORIGIN_HOSTNAMES is required (comma-separated, e.g. summatelearning.com,*.summatelearning.com)" 1>&2
  exit 1
fi

REQUEST_TYPE="${CF_ORIGIN_REQUEST_TYPE:-origin-rsa}"
VALIDITY_DAYS="${CF_ORIGIN_CERT_VALIDITY_DAYS:-5475}"

HOSTNAMES_JSON="$(printf '%s' "${CF_ORIGIN_HOSTNAMES}" | jq -R 'split(",") | map(gsub("^\\s+|\\s+$";"")) | map(select(length>0))')"
if [ "$(printf '%s' "${HOSTNAMES_JSON}" | jq 'length')" -eq 0 ]; then
  echo "CF_ORIGIN_HOSTNAMES parsed to an empty list" 1>&2
  exit 1
fi

mkdir -p "${CERT_DIR}"

case "${REQUEST_TYPE}" in
  origin-ecc)
    openssl ecparam -name prime256v1 -genkey -noout -out "${KEY_PATH}"
    openssl req -new -key "${KEY_PATH}" -out "${CSR_PATH}" -subj "/CN=$(printf '%s' "${HOSTNAMES_JSON}" | jq -r '.[0]')"
    ;;
  origin-rsa|*)
    openssl req -new -newkey rsa:2048 -nodes -keyout "${KEY_PATH}" -out "${CSR_PATH}" -subj "/CN=$(printf '%s' "${HOSTNAMES_JSON}" | jq -r '.[0]')"
    ;;
esac

chmod 600 "${KEY_PATH}"

CSR_VALUE="$(cat "${CSR_PATH}")"
PAYLOAD="$(jq -n \
  --arg csr "${CSR_VALUE}" \
  --argjson hostnames "${HOSTNAMES_JSON}" \
  --arg request_type "${REQUEST_TYPE}" \
  --arg validity "${VALIDITY_DAYS}" \
  '{csr:$csr, hostnames:$hostnames, requested_validity:($validity|tonumber), request_type:$request_type}')"

RESP="$(curl -sS -X POST "https://api.cloudflare.com/client/v4/certificates" \
  -H "Authorization: Bearer ${CF_API_TOKEN}" \
  -H "Content-Type: application/json" \
  --data "${PAYLOAD}")"

if ! printf '%s' "${RESP}" | jq -e '.success == true' >/dev/null; then
  echo "Failed to create Cloudflare Origin CA certificate:" 1>&2
  printf '%s' "${RESP}" | jq . 1>&2 || printf '%s' "${RESP}" 1>&2
  exit 1
fi

printf '%s' "${RESP}" | jq -r '.result.certificate' > "${CERT_PATH}"
chmod 600 "${CERT_PATH}"
rm -f "${CSR_PATH}"

run_caddy
