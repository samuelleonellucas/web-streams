import { createServer } from "node:http";
import csvtojson from "csvtojson";

const PORT = 3000;
const STREAM_TOKEN = process.env.STREAM_TOKEN ?? "required-token";

async function readJsonBody(request) {
  const chunks = [];
  for await (const chunk of request) {
    chunks.push(chunk);
  }

  const rawBody = Buffer.concat(chunks).toString("utf8").trim();
  if (!rawBody) {
    return {};
  }

  return JSON.parse(rawBody);
}

createServer(async (request, response) => {
  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, X-Stream-Token",
  };

  if (request.method === "OPTIONS") {
    response.writeHead(204, headers);
    response.end();
    return;
  }

  if (request.method !== "POST") {
    response.writeHead(405, {
      ...headers,
      "Content-Type": "application/json; charset=utf-8",
    });
    response.end(JSON.stringify({ error: "method_not_allowed", expected: "POST" }));
    return;
  }

  const providedToken = request.headers["x-stream-token"];
  if (providedToken !== STREAM_TOKEN) {
    response.writeHead(401, {
      ...headers,
      "Content-Type": "application/json; charset=utf-8",
    });
    response.end(JSON.stringify({ error: "unauthorized" }));
    return;
  }

  let payload = {};
  try {
    payload = await readJsonBody(request);
  } catch {
    response.writeHead(400, {
      ...headers,
      "Content-Type": "application/json; charset=utf-8",
    });
    response.end(JSON.stringify({ error: "invalid_json" }));
    return;
  }

  const parsedLimit = Number(payload.limit ?? 100);
  const limit = Number.isFinite(parsedLimit) ? Math.max(1, Math.min(500, parsedLimit)) : 100;

  const rows = await csvtojson().fromFile("./animeflv.csv");
  const items = rows.slice(0, limit).map((row) => ({
    id: row.id,
    title: row.title,
    description: row.description,
    url_anime: row.url_anime,
    genres: row.genres,
  }));

  response.writeHead(200, {
    ...headers,
    "Content-Type": "application/json; charset=utf-8",
  });
  response.end(
    JSON.stringify({
      count: items.length,
      items,
    }),
  );
})
  .listen(PORT)
  .on("listening", () => console.log(`rodando na ${PORT}`));
