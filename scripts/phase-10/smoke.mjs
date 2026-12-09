const baseUrl = process.env.SMOKE_BASE_URL;
const routes = ["/", "/courses", "/search", "/about", "/tools", "/dashboard", "/bookmarks", "/notes", "/offline", "/manifest.webmanifest", "/robots.txt", "/sitemap.xml"];
if (!baseUrl) { console.log(JSON.stringify({ status: "SKIPPED", reason: "Set SMOKE_BASE_URL to a running production server; no server is started implicitly." }, null, 2)); process.exit(0); }
const results = [];
for (const route of routes) { try { const response = await fetch(new URL(route, baseUrl)); results.push({ route, status: response.status, ok: response.ok }); } catch (error) { results.push({ route, status: 0, ok: false, error: String(error) }); } }
const failed = results.filter((item) => !item.ok);
console.log(JSON.stringify({ status: failed.length ? "FAIL" : "PASS", results }, null, 2));
if (failed.length) process.exitCode = 1;
