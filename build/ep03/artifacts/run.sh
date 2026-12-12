#!/bin/bash
# The one experiment of ep03: a sentence in a text file, encrypted with one OpenSSL command and read back.
# Every command is written to transcript.txt with its output and exit code; the files it makes stay here.
# The scenes copy from these files and never retype them.
set -u
cd "$(dirname "$0")"
OUT=transcript.txt
: > "$OUT"

run() {
  printf '\n$ %s\n' "$1" >> "$OUT"
  bash -c "$1" >> "$OUT" 2>&1
  printf '[exit %d]\n' "$?" >> "$OUT"
}

run 'openssl version'
run 'xxd -v 2>&1 | head -1'
run 'uname -srm'
run 'date -u'
run 'printf "Meet me at the fountain.\n" > note.txt'
run 'cat note.txt'
run 'wc -c note.txt'
run 'xxd note.txt'

run 'openssl enc -aes-256-cbc -pbkdf2 -salt -in note.txt -out note.enc -pass pass:paper-tiger-42'
run 'wc -c note.txt note.enc'
run 'xxd note.enc'
run 'head -c 8 note.enc; echo'
run 'strings note.enc'
run 'grep -c fountain note.enc'

# The wrong secret phrase: one character different.
run 'openssl enc -d -aes-256-cbc -pbkdf2 -in note.enc -out wrong.dec -pass pass:paper-tiger-43'
run 'wc -c wrong.dec'
run 'xxd wrong.dec'

# The right secret phrase.
run 'openssl enc -d -aes-256-cbc -pbkdf2 -in note.enc -out note.dec -pass pass:paper-tiger-42'
run 'cat note.dec'
run 'cmp note.txt note.dec && echo identical'

# The same sentence with a different secret phrase.
run 'openssl enc -aes-256-cbc -pbkdf2 -salt -in note.txt -out note-second.enc -pass pass:summer-rain-90'
run 'wc -c note-second.enc'
run 'xxd note-second.enc'
run 'cmp -l note.enc note-second.enc | wc -l'

# The same secret phrase a second time: is the locked file the same?
run 'openssl enc -aes-256-cbc -pbkdf2 -salt -in note.txt -out note-again.enc -pass pass:paper-tiger-42'
run 'wc -c note-again.enc'
run 'xxd note-again.enc'
run 'cmp -l note.enc note-again.enc | wc -l'

# A changed encrypted file: does the command notice?
run 'cp note.enc changed.enc'
run 'printf "\x00" | dd of=changed.enc bs=1 seek=20 conv=notrunc status=none'
run 'openssl enc -d -aes-256-cbc -pbkdf2 -in changed.enc -out changed.dec -pass pass:paper-tiger-42'
run 'xxd changed.dec'
run 'tail -c 9 changed.dec'
run 'cmp note.txt changed.dec && echo identical'
