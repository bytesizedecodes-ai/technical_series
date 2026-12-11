// Course 1 · Episode 0 — the bytes the scenes put on screen.
//
// Copied verbatim from the wiretap logs that build/ep05/artifacts/lab/run.sh recorded on 2026-12-11
// (wiretap-plain.log and wiretap-secure.log). Each line is one line of the relay's dump: the offset,
// the bytes, and the same bytes with everything unprintable shown as a dot. The secure lines differ on
// every run of the lab; these are the run whose transcript is kept beside it.
export type WireLine = { offset: string; hex: string; text: string };

/** The whole login as the plain line carried it: 187 bytes, the password in plain letters at the end. */
export const PLAIN_REQUEST: WireLine[] = [
  { offset: "000000", hex: "50 4f 53 54 20 2f 6c 6f 67 69 6e 20 48 54 54 50", text: "POST /login HTTP"},
  { offset: "000010", hex: "2f 31 2e 31 0d 0a 48 6f 73 74 3a 20 31 32 37 2e", text: "/1.1..Host: 127."},
  { offset: "000020", hex: "30 2e 30 2e 31 3a 38 30 38 30 0d 0a 55 73 65 72", text: "0.0.1:8080..User"},
  { offset: "000030", hex: "2d 41 67 65 6e 74 3a 20 63 75 72 6c 2f 38 2e 37", text: "-Agent: curl/8.7"},
  { offset: "000040", hex: "2e 31 0d 0a 41 63 63 65 70 74 3a 20 2a 2f 2a 0d", text: ".1..Accept: */*."},
  { offset: "000050", hex: "0a 43 6f 6e 74 65 6e 74 2d 4c 65 6e 67 74 68 3a", text: ".Content-Length:"},
  { offset: "000060", hex: "20 33 35 0d 0a 43 6f 6e 74 65 6e 74 2d 54 79 70", text: " 35..Content-Typ"},
  { offset: "000070", hex: "65 3a 20 61 70 70 6c 69 63 61 74 69 6f 6e 2f 78", text: "e: application/x"},
  { offset: "000080", hex: "2d 77 77 77 2d 66 6f 72 6d 2d 75 72 6c 65 6e 63", text: "-www-form-urlenc"},
  { offset: "000090", hex: "6f 64 65 64 0d 0a 0d 0a 75 73 65 72 3d 61 73 68", text: "oded....user=ash"},
  { offset: "0000a0", hex: "61 26 70 61 73 73 77 6f 72 64 3d 72 69 76 65 72", text: "a&password=river"},
  { offset: "0000b0", hex: "2d 6c 61 6e 74 65 72 6e 2d 37 37", text: "-lantern-77"},
];

/** Where the username and the password sit in the printable column of the plain request. */
export const PLAIN_MARKS: Record<string, [number, number]> = { "000090": [8, 16], "0000a0": [0, 16], "0000b0": [0, 11] };

/** The first bytes the secure line carried: the hello, sent before anything is scrambled. */
export const SECURE_HELLO: WireLine[] = [
  { offset: "000000", hex: "16 03 01 01 28 01 00 01 24 03 03 76 d8 56 1e de", text: "....(...$..v.V.."},
  { offset: "000010", hex: "01 c0 43 04 f9 67 e6 c9 60 c5 8e 86 2c 81 01 c5", text: "..C..g..`...,..."},
  { offset: "000020", hex: "d8 8d 1c 91 e6 3a ee 9d c9 9d 6c 20 7a 4e 81 0e", text: ".....:....l zN.."},
  { offset: "000030", hex: "1c 3e d3 d7 2b 68 33 24 7b ac 29 23 5a 77 a4 52", text: ".>..+h3${.)#Zw.R"},
];

/** The same login on the secure line: one block of 209 bytes, starting 17 03 03. */
export const SECURE_BLOCK: WireLine[] = [
  { offset: "000000", hex: "17 03 03 00 cc 4d 4a f7 a0 29 d4 9c 02 0e 04 2f", text: ".....MJ..)...../"},
  { offset: "000010", hex: "d7 79 06 07 85 5b b7 fe 4c a4 a5 ea b7 22 6a 10", text: ".y...[..L....\"j."},
  { offset: "000020", hex: "a8 60 93 61 a6 c8 d4 43 4a 75 85 bd 57 93 94 69", text: ".`.a...CJu..W..i"},
  { offset: "000030", hex: "4d 9b 1a 66 d0 cc 83 c2 6c 85 89 23 3b 80 06 d6", text: "M..f....l..#;..."},
];

/** The first 16 lines of the lab's run.sh, exactly as the file begins (comments, the tool and port checks, the certificate). */
export const RUN_SCRIPT: string[] = [
  "#!/bin/sh",
  "# Course 1, Episode 0 — run the whole experiment yourself. Needs Node, curl and OpenSSL, nothing else.",
  "# Everything stays on 127.0.0.1 except two HEAD requests: one to a public storage bucket and one to a",
  "# public login page. It writes transcript.txt and the two wiretap logs beside itself.",
  "set -u",
  "cd \"$(dirname \"$0\")\"",
  "",
  "for tool in node curl openssl; do",
  "  command -v \"$tool\" >/dev/null 2>&1 || { echo \"need $tool\"; exit 1; }",
  "done",
  "for port in 8080 8081 8442 8443; do",
  "  if lsof -nP -iTCP:$port -sTCP:LISTEN >/dev/null 2>&1; then echo \"port $port is in use; close what holds it and run again.\"; exit 1; fi",
  "done",
  "",
  "# A certificate made for this run only, and thrown away with its key afterwards.",
  "TMP=$(mktemp -d)",
];
