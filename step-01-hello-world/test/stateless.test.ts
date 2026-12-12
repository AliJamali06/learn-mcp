import { expect, it } from "vite-plus/test";
import { rpc } from "./rpc.ts";

// Proof that the server keeps nothing between requests, so any copy of the Worker
// can answer any request. We fire 20 calls at the same moment, each with its own
// name and its own JSON-RPC id. If the server shared state between requests (for
// example one McpServer created at module level), calls that overlap could fail
// or get each other's data. Here, every reply must be its own.
const CALLS = 20;

it("answers 20 concurrent greet calls, each with its own name", async () => {
	// Zero-padded so no name is part of another (guest-01 is not inside guest-10).
	const names = Array.from({ length: CALLS }, (_, i) => `guest-${String(i + 1).padStart(2, "0")}`);

	// Promise.all starts all 20 requests before any of them has finished.
	const replies = await Promise.all(
		names.map((name, i) =>
			rpc("tools/call", { name: "greet", arguments: { name } }, 1000 + i),
		),
	);

	replies.forEach((reply, i) => {
		const name = names[i];
		expect(reply.error, `call ${i} should not be an error`).toBeUndefined();
		// The reply carries the id of the request that asked for it...
		expect(reply.id).toBe(1000 + i);
		// ...and the name of that request, and nobody else's.
		const greeting = reply.result?.structuredContent?.greeting ?? "";
		expect(greeting).toContain(name);
		for (const other of names.filter((n) => n !== name)) {
			expect(greeting).not.toContain(other);
		}
	});

	// All 20 greetings are different.
	const greetings = replies.map((reply) => reply.result?.structuredContent?.greeting);
	expect(new Set(greetings).size).toBe(CALLS);
});
