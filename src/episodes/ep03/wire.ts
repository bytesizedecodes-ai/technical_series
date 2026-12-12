// Course 1 · Episode 1 — the commands, outputs, bytes and quotations the scenes put on screen.
//
// Written by build/ep03/artifacts/make-wire.mjs, never by hand, and proved there against
// build/ep03/artifacts/transcript.txt (the run of 2026-12-12), the files that run left beside it, the
// passages cut from the fetched pages (excerpts.txt) and the previous episode's wire.ts. If a screen must
// show something else that was recorded, add it to the generator; do not type it into a scene.

export type HexLine = { offset: string; hex: string; text: string };

/** Commands exactly as they were run, without the prompt. */
export const CMD = {
  "writeFile": "printf \"Meet me at the fountain.\\n\" > note.txt",
  "lock": "openssl enc -aes-256-cbc -pbkdf2 -salt -in note.txt -out note.enc -pass pass:paper-tiger-42",
  "unlock": "openssl enc -d -aes-256-cbc -pbkdf2 -in note.enc -out note.dec -pass pass:paper-tiger-42",
  "unlockWrong": "openssl enc -d -aes-256-cbc -pbkdf2 -in note.enc -out wrong.dec -pass pass:paper-tiger-43",
  "unlockChanged": "openssl enc -d -aes-256-cbc -pbkdf2 -in changed.enc -out changed.dec -pass pass:paper-tiger-42",
  "lockSecond": "openssl enc -aes-256-cbc -pbkdf2 -salt -in note.txt -out note-second.enc -pass pass:summer-rain-90",
  "lockAgain": "openssl enc -aes-256-cbc -pbkdf2 -salt -in note.txt -out note-again.enc -pass pass:paper-tiger-42",
  "copy": "cp note.enc changed.enc",
  "changeByte": "printf \"\\x00\" | dd of=changed.enc bs=1 seek=20 conv=notrunc status=none",
  "grep": "grep -c fountain note.enc",
  "show": "cat note.txt",
  "sizeTxt": "wc -c note.txt",
  "showDec": "cat note.dec",
  "sizes": "wc -c note.txt note.enc",
  "compare": "cmp note.txt note.dec && echo identical",
  "compareChanged": "cmp note.txt changed.dec && echo identical",
  "diffCount": "cmp -l note.enc note-again.enc | wc -l"
} as const;

/** What the run printed. */
export const OUT = {
  "sentence": "Meet me at the fountain.",
  "grepCount": "0",
  "sizes": [
    "25 note.txt",
    "48 note.enc",
    "73 total"
  ],
  "sizeTxt": "25 note.txt",
  "badDecrypt": "bad decrypt",
  "identical": "identical",
  "differ": "note.txt changed.dec differ: char 1, line 1",
  "diffCount": "40",
  "version": "OpenSSL 3.6.2 7 Apr 2026 (Library: OpenSSL 3.6.2 7 Apr 2026)"
} as const;

/** File sizes in bytes, as wc counted them. */
export const BYTES = {
  "noteTxt": 25,
  "noteEnc": 48,
  "secondEnc": 48,
  "againEnc": 48,
  "wrongDec": 16
} as const;

/** Exit statuses the narration speaks of. */
export const EXIT = {
  "unlockWrong": 1,
  "unlockChanged": 0,
  "grep": 1
} as const;

/** Files as xxd listed them, in the series' dump format; each byte proved against the file. */
export const DUMP: Record<string, HexLine[]> = {
  "noteTxt": [
    {
      "offset": "00000000",
      "hex": "4d 65 65 74 20 6d 65 20 61 74 20 74 68 65 20 66",
      "text": "Meet me at the f"
    },
    {
      "offset": "00000010",
      "hex": "6f 75 6e 74 61 69 6e 2e 0a",
      "text": "ountain.."
    }
  ],
  "noteEnc": [
    {
      "offset": "00000000",
      "hex": "53 61 6c 74 65 64 5f 5f 93 59 b5 6b dd 13 06 cc",
      "text": "Salted__.Y.k...."
    },
    {
      "offset": "00000010",
      "hex": "47 5c 9f f9 40 39 5f 83 08 5e 55 d7 a8 f9 31 1f",
      "text": "G\\..@9_..^U...1."
    },
    {
      "offset": "00000020",
      "hex": "c8 c5 b1 e0 d0 2a 59 9b ca 9b dc 76 96 44 ba 59",
      "text": ".....*Y....v.D.Y"
    }
  ],
  "noteSecondEnc": [
    {
      "offset": "00000000",
      "hex": "53 61 6c 74 65 64 5f 5f d7 16 e6 44 3b d6 6b 8d",
      "text": "Salted__...D;.k."
    },
    {
      "offset": "00000010",
      "hex": "4d 8b 23 de c5 2a af a2 b3 26 1e cc 54 e7 da ce",
      "text": "M.#..*...&..T..."
    },
    {
      "offset": "00000020",
      "hex": "83 f6 0e 6d 18 de 59 87 de f3 45 f5 e6 f0 e9 15",
      "text": "...m..Y...E....."
    }
  ],
  "noteAgainEnc": [
    {
      "offset": "00000000",
      "hex": "53 61 6c 74 65 64 5f 5f 59 dc 04 a4 84 ed f1 bf",
      "text": "Salted__Y......."
    },
    {
      "offset": "00000010",
      "hex": "71 b3 96 6f 56 31 3d ec 14 b5 80 25 ef 67 1e 87",
      "text": "q..oV1=....%.g.."
    },
    {
      "offset": "00000020",
      "hex": "c9 a9 5c 00 e9 6c 81 69 28 23 20 07 a0 00 66 4b",
      "text": "..\\..l.i(# ...fK"
    }
  ],
  "wrongDec": [
    {
      "offset": "00000000",
      "hex": "58 cf 03 88 81 75 53 85 8f 32 9f 14 86 52 42 f5",
      "text": "X....uS..2...RB."
    }
  ],
  "changedDec": [
    {
      "offset": "00000000",
      "hex": "ad 14 80 ee 32 33 0c 4e 45 03 18 4a e0 4f 07 e2",
      "text": "....23.NE..J.O.."
    },
    {
      "offset": "00000010",
      "hex": "6f 75 6e 74 21 69 6e 2e 0a",
      "text": "ount!in.."
    }
  ]
};

/** The first line of the block the previous episode's listener recorded on the secure line. */
export const EP05_SECURE_BLOCK: HexLine[] = [
  {
    "offset": "000000",
    "hex": "17 03 03 00 cc 4d 4a f7 a0 29 d4 9c 02 0e 04 2f",
    "text": ".....MJ..)...../"
  }
];

/** The same login on the previous episode's plain line: its letters, and the bytes that carried them. */
export const EP05_PLAIN_LOGIN = {
  "text": "user=asha&password=river-lantern-77",
  "hex": "75 73 65 72 3d 61 73 68 61 26 70 61 73 73 77 6f 72 64 3d 72 69 76 65 72 2d 6c 61 6e 74 65 72 6e 2d 37 37"
} as const;

/** A quotation, with who wrote it and when — the screen keeps the source's words. */
export const QUOTE: Record<string, { text: string; title: string; meta: string }> = {
  "plaintext": {
    "text": "Data that is input to an encryption process.",
    "title": "NIST CSRC Glossary · plaintext",
    "meta": "CNSSI 4009-2022 · read 12 December 2026"
  },
  "ciphertext": {
    "text": "Data in its encrypted form.",
    "title": "NIST CSRC Glossary · ciphertext",
    "meta": "NIST SP 800-12 Rev. 1 · read 12 December 2026"
  },
  "encryption": {
    "text": "The cryptographic transformation of data to produce ciphertext.",
    "title": "NIST CSRC Glossary · encryption",
    "meta": "CNSSI 4009-2022 · read 12 December 2026"
  },
  "cryptography": {
    "text": "Art or science concerning the principles, means, and methods for rendering plain information unintelligible and for restoring encrypted information to intelligible form.",
    "title": "NIST CSRC Glossary · cryptography",
    "meta": "CNSSI 4009-2022 · read 12 December 2026"
  },
  "key": {
    "text": "An input parameter used to vary a transformation function performed by a cryptographic algorithm.",
    "title": "IETF RFC 4949 · key",
    "meta": "Internet Security Glossary, Version 2 · August 2007"
  },
  "decryption": {
    "text": "a transformation that restores encrypted data to its original form",
    "title": "IETF RFC 4949 · encryption",
    "meta": "Internet Security Glossary, Version 2 · August 2007"
  },
  "noAuthentication": {
    "text": "This command does not support authenticated encryption modes like CCM and GCM, and will not support such modes in the future.",
    "title": "openssl-enc(1) · Notes",
    "meta": "OpenSSL documentation, version 3.6 · read 12 December 2026"
  },
  "nextDocument": {
    "text": "Three members of the Rijndael family are specified in this Standard: AES-128, AES-192, and AES-256.",
    "title": "FIPS 197 · Advanced Encryption Standard (AES)",
    "meta": "NIST · 26 November 2001 · updated 9 May 2023"
  }
};

/** The closing screen's list: the evidence file's primary sources, by title, author, date and section. */
export const SOURCES: { title: string; detail: string }[] = [
  {
    "title": "IETF RFC 4949 — Internet Security Glossary, Version 2",
    "detail": "R. Shirey · August 2007 · cryptography, plain text, encryption, key"
  },
  {
    "title": "NIST CSRC Glossary — plaintext, ciphertext, encryption, cryptography",
    "detail": "read 12 December 2026"
  },
  {
    "title": "openssl-enc(1) — the OpenSSL documentation",
    "detail": "version 3.6 · Description, Options, Notes · read 12 December 2026"
  },
  {
    "title": "FIPS 197 — Advanced Encryption Standard (AES)",
    "detail": "NIST · 26 November 2001 · updated 9 May 2023"
  },
  {
    "title": "NIST SP 800-38A — Recommendation for Block Cipher Modes of Operation",
    "detail": "M. Dworkin · December 2001 · §6.2, the CBC mode"
  },
  {
    "title": "IETF RFC 8018 — PKCS #5: Password-Based Cryptography Specification Version 2.1",
    "detail": "B. Kaliski, M. Moriarty, A. Rusch · January 2017 · §5.2, PBKDF2"
  },
  {
    "title": "IETF RFC 8446 — The Transport Layer Security (TLS) Protocol Version 1.3",
    "detail": "E. Rescorla · August 2018 · Abstract"
  }
];

/** When the run was recorded, and with which OpenSSL. */
export const RECORDED = {
  "date": "2026-12-12",
  "stamp": "12 DEC 2026",
  "long": "12 December 2026",
  "openssl": "OpenSSL 3.6.2"
} as const;
