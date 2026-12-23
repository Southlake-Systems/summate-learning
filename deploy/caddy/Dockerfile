# Caddy wrapper that provisions a Cloudflare Origin CA certificate on first
# boot (entrypoint.sh), then runs Caddy. Cloudflare terminates TLS in Full
# (Strict) mode, so the origin must present a cert Cloudflare trusts.
#
# Privileges: the provisioning step runs as root (writes the origin cert
# volume, needs openssl/curl), then drops to the unprivileged caddy user via
# su-exec before starting the server. Compose grants only the capabilities
# that survive the drop (see deploy/docker-compose.yml).

FROM caddy:2-alpine

RUN apk add --no-cache curl jq openssl ca-certificates su-exec \
    && addgroup -S caddy \
    && adduser -S -D -H -G caddy caddy

COPY entrypoint.sh /usr/local/bin/caddy-entrypoint.sh
RUN chmod +x /usr/local/bin/caddy-entrypoint.sh \
    && mkdir -p /etc/caddy/origin /data /config \
    && chown caddy:caddy /etc/caddy/origin /data /config

EXPOSE 80 443

CMD ["/usr/local/bin/caddy-entrypoint.sh"]
