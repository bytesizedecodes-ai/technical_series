#!/bin/bash
# Episode 2 lab: openness is inspectable; the design being public does not open the lock.
# Runs in an empty directory. No network. The only input is local files.
set -u
cd "$(dirname "$0")"

echo '$ openssl version'
openssl version
echo "[exit $?]"
echo
echo '$ pdfinfo ../FIPS-197-upd1.pdf | egrep "Title|Author|CreationDate|Pages"'
pdfinfo ../FIPS-197-upd1.pdf | egrep 'Title|Author|CreationDate|Pages'
echo "[exit ${PIPESTATUS[0]:-$?}]"
echo
echo '$ shasum -a 256 ../FIPS-197-upd1.pdf'
shasum -a 256 ../FIPS-197-upd1.pdf
echo "[exit $?]"
echo
echo '$ wc -c -l ../FIPS-197-upd1.pdf'
wc -c -l ../FIPS-197-upd1.pdf
echo "[exit $?]"
echo
echo '$ pdftotext -f 4 -l 4 ../FIPS-197-upd1.pdf - | head -12'
pdftotext -f 4 -l 4 ../FIPS-197-upd1.pdf - | head -12
echo "[exit ${PIPESTATUS[0]:-$?}]"
echo
echo '$ printf "Meet me at the fountain.\n" > note.txt'
printf "Meet me at the fountain.\n" > note.txt
echo "[exit $?]"
echo
echo '$ openssl enc -aes-256-cbc -pbkdf2 -salt -in note.txt -out note.enc -pass pass:paper-tiger-42'
openssl enc -aes-256-cbc -pbkdf2 -salt -in note.txt -out note.enc -pass pass:paper-tiger-42
echo "[exit $?]"
echo
echo '$ openssl enc -d -aes-256-cbc -pbkdf2 -in note.enc -out note.dec -pass pass:paper-tiger-42'
openssl enc -d -aes-256-cbc -pbkdf2 -in note.enc -out note.dec -pass pass:paper-tiger-42
echo "[exit $?]"
echo
echo '$ cmp note.txt note.dec && echo identical'
cmp note.txt note.dec && echo identical
echo "[exit $?]"
echo
echo '$ grep -c Rijndael ../FIPS-197-upd1.pdf'
grep -c Rijndael ../FIPS-197-upd1.pdf; echo "[grep exit $? (1 = no match, expected: the PDF is compressed)]"
echo
echo '$ openssl list -cipher-commands | tr " " "\n" | grep -i aes'
openssl list -cipher-commands | tr ' ' '\n' | grep -i aes
echo "[exit $?]"
echo
echo '$ openssl enc -aes-256-cbc -pbkdf2 -salt -in note.txt -out note-again.enc -pass pass:paper-tiger-42'
openssl enc -aes-256-cbc -pbkdf2 -salt -in note.txt -out note-again.enc -pass pass:paper-tiger-42
echo "[exit $?]"
echo
echo '$ cmp -l note.enc note-again.enc | wc -l'
cmp -l note.enc note-again.enc | wc -l
echo "[exit $?]"
