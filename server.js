/*
Student Names: [Full names]
Student IDs: [Student IDs]
Course: PED 379 — Web Programming
Section: [Section number]
Assignment: Midterm 2 Project
*/
// Tiny dependency-free Node server: serves the app and keeps the Gemini key on the server (.env).
const http = require("http");
const fs = require("fs");
const path = require("path");

// Minimal .env loader (lines like KEY=value; lines starting with # are ignored)
function loadEnv() {
  try {
    const text = fs.readFileSync(path.join(__dirname, ".env"), "utf8");
    for (const line of text.split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);
      if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
    }
  } catch {
    console.warn("No .env file found: search and the AI tutor will be disabled.");
  }
}
loadEnv();

const PORT = process.env.PORT || 3000;
const MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite"; // model names change often: verify in Google AI Studio docs
// Only these files can be requested, so .env and other files are never exposed.
const FILES = { "/": "index.html", "/index.html": "index.html", "/styles.css": "styles.css", "/app.js": "app.js" };
const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8" };

function send(res, status, body, type = "application/json") {
  const out = Buffer.isBuffer(body) || typeof body === "string" ? body : JSON.stringify(body);
  res.writeHead(status, { "Content-Type": type });
  res.end(out);
}

async function handleDefine(word, res) {
  const base = process.env.DICTIONARY_API_URL;
  if (!base) return send(res, 503, { error: "NO_URL" });
  if (!/^[A-Za-z][A-Za-z'-]*$/.test(word)) return send(res, 400, { error: "BAD_WORD" });
  try {
    const r = await fetch(base + encodeURIComponent(word));
    send(res, r.status, await r.text());
  } catch (err) {
    console.error(err);
    send(res, 502, { error: "UPSTREAM" });
  }
}

async function handleAI(req, res) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return send(res, 503, { error: "NO_KEY" });
  req.setEncoding("utf8");
  let raw = "";
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > 20000) return send(res, 413, { error: "TOO_LONG" });
  }
  let prompt;
  try { prompt = JSON.parse(raw).prompt; } catch { return send(res, 400, { error: "BAD_JSON" }); }
  if (typeof prompt !== "string" || prompt.length < 3) return send(res, 400, { error: "BAD_PROMPT" });
  try {
    const r = await fetch("https://generativelanguage.googleapis.com/v1beta/models/" + MODEL + ":generateContent", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
    });
    if (!r.ok) {
      console.error("Gemini error", r.status, (await r.text()).slice(0, 300)); // details stay in the server terminal
      return send(res, 502, { error: "Gemini " + r.status });
    }
    const data = await r.json();
    const parts = data.candidates && data.candidates[0] && data.candidates[0].content.parts;
    send(res, 200, { text: parts ? parts.map((p) => p.text || "").join("") : "" });
  } catch (err) {
    console.error(err);
    send(res, 502, { error: "UPSTREAM" });
  }
}

http.createServer((req, res) => {
  const url = req.url.split("?")[0];
  if (req.method === "POST" && url === "/api/ai") return handleAI(req, res);
  if (req.method === "GET" && url.startsWith("/api/define/")) {
    let word;
    try { word = decodeURIComponent(url.slice("/api/define/".length)); } catch { return send(res, 400, { error: "BAD_WORD" }); }
    return handleDefine(word, res);
  }
  const file = FILES[url];
  if (req.method === "GET" && file) {
    return fs.readFile(path.join(__dirname, file), (err, data) =>
      err ? send(res, 404, "Not found", "text/plain") : send(res, 200, data, TYPES[path.extname(file)]));
  }
  send(res, 404, "Not found", "text/plain");
}).listen(PORT, "0.0.0.0", () => console.log("FlashLingo running at http://localhost:" + PORT));