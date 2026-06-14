#!/usr/bin/env bash
# Deploy directory hub + maestrosOdyssey + envDyst + crocheter + rpg to
# root@157.230.130.12 with HTTPS (self-signed) per port.
#
# Maestro's Odyssey runs serve.py (LLM proxy) instead of the generic static
# server. Pass the Anthropic key via env:
#   ANTHROPIC_API_KEY=sk-ant-... ./deploy-kids-sites.sh
set -euo pipefail

HOST="${1:-root@157.230.130.12}"
REMOTE_BASE="${2:-kids-sites}"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT="$(cd "$SCRIPT_DIR/../.." && pwd)"

HUB_PORT="${HUB_PORT:-8070}"
MAESTROS_PORT="${MAESTROS_PORT:-8071}"
ENVDYST_PORT="${ENVDYST_PORT:-8072}"
CROCHETER_PORT="${CROCHETER_PORT:-8073}"
RPG_PORT="${RPG_PORT:-8074}"

if [[ -z "${ANTHROPIC_API_KEY:-}" ]]; then
  echo "Warning: ANTHROPIC_API_KEY not set — Maestro's Odyssey LLM features will be disabled on the server."
fi

echo "Syncing static sites to $HOST:~/$REMOTE_BASE/ ..."
ssh "$HOST" "mkdir -p ~/$REMOTE_BASE/ssl ~/$REMOTE_BASE/hub ~/$REMOTE_BASE/maestros ~/$REMOTE_BASE/envdyst ~/$REMOTE_BASE/crocheter ~/$REMOTE_BASE/rpg"

rsync -avz "$ROOT/top/_shared/serve_static_https.py" "$HOST:~/$REMOTE_BASE/"
rsync -avz "$ROOT/maestrosOdyssey/serve.py"          "$HOST:~/$REMOTE_BASE/"
rsync -avz "$ROOT/top/directory/www/"                 "$HOST:~/$REMOTE_BASE/hub/"
rsync -avz "$ROOT/maestrosOdyssey/www/"               "$HOST:~/$REMOTE_BASE/maestros/"
rsync -avz "$ROOT/envDyst/www/"                       "$HOST:~/$REMOTE_BASE/envdyst/"
rsync -avz "$ROOT/crocheter/www/"                     "$HOST:~/$REMOTE_BASE/crocheter/"
rsync -avz "$ROOT/rpg/www/"                           "$HOST:~/$REMOTE_BASE/rpg/"

echo "Installing TLS certs (if missing) and starting servers..."
ssh "$HOST" \
  REMOTE_BASE="$REMOTE_BASE" \
  HUB_PORT="$HUB_PORT" \
  MAESTROS_PORT="$MAESTROS_PORT" \
  ENVDYST_PORT="$ENVDYST_PORT" \
  CROCHETER_PORT="$CROCHETER_PORT" \
  RPG_PORT="$RPG_PORT" \
  ANTHROPIC_API_KEY="${ANTHROPIC_API_KEY:-}" \
  'bash -s' << 'REMOTE'
set -e
BASE="$HOME/$REMOTE_BASE"
SSL="$BASE/ssl"
mkdir -p "$SSL"
if [[ ! -f "$SSL/key.pem" || ! -f "$SSL/cert.pem" ]]; then
  openssl req -x509 -newkey rsa:2048 \
    -keyout "$SSL/key.pem" -out "$SSL/cert.pem" \
    -days 825 -nodes \
    -subj "/CN=157.230.130.12" 2>/dev/null
fi
STATIC_PY="$BASE/serve_static_https.py"
MAESTROS_PY="$BASE/serve.py"
KEY="$SSL/key.pem"
CERT="$SSL/cert.pem"

# Kill old processes
pkill -f "serve_static_https.py $HUB_PORT "      2>/dev/null || true
pkill -f "serve_static_https.py $ENVDYST_PORT "   2>/dev/null || true
pkill -f "serve_static_https.py $CROCHETER_PORT " 2>/dev/null || true
pkill -f "serve_static_https.py $RPG_PORT "       2>/dev/null || true
pkill -f "serve.py $MAESTROS_PORT"               2>/dev/null || true
sleep 0.6

# Static sites
nohup python3 "$STATIC_PY" "$HUB_PORT"       "$BASE/hub"      "$KEY" "$CERT" </dev/null >"/tmp/kids-site-${HUB_PORT}.log"       2>&1 &
nohup python3 "$STATIC_PY" "$ENVDYST_PORT"   "$BASE/envdyst"  "$KEY" "$CERT" </dev/null >"/tmp/kids-site-${ENVDYST_PORT}.log"   2>&1 &
nohup python3 "$STATIC_PY" "$CROCHETER_PORT" "$BASE/crocheter" "$KEY" "$CERT" </dev/null >"/tmp/kids-site-${CROCHETER_PORT}.log" 2>&1 &
nohup python3 "$STATIC_PY" "$RPG_PORT"       "$BASE/rpg"      "$KEY" "$CERT" </dev/null >"/tmp/kids-site-${RPG_PORT}.log"       2>&1 &
echo "Started hub on port $HUB_PORT"
echo "Started envDyst on port $ENVDYST_PORT"
echo "Started crocheter on port $CROCHETER_PORT"
echo "Started rpg on port $RPG_PORT"

# Maestro's Odyssey — LLM proxy server
ANTHROPIC_API_KEY="$ANTHROPIC_API_KEY" \
  nohup python3 "$MAESTROS_PY" "$MAESTROS_PORT" "$KEY" "$CERT" "$BASE/maestros" \
  </dev/null >"/tmp/kids-site-${MAESTROS_PORT}.log" 2>&1 &
echo "Started maestrosOdyssey (LLM proxy) on port $MAESTROS_PORT"

sleep 1
for port in "$HUB_PORT" "$MAESTROS_PORT" "$ENVDYST_PORT" "$CROCHETER_PORT" "$RPG_PORT"; do
  curl -sk -o /dev/null -w "port ${port}: %{http_code}\n" "https://127.0.0.1:${port}/" || true
done
REMOTE

echo ""
echo "Done."
echo "Hub:               https://157.230.130.12:${HUB_PORT}/"
echo "Maestro's Odyssey: https://157.230.130.12:${MAESTROS_PORT}/"
echo "envDyst:           https://157.230.130.12:${ENVDYST_PORT}/"
echo "crocheter:         https://157.230.130.12:${CROCHETER_PORT}/"
echo "RPG:               https://157.230.130.12:${RPG_PORT}/"
