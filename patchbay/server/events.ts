// Server-sent events hub: tells open browsers when the files on disk changed, so they read the catalog again.
import type { ServerResponse } from "node:http";

export type LiveEvent = { type: string; episode_id?: string | null; [key: string]: unknown };

type Client = { res: ServerResponse; filter?: string };

const REPLAY_BUFFER = 400;

export class Hub {
  #clients = new Set<Client>();
  #buffer: { id: number; event: LiveEvent }[] = [];
  #nextId = 1;

  /** Attach a browser. `episodeId` narrows the stream to one episode plus global events. Returns a detach function. */
  subscribe(res: ServerResponse, lastEventId: string | undefined, episodeId?: string): () => void {
    res.writeHead(200, {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    });
    res.write("retry: 1500\n\n");
    const client: Client = { res, filter: episodeId };
    const since = Number(lastEventId);
    if (Number.isFinite(since) && since > 0) {
      for (const { id, event } of this.#buffer) {
        if (id > since && this.#matches(event, episodeId)) res.write(this.#frame(id, event));
      }
    }
    this.#clients.add(client);
    const heartbeat = setInterval(() => res.write(": ping\n\n"), 25_000);
    return () => {
      clearInterval(heartbeat);
      this.#clients.delete(client);
    };
  }

  publish(event: LiveEvent) {
    const id = this.#nextId++;
    this.#buffer.push({ id, event });
    if (this.#buffer.length > REPLAY_BUFFER) this.#buffer.splice(0, this.#buffer.length - REPLAY_BUFFER);
    const frame = this.#frame(id, event);
    for (const client of this.#clients) {
      if (!this.#matches(event, client.filter)) continue;
      client.res.write(frame);
    }
  }

  #matches(event: LiveEvent, filter?: string) {
    return !filter || !event.episode_id || event.episode_id === filter;
  }

  #frame(id: number, event: LiveEvent) {
    return `id: ${id}\nevent: ${event.type}\ndata: ${JSON.stringify(event)}\n\n`;
  }
}
