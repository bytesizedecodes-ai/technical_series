#!/bin/sh
# The whole lab, in order: the plain login, the secure login, the bucket.
# Every artifact is recorded verbatim; the record is transcript.txt.
set -e
cd "$(dirname "$0")"
echo "== ep05 lab run: $(date '+%Y-%m-%d %H:%M:%S %Z') =="
node --version
openssl version
rm -f wiretap-plain.log wiretap-secure.log attacker-log.txt wiretap-plain.raw wiretap-secure.raw
echo
echo "== step 1: the certificate for the secure server (self-signed, local only)"
openssl req -x509 -newkey rsa:2048 -nodes -keyout key.pem -out cert.pem -days 2 -subj "/CN=127.0.0.1" 2>/dev/null
ls -la cert.pem key.pem
echo
echo "== step 2: the plain run"
node server.mjs 8080 &
SERVER=$!
sleep 1
node tap.mjs 8000 8080 wiretap-plain.log &
TAP=$!
sleep 1
echo "-- the visitor logs in (plain line, through the wiretap)"
curl -s -X POST --data "user=asha&password=river-lantern-77" http://127.0.0.1:8000/login | head -c 120
echo
kill $TAP $SERVER 2>/dev/null
sleep 0.5
echo
echo "-- what the wiretap recorded (plain run)"
cat wiretap-plain.log
echo
echo "== step 3: the secure run"
node server.mjs --tls 8443 &
SERVER2=$!
sleep 1
node tap.mjs 8010 8443 wiretap-secure.log &
TAP2=$!
sleep 1
echo "-- the same login, secure line, through the wiretap"
curl -sk -X POST --data "user=asha&password=river-lantern-77" https://127.0.0.1:8010/login | head -c 120
echo
kill $TAP2 $SERVER2 2>/dev/null
sleep 0.5
echo
echo "-- what the wiretap recorded (secure run)"
cat wiretap-secure.log
echo
echo "== step 4: the bucket"
node bucket.mjs 9000 &
BUCKET=$!
sleep 1
echo "-- the attacker reads the bucket: no password, no login, just the address"
node attacker.mjs | tee attacker-log.txt
kill $BUCKET 2>/dev/null
echo
echo "== end of run =="
