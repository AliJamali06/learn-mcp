import { expect, it } from "vite-plus/test";
import { rpc } from "./rpc.ts";

// A small smoke test of both tools. The statelessness test is in stateless.test.ts.

it("lists the greet and get_time tools", async () => {
	const reply = await rpc("tools/list");
	const names = (reply.result?.tools ?? []).map((tool) => tool.name).sort();
	expect(names).toEqual(["get_time", "greet"]);
});

it("greet says hello to the name it was given", async () => {
	const reply = await rpc("tools/call", { name: "greet", arguments: { name: "Ayesha" } });
	expect(reply.result?.structuredContent?.greeting).toContain("Ayesha");
});

it("get_time defaults to Asia/Karachi", async () => {
	const reply = await rpc("tools/call", { name: "get_time", arguments: {} });
	expect(reply.result?.structuredContent?.timezone).toBe("Asia/Karachi");
});

it("get_time reports an unknown timezone as a recoverable error", async () => {
	const reply = await rpc("tools/call", {
		name: "get_time",
		arguments: { timezone: "Mars/Olympus" },
	});
	expect(reply.result?.isError).toBe(true);
	expect(reply.result?.content?.[0]?.text).toContain("Unknown timezone");
});
