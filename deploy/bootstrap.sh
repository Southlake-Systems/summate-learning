#!/usr/bin/env bash
# Bootstrap a fresh Ubuntu LTS VPS (AWS Lightsail) for Summate Learning.
# Run once on the VPS (as root, or a sudo user):
#   sudo bash /tmp/bootstrap.sh
#
# What it does (idempotent):
#   - installs Docker Engine + Compose v2 plugin (if missing) and AWS CLI
#   - replaces disk swap with zram (compressed RAM swap: deploy-time tmpfs
#     secret files can never page to unencrypted disk)
#   - stops a host nginx/apache holding 80/443 (Caddy owns them in compose)
#   - opens 22/80/443 via ufw (the Lightsail console firewall must allow them too)
#   - creates /opt/summate and /var/backups/summate owned by the deploy
#     (SSH/CI) user
#   - keeps /dev/shm secret files alive across SSH logouts
#   - optional `docker login ghcr.io` for private packages
#
# What it does NOT do:
#   - no git clone, no app source on the server
#   - no secrets on disk (CI renders secret files into /dev/shm tmpfs on every
#     deploy; RAM only, cleared on reboot — re-run 'Deploy config' after one)
set -euo pipefail

DEPLOY_DIR="${DEPLOY_DIR:-/opt/summate}"

if [ "$(id -u)" -eq 0 ]; then
  SUDO=""
  TARGET_USER="${DEPLOY_USER:-${SUDO_USER:-root}}"
else
  if ! command -v sudo >/dev/null 2>&1; then
    echo "Run as root or install sudo." >&2
    exit 1
  fi
  SUDO="sudo"
  TARGET_USER="${DEPLOY_USER:-${SUDO_USER:-$(whoami)}}"
fi

echo "==> Summate Learning bootstrap (deploy dir: $DEPLOY_DIR, deploy user: $TARGET_USER)"

# --- Docker ---------------------------------------------------------------
if command -v docker >/dev/null 2>&1 && docker compose version >/dev/null 2>&1; then
  echo "Docker + compose plugin already installed, skipping."
else
  echo "==> Installing Docker Engine + Compose plugin"
  $SUDO apt-get update
  $SUDO apt-get install -y ca-certificates curl gnupg
  $SUDO install -m 0755 -d /etc/apt/keyrings
  if [ ! -f /etc/apt/keyrings/docker.gpg ]; then
    curl -fsSL https://download.docker.com/linux/ubuntu/gpg | $SUDO gpg --dearmor -o /etc/apt/keyrings/docker.gpg
    $SUDO chmod a+r /etc/apt/keyrings/docker.gpg
  fi
  ARCH="$(dpkg --print-architecture)"
  CODENAME="$(. /etc/os-release && echo "${UBUNTU_CODENAME:-$VERSION_CODENAME}")"
  echo "deb [arch=$ARCH signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu $CODENAME stable" | \
    $SUDO tee /etc/apt/sources.list.d/docker.list > /dev/null
  $SUDO apt-get update
  $SUDO apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
fi
$SUDO systemctl enable --now docker
if id "$TARGET_USER" >/dev/null 2>&1; then
  $SUDO usermod -aG docker "$TARGET_USER" || true
fi
docker compose version

# --- AWS CLI (nightly database backups to S3) --------------------------------
if ! command -v aws >/dev/null 2>&1; then
  echo "==> Installing AWS CLI"
  # Ubuntu 24.04 has no awscli apt package; use AWS's own installer.
  $SUDO apt-get update
  $SUDO apt-get install -y curl unzip
  AWS_TMP="$(mktemp -d)"
  curl -fsSL "https://awscli.amazonaws.com/awscli-exe-linux-$(uname -m).zip" -o "$AWS_TMP/awscliv2.zip"
  unzip -q "$AWS_TMP/awscliv2.zip" -d "$AWS_TMP"
  $SUDO "$AWS_TMP/aws/install" --update
  rm -rf "$AWS_TMP"
fi
aws --version

# --- Swap (zram: compressed RAM, never touches disk) -------------------------
# Deploy-time secret files live in /dev/shm; disk swap could page them out to
# unencrypted storage. zram keeps swap in RAM.
if swapon --show | grep -q zram; then
  echo "zram swap already active, skipping."
else
  echo "==> Replacing disk swap with zram (50% of RAM, zstd)"
  if swapon --show | grep -q '/swapfile'; then
    $SUDO swapoff /swapfile
  fi
  $SUDO sed -i '\|^/swapfile |d' /etc/fstab
  $SUDO rm -f /swapfile
  $SUDO apt-get install -y zram-tools
  printf 'ALGO=zstd\nPERCENT=50\n' | $SUDO tee /etc/default/zramswap > /dev/null
  $SUDO systemctl enable --now zramswap.service
  $SUDO systemctl restart zramswap.service
fi
swapon --show || true
free -h || true

# --- tmpfs secret files ------------------------------------------------------
# CI renders secret files into /dev/shm at stable content-hashed paths; the
# containers bind-mount them, so nothing may delete them while in use. They
# are RAM-only (tmpfs) and clear on reboot. No sweep timer: deleting a mounted
# secret file breaks the container on its next restart.
#
# CI scp's them as $TARGET_USER, and systemd-logind's default RemoveIPC=yes
# deletes a user's /dev/shm files when their last session closes (i.e. right
# after every deploy). Turn that off and keep the user lingering.
echo "==> Keeping $TARGET_USER's /dev/shm files across logouts"
$SUDO install -d /etc/systemd/logind.conf.d
printf '[Login]\nRemoveIPC=no\n' | $SUDO tee /etc/systemd/logind.conf.d/summate-keep-shm.conf > /dev/null
$SUDO loginctl enable-linger "$TARGET_USER"

# --- Free ports 80/443 for Caddy -------------------------------------------
for svc in nginx apache2; do
  if systemctl is-active --quiet "$svc" 2>/dev/null; then
    echo "==> Stopping and disabling host $svc (Caddy in compose owns 80/443)"
    $SUDO systemctl disable --now "$svc"
  fi
done

# --- Firewall ---------------------------------------------------------------
echo "==> Configuring ufw (22/80/443)"
$SUDO apt-get install -y ufw
$SUDO ufw allow OpenSSH
$SUDO ufw allow 80/tcp
$SUDO ufw allow 443/tcp
$SUDO ufw allow 443/udp
$SUDO ufw --force enable
$SUDO ufw status verbose || true

# --- Deploy dir (config only, no git) ----------------------------------------
echo "==> Creating $DEPLOY_DIR"
$SUDO mkdir -p "$DEPLOY_DIR"
if id "$TARGET_USER" >/dev/null 2>&1; then
  $SUDO chown -R "$TARGET_USER":"$TARGET_USER" "$DEPLOY_DIR"
  $SUDO chmod 755 "$DEPLOY_DIR"
fi

# --- Backup dir (deploy/backup.sh runs as the deploy user) --------------------
$SUDO install -d -m 700 -o "$TARGET_USER" -g "$TARGET_USER" /var/backups/summate

# --- GHCR login (only needed while packages are private) ---------------------
if [ "${GHCR_LOGIN:-true}" = "true" ]; then
  echo "==> GHCR login (skip with Ctrl-C if images are public)"
  if [ -n "${GHCR_PULL_TOKEN:-}" ]; then
    printf '%s' "$GHCR_PULL_TOKEN" | docker login ghcr.io -u "${GHCR_PULL_USER:-x-access-token}" --password-stdin
  else
    docker login ghcr.io || true
  fi
fi

cat <<EOF

Done. Next steps (see deploy/README.md):
  1. Lightsail console -> Networking: attach a static IP and allow 80/443 (TCP)
     plus 443 (UDP) in the instance firewall.
  2. Cloudflare: summatelearning.com zone active, proxied A records for @, www
     and cms -> the static IP; SSL/TLS mode Full (Strict).
  3. GitHub repo -> Settings -> Environments -> 'Production': add the secrets
     and variables listed in deploy/.env.example.
  4. Schedule nightly backups: install deploy/systemd/summate-backup.* and
     put the backup IAM user's credentials in ~/.aws/credentials.
  5. Run the 'Deploy config' workflow (or push to main). CI rsyncs deploy/ to
     $DEPLOY_DIR, renders secret files into /dev/shm (tmpfs), and runs
     'docker compose pull && up -d'. No git clone, no .env on disk.
EOF
