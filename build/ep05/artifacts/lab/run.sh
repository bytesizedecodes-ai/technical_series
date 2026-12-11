#!/bin/sh
# Course 1, Episode 0 — run the whole experiment yourself. Needs Node, curl and OpenSSL, nothing else.
# Everything stays on 127.0.0.1 except two HEAD requests: one to a public storage bucket and one to a
# public login page. It writes transcript.txt and the two wiretap logs beside itself.
set -u
cd "$(dirname "$0")"

for tool in node curl openssl; do
  command -v "$tool" >/dev/null 2>&1 || { echo "need $tool"; exit 1; }
done
for port in 8080 8081 8442 8443; do
  if lsof -nP -iTCP:$port -sTCP:LISTEN >/dev/null 2>&1; then echo "port $port is in use; close what holds it and run again."; exit 1; fi
done

# A certificate made for this run only, and thrown away with its key afterwards.
TMP=$(mktemp -d)
LOGIN=""; PLAIN=""; SECURE=""
trap 'kill $LOGIN $PLAIN $SECURE 2>/dev/null; rm -rf "$TMP"' EXIT
openssl req -x509 -newkey rsa:2048 -nodes -keyout "$TMP/key.pem" -out "$TMP/cert.pem" -days 2 -subj "/CN=localhost" -addext "subjectAltName=DNS:localhost,IP:127.0.0.1" >/dev/null 2>&1

node login-server.mjs "$TMP/cert.pem" "$TMP/key.pem" & LOGIN=$!
node relay.mjs 8080 8081 wiretap-plain.log & PLAIN=$!
node relay.mjs 8442 8443 wiretap-secure.log & SECURE=$!
sleep 1

step() { printf '\n$ %s\n' "$1"; }
{
  echo "# Course 1 · Episode 0 — transcript"
  echo "# recorded $(date -u '+%Y-%m-%d %H:%M UTC') on $(uname -srm) · node $(node --version) · $(openssl version) · $(curl --version | head -1)"

  step 'node login-server.mjs cert.pem key.pem        # the login page: http://127.0.0.1:8081 and https://127.0.0.1:8443'
  step 'node relay.mjs 8080 8081 wiretap-plain.log    # the wiretap in front of the plain address'
  step 'node relay.mjs 8442 8443 wiretap-secure.log   # the wiretap in front of the secure address'

  step "curl -s -d 'user=asha&password=river-lantern-77' http://127.0.0.1:8080/login"
  curl -s -d 'user=asha&password=river-lantern-77' http://127.0.0.1:8080/login
  sleep 0.5
  step "grep -c 'password=river-lantern-77' wiretap-plain.log"
  grep -c 'password=river-lantern-77' wiretap-plain.log

  step "curl -sk -d 'user=asha&password=river-lantern-77' https://127.0.0.1:8442/login"
  curl -sk -d 'user=asha&password=river-lantern-77' https://127.0.0.1:8442/login
  sleep 0.5
  step "grep -c 'password=river-lantern-77' wiretap-secure.log"
  grep -c 'password=river-lantern-77' wiretap-secure.log
  step "curl -skv https://127.0.0.1:8442/login -d 'user=asha&password=river-lantern-77' -o /dev/null 2>&1 | grep -i -E 'SSL connection|subject:|issuer:'"
  curl -skv https://127.0.0.1:8442/login -d 'user=asha&password=river-lantern-77' -o /dev/null 2>&1 | grep -i -E 'SSL connection|subject:|issuer:'

  step 'curl -sI https://s3.amazonaws.com/fast-ai-imageclas/imagenette2.tgz     # no account, no password'
  curl -sI --max-time 30 https://s3.amazonaws.com/fast-ai-imageclas/imagenette2.tgz

  step 'curl -sI https://github.com/login | grep -i -E "^(HTTP|strict-transport-security|server:)"'
  curl -sI --max-time 30 https://github.com/login | grep -i -E '^(HTTP|strict-transport-security|server:)'
  step 'curl -sI http://github.com/login | grep -i -E "^(HTTP|location)"'
  curl -sI --max-time 30 http://github.com/login | grep -i -E '^(HTTP|location)'
} > transcript.txt 2>&1

echo "wrote transcript.txt ($(wc -c < transcript.txt | tr -d ' ') bytes), wiretap-plain.log, wiretap-secure.log"
