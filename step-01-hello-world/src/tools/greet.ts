import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";

// One Zod schema gives us the TypeScript type, the runtime check and the JSON
// Schema the model reads. Wrapped in z.object() because SDK v2 deprecates bare shapes.
const Input = z.object({
	name: z
		.string()
		.trim()
		.min(1)
		.max(100)
		.describe("The name of the person to greet, for example Ayesha."),
});

const Output = z.object({
	greeting: z.string().describe("The greeting text."),
});

export function registerGreet(server: McpServer): void {
	server.registerTool(
		"greet",
		{
			title: "Greet a person",
			// The description is a prompt for the model. It says when to use this tool
			// and when not to, so the model does not pick it for time questions.
			description:
				"Greets a person by name with a friendly message. Use it only when the user asks to greet, welcome or say hello to someone. It does not tell the time.",
			inputSchema: Input,
			outputSchema: Output,
			// Hints only: this tool changes nothing and touches nothing outside the server.
			annotations: {
				readOnlyHint: true,
				destructiveHint: false,
				idempotentHint: true,
				openWorldHint: false,
			},
		},
		({ name }) => {
			const greeting = `Hello, ${name}! Welcome to Stockroom.`;
			// A short text summary for the chat, and structured content for programs.
			return {
				content: [{ type: "text", text: greeting }],
				structuredContent: { greeting },
			};
		},
	);
}
