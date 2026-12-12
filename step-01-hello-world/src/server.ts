import { McpServer } from "@modelcontextprotocol/server";
import { registerGetTime } from "./tools/get-time.ts";
import { registerGreet } from "./tools/greet.ts";

// This runs on EVERY request and returns a brand-new server. A server shared
// between requests would let one user's request state leak into another's.
export function createServer(): McpServer {
	const server = new McpServer({ name: "learn-mcp-step-01", version: "1.0.0" });
	registerGreet(server);
	registerGetTime(server);
	return server;
}
