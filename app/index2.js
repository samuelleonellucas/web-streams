const API_URL = "http://localhost:3000";
const STREAM_TOKEN = "required-token";
const DEFAULT_LIMIT = 100;

async function consumeAPI(signal) {
  const response = await fetch(API_URL, {
    method: "POST",
    signal,
    headers: {
      "Content-Type": "application/json",
      "X-Stream-Token": STREAM_TOKEN,
    },
    body: JSON.stringify({ limit: DEFAULT_LIMIT }),
  });

  if (!response.ok) {
    throw new Error(`request failed: ${response.status}`);
  }

  const payload = await response.json();
  return Array.isArray(payload?.items) ? payload.items : [];
}

function appendToHTML(el, items) {
  for (const { title, description, url_anime } of items) {
    const card = `
      <article>
        <div class="text">
          <h3>[${++counter}] ${title}</h3>
          <p>${String(description ?? "").slice(0, 100)}</p>
          <a href="${url_anime}">Here's why</a>
        </div>
      </article>
    `;
    el.innerHTML += card;
  }
}

const [
  start,
  stop,
  cards
] = ["start", "stop", "cards"]
  .map(
    (id) => document.getElementById(id),
  );

let abortController = new AbortController();
let counter = 0;

start.addEventListener("click", async () => {
  try {
    const items = await consumeAPI(abortController.signal);
    appendToHTML(cards, items);
  } catch (error) {
    if (error?.name !== "AbortError") {
      console.error(error);
    }
  }
});

stop.addEventListener("click", () => {
  abortController.abort();
  console.log("aborting...");
  abortController = new AbortController();
});
