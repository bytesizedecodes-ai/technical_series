// Talking to the local server.

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

async function request(url, options) {
  let response;
  try {
    response = await fetch(url, options);
  } catch {
    throw new ApiError("Patchbay is not answering. Is the server still running (npm start)?", 0);
  }
  const text = await response.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null;
  }
  if (!response.ok) throw new ApiError(data?.error || `The server answered ${response.status}.`, response.status);
  return data;
}

export const api = {
  get: (url) => request(url),
};

/** A repository file, served by Patchbay. */
export const fileUrl = (path) => `/api/files?path=${encodeURIComponent(path)}`;

/** Live updates. The named event is `change`: a file in the repository was added, removed or rewritten. */
export function subscribe(handlers, { episode } = {}) {
  const source = new EventSource(`/api/events${episode ? `?episode=${encodeURIComponent(episode)}` : ""}`);
  for (const [name, handler] of Object.entries(handlers)) {
    source.addEventListener(name, (message) => {
      // A connection that drops while the server restarts can hand over an empty or cut frame. The stream
      // reconnects and the page refreshes its state, so there is nothing to pass on.
      if (!message.data) return;
      let payload;
      try {
        payload = JSON.parse(message.data);
      } catch {
        return;
      }
      handler(payload);
    });
  }
  return source;
}
