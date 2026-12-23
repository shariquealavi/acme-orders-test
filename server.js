const http = require("http");
const net = require("net");
const port = Number(process.env.PORT || 4100);
// Which services this one reaches, by the names in its settings.
const call = (url) => new Promise((done) => {
  if (!url) return done("not set");
  http.get(url, { timeout: 5000 }, (r) => { let b = ""; r.on("data", (d) => (b += d)); r.on("end", () => done(url + " -> " + b)); })
    .on("timeout", function () { this.destroy(new Error("timeout")); })
    .on("error", (e) => done(url + " failed: " + e.message));
});
const postgres = (url) => new Promise((done) => {
  if (!url) return done("not set");
  const u = new URL(url);
  const s = net.connect({ host: u.hostname, port: Number(u.port || 5432), timeout: 5000 }, () => s.write(Buffer.from([0, 0, 0, 8, 4, 210, 22, 47])));
  const end = (m) => { s.destroy(); done(u.hostname + " " + m); };
  s.on("data", (d) => end("answered as Postgres: " + d.toString())).on("timeout", () => end("timeout")).on("error", (e) => end("failed: " + e.message)).on("close", () => end("closed"));
});
http.createServer(async (req, res) => {
  res.setHeader("content-type", "application/json");
  if (req.url.endsWith("/probe")) {
    const [service, database] = await Promise.all([call(process.env.API_URL), postgres(process.env.DATABASE_URL)]);
    return res.end(JSON.stringify({ from: "orders", service, database }));
  }
  res.end(JSON.stringify({ service: "orders", path: req.url }));
}).listen(port, () => console.log("orders listening on " + port));
