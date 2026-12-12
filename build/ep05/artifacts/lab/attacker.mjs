// The attacker program of ep05's lab: it knows only the bucket's address, and it
// is not logged in. It reads the file straight away.
const res = await fetch("http://127.0.0.1:9000/report.txt");
const body = await res.text();
console.log(`status: ${res.status}`);
console.log(body.trimEnd());
