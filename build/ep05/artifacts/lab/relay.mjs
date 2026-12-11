// The attacker on the network. A relay that forwards every byte between you and the server —
// and writes down everything that passed through it. It is what someone sitting on the path sees.
//
//   node relay.mjs <port it listens on> <port it forwards to> <log file>
//
// Each block of the log is one chunk of network traffic in one direction: its bytes in hexadecimal,
// then the same bytes with everything unprintable shown as a dot.
import fs from "node:fs";
import net from "node:net";

const [listen, target, log] = process.argv.slice(2);
if (!listen || !target || !log) {
  console.error("usage: node relay.mjs <listen port> <target port> <log file>");
  process.exit(2);
}
fs.writeFileSync(log, "");

/** One chunk of traffic, written to the log. */
const dump = (direction, chunk) => {
  let out = `\n--- ${direction}: ${chunk.length} bytes ---\n`;
  for (let at = 0; at < chunk.length; at += 16) {
    const line = chunk.subarray(at, at + 16);
    const hex = [...line].map((byte) => byte.toString(16).padStart(2, "0")).join(" ").padEnd(47);
    const text = [...line].map((byte) => (byte >= 32 && byte < 127 ? String.fromCharCode(byte) : ".")).join("");
    out += `${at.toString(16).padStart(6, "0")}  ${hex}  ${text}\n`;
  }
  const readable = [...chunk].map((byte) => (byte >= 32 && byte < 127 ? String.fromCharCode(byte) : ".")).join("");
  out += `printable: ${readable}\n`;
  fs.appendFileSync(log, out);
};

net
  .createServer((you) => {
    const server = net.connect(Number(target), "127.0.0.1");
    you.on("data", (chunk) => {
      dump("you → server", chunk);
      server.write(chunk);
    });
    server.on("data", (chunk) => {
      dump("server → you", chunk);
      you.write(chunk);
    });
    you.on("close", () => server.end());
    server.on("close", () => you.end());
  })
  .listen(Number(listen), "127.0.0.1", () => console.log(`wiretap: 127.0.0.1:${listen} → 127.0.0.1:${target}, writing ${log}`));
