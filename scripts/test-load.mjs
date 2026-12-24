// Measures how much traffic one copy of the site can serve from this computer. Pages only: it never writes data.
// Connections are opened one by one before the load starts. macOS queues at most 128 new connections and drops
// the rest, even for an empty server, so opening them all in one instant would measure that queue and not the site.
import http from "node:http";

const base = new URL(process.argv[2] ?? "http://localhost:3000");
if (!["localhost", "127.0.0.1"].includes(base.hostname)) { console.error("Only run this against your own computer."); process.exit(1); }
const SECONDS = 6;
const pause = (ms) => new Promise((r) => setTimeout(r, ms));

async function measure(path, visitors) {
  let live = true, counting = false, errors = 0;
  const times = [];
  const hit = (agent) => new Promise((done) => {
    const start = performance.now();
    http.get({ host: "127.0.0.1", port: base.port || 80, path, agent }, (res) => {
      res.resume().on("end", () => {
        if (res.statusCode !== 200) errors++;
        else if (counting) times.push(performance.now() - start);
        done();
      });
    }).on("error", () => { errors++; done(); });
  });
  const visitor = async () => {
    const agent = new http.Agent({ keepAlive: true, maxSockets: 1 });
    await hit(agent);
    while (live) await (counting ? hit(agent) : pause(50));
    agent.destroy();
  };
  const all = [];
  for (let i = 0; i < visitors; i++) { all.push(visitor()); await pause(3); }
  counting = true;
  await pause(SECONDS * 1000);
  live = false;
  const perSecond = Math.round(times.length / SECONDS);
  await Promise.all(all);
  times.sort((a, b) => a - b);
  const at = (share) => Math.round(times[Math.floor(times.length * share)] ?? 0);
  console.log(`${path.padEnd(26)} ${String(visitors).padStart(5)} at once  ${String(perSecond).padStart(6)} per second  typical ${at(0.5)} ms  99% within ${at(0.99)} ms  errors ${errors}`);
  return errors;
}

let bad = 0;
for (const [path, visitors] of [["/", 100], ["/", 1000], ["/trips", 1000], ["/trips/best-of-bali", 1000], ["/photos/komodo-640.webp", 500]]) bad += await measure(path, visitors);
process.exit(bad ? 1 : 0);
