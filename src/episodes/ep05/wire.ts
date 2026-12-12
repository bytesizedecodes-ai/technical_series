// Course 1 · Episode 0 — the commands, outputs, bytes and quotations the scenes put on screen.
//
// Written by build/ep05/artifacts/make-wire.mjs, never by hand, and proved there against
// build/ep05/artifacts/lab/ (the run of 2026-12-12: wiretap-plain.log, wiretap-secure.log,
// attacker-log.txt) and the saved source pages in build/ep05/artifacts/sources/. If a screen
// must show something else that was recorded, add it to the generator; do not type it into a scene.

export type HexLine = { offset: string; hex: string; text: string };

/** The lab's plain answer, exactly as the wiretap recorded it. */
export const PLAIN_RESPONSE = {
  time: "19:58:06",
  bytes: 280,
  lines: [
    "HTTP/1.1 200 OK",
    "content-type: text/html",
    "Date: Sat, 12 Dec 2026 14:28:06 GMT",
    "Connection: keep-alive",
    "Keep-Alive: timeout=5",
    "Transfer-Encoding: chunked",
    "71",
    "<!doctype html><html><head><title>Welcome</title></head><body><h1>Welcome</h1><p>Welcome, asha.</p></body></html>",
    "0"
  ],
} as const;

/** The lab's plain login request, exactly as the wiretap recorded it. */
export const PLAIN_REQUEST = {
  time: "19:58:06",
  bytes: 187,
  lines: [
    "POST /login HTTP/1.1",
    "Host: 127.0.0.1:8000",
    "User-Agent: curl/8.7.1",
    "Accept: */*",
    "Content-Length: 35",
    "Content-Type: application/x-www-form-urlencoded",
    "user=asha&password=river-lantern-77"
  ],
} as const;

/** The secure line's ClientHello and the encrypted login, as hex rows. */
export const SECURE_CLIENTHELLO: HexLine[] = [
  {
    "offset": "0000",
    "hex": "16 03 01 01 28 01 00 01 24 03 03 c7 64 ea 10 c2",
    "text": "....(...$...d..."
  },
  {
    "offset": "0010",
    "hex": "d8 3c 84 ef 9c 33 b3 5f da fe 9b 1b 52 c6 68 8f",
    "text": ".<...3._....R.h."
  },
  {
    "offset": "0020",
    "hex": "6a 7d 67 ee c4 ee 91 35 98 1a 62 20 df e6 d1 83",
    "text": "j}g....5..b ...."
  },
  {
    "offset": "0030",
    "hex": "70 59 c5 73 ce b3 7e 49 55 07 d0 4e d3 ef fb 11",
    "text": "pY.s...IU..N...."
  },
  {
    "offset": "0040",
    "hex": "f4 50 e4 42 df 0e 89 c4 a7 90 e1 aa 00 62 13 03",
    "text": ".P.B.........b.."
  },
  {
    "offset": "0050",
    "hex": "13 02 13 01 cc a9 cc a8 cc aa c0 30 c0 2c c0 28",
    "text": "...........0.,.("
  },
  {
    "offset": "0060",
    "hex": "c0 24 c0 14 c0 0a 00 9f 00 6b 00 39 ff 85 00 c4",
    "text": ".$.......k.9...."
  },
  {
    "offset": "0070",
    "hex": "00 88 00 81 00 9d 00 3d 00 35 00 c0 00 84 c0 2f",
    "text": ".......=.5...../"
  },
  {
    "offset": "0080",
    "hex": "c0 2b c0 27 c0 23 c0 13 c0 09 00 9e 00 67 00 33",
    "text": ".+.'.#.......g.3"
  }
];
export const SECURE_LOGIN: HexLine[] = [
  {
    "offset": "0000",
    "hex": "17 03 03 00 cc 19 8a 00 2c d2 bd 79 03 86 f0 a1",
    "text": "........,..y...."
  },
  {
    "offset": "0010",
    "hex": "eb 97 a5 af 05 b6 a1 a8 e5 8f 1e 6e 2c a0 31 93",
    "text": "...........n,.1."
  },
  {
    "offset": "0020",
    "hex": "f6 d8 ea 1a d5 57 9c 04 b3 72 47 26 32 ac e8 a0",
    "text": ".....W...rG&2..."
  },
  {
    "offset": "0030",
    "hex": "39 a4 87 a3 96 32 14 49 48 6f 97 cb e4 aa 59 3a",
    "text": "9....2.IHo....Y:"
  },
  {
    "offset": "0040",
    "hex": "2f 50 ef 5d 17 72 75 dc 85 c9 04 47 6a 74 f7 f2",
    "text": "/P.].ru....Gjt.."
  },
  {
    "offset": "0050",
    "hex": "10 26 3f 69 28 a6 76 09 59 26 39 f5 e1 17 e4 0b",
    "text": ".&?i(.v.Y&9....."
  },
  {
    "offset": "0060",
    "hex": "18 c2 f4 d2 df 56 ba 09 48 cb 3a 17 8b 35 06 a8",
    "text": ".....V..H.:..5.."
  },
  {
    "offset": "0070",
    "hex": "8e 8a 0f 50 a1 0a 48 d3 ee 8a ec aa c3 15 0a 27",
    "text": "...P..H........'"
  },
  {
    "offset": "0080",
    "hex": "c3 13 82 d7 d7 c3 df f5 28 c0 d7 ca 0f 5c df 82",
    "text": "........(....\\.."
  }
];

/** The bucket: what the attacker fetched with no credentials, and the file behind it. */
export const BUCKET_FETCH = {
  status: "status: 200",
  file: [
  "SHIPMENT LIST — NORTHWIND FREIGHT (internal)",
  "week 50: crates 412, route A7",
  "week 51: crates 388, route B2",
  "week 52: crates 505, route A7"
],
} as const;

/** Quotations, with who said it and when — the screen keeps the source's words. */
export const QUOTE: Record<string, { text: string; title: string; meta: string }> = {
  "tls": {
    "text": "designed to prevent eavesdropping, tampering, and message forgery",
    "title": "IETF RFC 8446 · TLS 1.3, Abstract",
    "meta": "E. Rescorla · August 2018 · read 12 December 2026"
  },
  "threatModel": {
    "text": "A threat model is a structured representation of all the information that affects the security of an application.",
    "title": "OWASP · Threat Modeling",
    "meta": "OWASP Foundation · read 12 December 2026"
  },
  "awsPublic": {
    "text": "Making a resource public technically shares the resource with the anonymous user",
    "title": "AWS S3 User Guide · Access control overview",
    "meta": "AWS documentation · read 12 December 2026"
  },
};

/** The closing screen's list: the episode's primary sources, by title and detail. */
export const SOURCES: { title: string; detail: string }[] = [
    {
      "title": "IETF RFC 8446 — TLS 1.3",
      "detail": "E. Rescorla · August 2018 · Abstract"
    },
    {
      "title": "NIST CSRC Glossary — Data in Transit, Data-at-Rest",
      "detail": "read 12 December 2026"
    },
    {
      "title": "NIST SP 800-12 Rev. 1 — An Introduction to Information Security",
      "detail": "October 2019 · the two-state framing"
    },
    {
      "title": "AWS S3 User Guide — Access control overview",
      "detail": "AWS documentation · read 12 December 2026"
    },
    {
      "title": "OWASP — Threat Modeling",
      "detail": "OWASP Foundation · read 12 December 2026"
    },
    {
      "title": "The lab record — wiretap logs, attacker log, transcript",
      "detail": "this episode's artifacts · 12 December 2026"
    }
  ];

/** When the run was recorded. */
export const RECORDED = {
  "date": "2026-12-12",
  "stamp": "12 DEC 2026",
  "long": "12 December 2026",
  "node": "v25.8.1",
  "openssl": "3.x"
};
