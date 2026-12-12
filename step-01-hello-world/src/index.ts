import { createMcpHandler } from "agents/mcp/server";
import { createServer } from "./server.ts";

// The handler is created ONCE, when the Worker starts, because it holds no
// request data. For each request it calls createServer() to get a fresh server.
// Keep nothing about a request in module scope: any copy of this Worker may
// answer any request, and a Worker keeps no memory between requests.
const handler = createMcpHandler(createServer, { route: "/mcp" });

export default { fetch: handler } satisfies ExportedHandler;
