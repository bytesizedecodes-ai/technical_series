// The wiretap of ep05's lab: a TCP relay that copies every byte in both directions.
// It sits between the visitor and the login server, exactly like a listener on the
// network: it records what travels, it changes nothing. A plain run records readable
// text; a secure run records the bytes of a protected connection.
import net from "node:net";
import fs from "node:fs";

const [listenPort, forwardPort, logFile] = process.argv.slice(2);
const stamp = () => new Date().toTimeString().slice(0, 8);

const dump = (buf) => {
  const hex = [...buf.slice(0, 144)].map((b) => b.toString(16).padStart(2, "0"));
  const rows = [];
  for (let i = 0; i < hex.length; i += 16) {
    const row = hex.slice(i, i + 16);
    const chars = row
      .map((h) => {
        const c = String.fromCharCode(parseInt(h, 16));
        return c >= " " && c < "~" ? c : ".";
      })
      .join("");
    rows.push(`${i.toString(16).padStart(4, "0")}  ${row.join(" ")}`.padEnd(72) + chars);
  }
  return rows.join("\n") + (buf.length > 144 ? "\n  ..." : "");
};

const show = (tag, buf) => {
  const text = buf.toString("utf8");
  const printable = [...text].filter((c) => (c >= " " && c < "~") || c === "\n" || c === "\r" || c === "\t").length / buf.length;
  if (printable > 0.9) {
    fs.appendFileSync(logFile, `[${stamp()}] ${tag} ${buf.length} bytes\n${text.replace(/\r/g, "").trimEnd()}\n`);
  } else {
    fs.appendFileSync(logFile, `[${stamp()}] ${tag} ${buf.length} bytes\n${dump(buf)}\n`);
  }
};

net.createServer((client) => {
  const upstream = net.connect(Number(forwardPort), "127.0.0.1");
  client.on("data", (d) => {
    show("C->S", d);
    upstream.write(d);
  });
  upstream.on("data", (d) => {
    show("S->C", d);
    client.write(d);
  });
  client.on("error", () => client.destroy());
  upstream.on("error", () => upstream.destroy());
}).listen(Number(listenPort), "127.0.0.1", () =>
  console.log(`wiretap ${listenPort} -> ${forwardPort}, logging to ${logFile}`),
);
