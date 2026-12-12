import { exports } from "cloudflare:workers";

// Shared by the tests. Each 2026-07-28 request carries its own protocol version and
// capabilities in `_meta`, because there is no initialize handshake. The same facts
// also go in headers (Mcp-Method, and Mcp-Name for tools/call), so a server or proxy
// can route a request without reading its body; the server rejects a request whose
// header and body disagree.
const PROTOCOL_VERSION = "2026-07-28";

// Only the fields the tests read. The server's reply is JSON we do not control at
// compile time, so we describe the part we look at and cast to it below.
export type RpcReply = {
	id?: number;
	result?: {
		tools?: { name: string }[];
		content?: { type: string; text: string }[];
		structuredContent?: { greeting?: string; timezone?: string; iso?: string };
		isError?: boolean;
	};
	error?: { message: string };
};

// `id` is the JSON-RPC request id. The server must echo it back, which lets a test
// prove that a reply belongs to the request that asked for it.
export async function rpc(
	method: string,
	params: Record<string, unknown> = {},
	id = 1,
): Promise<RpcReply> {
	const response = await exports.default.fetch(
		new Request("https://example.com/mcp", {
			method: "POST",
			headers: {
				"content-type": "application/json",
				accept: "application/json, text/event-stream",
				"mcp-protocol-version": PROTOCOL_VERSION,
				"mcp-method": method,
				// Only tools/call names a tool, so only it needs this header.
				...(typeof params.name === "string" ? { "mcp-name": params.name } : {}),
			},
			body: JSON.stringify({
				jsonrpc: "2.0",
				id,
				method,
				params: {
					...params,
					_meta: {
						"io.modelcontextprotocol/protocolVersion": PROTOCOL_VERSION,
						"io.modelcontextprotocol/clientInfo": { name: "test", version: "1.0.0" },
						"io.modelcontextprotocol/clientCapabilities": {},
					},
				},
			}),
		}),
	);
	return (await response.json()) as RpcReply;
}
