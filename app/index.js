const API = "http://localhost:3000";
const STREAM_TOKEN = "required-token";
const DEFAULT_LIMIT = 100;

async function getData(signal) {
  const response = await fetch(API, {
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
          <h3>[${++count}] ${title}</h3>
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
  clear,
  cards,
] = ["start", "stop", "clear", "cards"].map((item) => document.getElementById(item));

let abortController = new AbortController();
let count = 0;

start.addEventListener("click", async () => {
  try {
    const items = await getData(abortController.signal);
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

clear.addEventListener("click", () => {
  cards.innerHTML = "";
  count = 0;
});
