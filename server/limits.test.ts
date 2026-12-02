// @vitest-environment node
import { once } from "node:events";
import type { ClientRequest, IncomingMessage } from "node:http";
import type { AddressInfo } from "node:net";

import { serve } from "@hono/node-server";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { WebSocket, WebSocketServer } from "ws";

import { createApp } from "./app";
import { oukChaktrang, superTicTacToe } from "./games";
import { createLobby } from "./lobby";
import type { WhoIs } from "./session";

const ORIGIN = "http://localhost:5173";
const ANA = { id: "00000000-0000-4000-8000-00000000000a", name: "Ana Lopez" };

const whoIs: WhoIs = (cookie) =>
  Promise.resolve({
    account: cookie === "session=ana" ? ANA : null,
    setCookies: [],
  });

const lobbies = {
  oukChaktrang: createLobby({ onFinish: () => null, rules: oukChaktrang }),
  superTicTacToe: createLobby({ onFinish: () => null, rules: superTicTacToe }),
};

const nothing = () => Promise.reject(new Error("not asked in these tests"));

// Limits low enough to reach in a test; the server's own are far higher.
const { app } = createApp({
  appOrigin: ORIGIN,
  isAdmin: () => Promise.resolve(false),
  limits: {
    messagesPerTenSeconds: 3,
    requestsPerMinute: 20,
    socketsPerAccount: 2,
    socketsPerMinute: 4,
  },
  lobbies,
  notes: {
    countNotes: nothing,
    postNote: nothing,
    readNotes: () => Promise.resolve([]),
    removeNote: nothing,
    voteNote: nothing,
  },
  quizResults: { read: nothing, remove: nothing, save: nothing },
  readLeaderboard: () => Promise.resolve({ top: [], you: null }),
  whoIs,
});

const server = serve({
  fetch: app.fetch,
  port: 0,
  websocket: { server: new WebSocketServer({ noServer: true }) },
});

let base = "";

beforeAll(async () => {
  if (!server.listening) {
    await once(server, "listening");
  }

  // SAFETY: a server listening on a TCP port reports an AddressInfo, never a
  // pipe name.
  const { port } = server.address() as AddressInfo;

  base = `127.0.0.1:${port}`;
});

afterAll(() => {
  lobbies.oukChaktrang.close();
  lobbies.superTicTacToe.close();
  server.close();
});

/** The status of a request to /api/board as if from `ip`, through Cloudflare. */
const boardFrom = async (ip: string, forwardedFor = "172.70.1.1") => {
  const response = await fetch(`http://${base}/api/board`, {
    headers: { "cf-connecting-ip": ip, "x-forwarded-for": forwardedFor },
  });

  return response.status;
};

/** A signed-in socket from `ip`: open, or refused with this status. */
const socketFrom = async (ip: string) => {
  const socket = new WebSocket(`ws://${base}/ws`, {
    headers: { "cf-connecting-ip": ip, cookie: "session=ana" },
    origin: ORIGIN,
  });

  const outcome = await Promise.race([
    once(socket, "open").then(() => ({ socket, status: 101 })),
    once(socket, "unexpected-response").then((args) => {
      // SAFETY: ws emits "unexpected-response" with the request and the
      // response it got, in that order.
      const [request, response] = args as [ClientRequest, IncomingMessage];

      // With this event handled, ws leaves the refused request for us to end.
      request.destroy();

      return { socket, status: response.statusCode ?? 0 };
    }),
  ]);

  return outcome;
};

describe("rate limits", () => {
  it("counts each visitor by Cloudflare's address, not the proxy's", async () => {
    // One after another, as a visitor would.
    for (let i = 0; i < 20; i += 1) {
      // oxlint-disable-next-line no-await-in-loop
      expect(await boardFrom("203.0.113.1")).toBe(200);
    }

    expect(await boardFrom("203.0.113.1")).toBe(429);
    // Someone else, relayed by the very same Cloudflare server
    expect(await boardFrom("203.0.113.2")).toBe(200);
  });

  it("refuses a body far larger than any note", async () => {
    const response = await fetch(`http://${base}/api/board/notes`, {
      body: "x".repeat(32 * 1024),
      headers: { "cf-connecting-ip": "203.0.113.9", origin: ORIGIN },
      method: "POST",
    });

    expect(response.status).toBe(413);
  });

  it("holds an account to so many sockets at once", async () => {
    const one = await socketFrom("198.51.100.1");
    const two = await socketFrom("198.51.100.1");
    const three = await socketFrom("198.51.100.1");

    expect([one.status, two.status, three.status]).toEqual([101, 101, 429]);

    one.socket.close();
    await once(one.socket, "close");

    // A closed tab frees its place; a new address, for the per-minute limit
    const again = await socketFrom("198.51.100.2");

    expect(again.status).toBe(101);
    two.socket.close();
    again.socket.close();
    await Promise.all([once(two.socket, "close"), once(again.socket, "close")]);
  });

  it("holds an address to so many new sockets a minute", async () => {
    const statuses: number[] = [];

    for (let i = 0; i < 5; i += 1) {
      // oxlint-disable-next-line no-await-in-loop
      const { socket, status } = await socketFrom("198.51.100.3");

      statuses.push(status);

      if (status === 101) {
        socket.close();
        // oxlint-disable-next-line no-await-in-loop
        await once(socket, "close");
      }
    }

    expect(statuses).toEqual([101, 101, 101, 101, 429]);
  });

  it("closes a socket that sends faster than anyone clicks", async () => {
    const { socket } = await socketFrom("198.51.100.4");

    for (let i = 0; i < 5; i += 1) {
      socket.send(JSON.stringify({ type: "leave" }));
    }

    const [code] = await once(socket, "close");

    expect(code).toBe(1008);
  });
});
