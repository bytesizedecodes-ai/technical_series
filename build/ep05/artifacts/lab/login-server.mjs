// The login of Course 1, Episode 0: one small server that answers the same login twice —
// once over plain HTTP, once over HTTPS. It runs on your own machine and nothing leaves it.
//
//   node login-server.mjs <cert.pem> <key.pem>
//
//   http://127.0.0.1:8081   the plain address
//   https://127.0.0.1:8443  the secure address (the certificate is one you make yourself)
import fs from "node:fs";
import http from "node:http";
import https from "node:https";

const [cert, key] = process.argv.slice(2);
if (!cert || !key) {
  console.error("usage: node login-server.mjs <cert.pem> <key.pem>");
  process.exit(2);
}

/** Reads the login that was posted and says who arrived. */
const answer = (request, response) => {
  let body = "";
  request.on("data", (chunk) => (body += chunk));
  request.on("end", () => {
    const login = request.url === "/login" && request.method === "POST";
    response.writeHead(login ? 200 : 404, { "content-type": "text/plain" });
    response.end(login ? `signed in as ${new URLSearchParams(body).get("user") ?? "?"}\n` : "not found\n");
  });
};

http.createServer(answer).listen(8081, "127.0.0.1", () => console.log("login page, plain:  http://127.0.0.1:8081"));
https.createServer({ cert: fs.readFileSync(cert), key: fs.readFileSync(key) }, answer).listen(8443, "127.0.0.1", () => console.log("login page, secure: https://127.0.0.1:8443"));
