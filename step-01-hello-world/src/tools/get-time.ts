import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";

// Stockroom's first customers are in Pakistan, so a missing timezone means Karachi.
const DEFAULT_TIMEZONE = "Asia/Karachi";

const Input = z.object({
	timezone: z
		.string()
		.trim()
		.min(1)
		.max(64)
		.optional()
		.describe(
			`An IANA timezone name such as Asia/Karachi, Europe/London or America/New_York. Defaults to ${DEFAULT_TIMEZONE}.`,
		),
});

const Output = z.object({
	timezone: z.string().describe("The timezone that was used."),
	iso: z.string().describe("The current moment in UTC, as an ISO 8601 string."),
	local: z.string().describe("The current date and time in that timezone, in words."),
});

export function registerGetTime(server: McpServer): void {
	server.registerTool(
		"get_time",
		{
			title: "Get the current time",
			description: `Returns the current date and time. Use it for any question about what time or date it is now, in any city or timezone. The optional timezone is an IANA name such as Asia/Karachi or Europe/London; if omitted, ${DEFAULT_TIMEZONE} is used.`,
			inputSchema: Input,
			outputSchema: Output,
			annotations: { readOnlyHint: true, openWorldHint: false },
		},
		({ timezone }) => {
			const zone = timezone ?? DEFAULT_TIMEZONE;
			// Read the clock inside the call, never at module level: a value saved at
			// module level would be frozen when the Worker started.
			const now = new Date();
			let local: string;
			try {
				local = new Intl.DateTimeFormat("en-GB", {
					timeZone: zone,
					dateStyle: "full",
					timeStyle: "long",
				}).format(now);
			} catch {
				// Intl throws for an unknown zone. Return a clear error the model can
				// read and fix on its next try, instead of an opaque failure.
				return {
					isError: true,
					content: [
						{
							type: "text",
							text: `Unknown timezone "${zone}". Use an IANA name such as Asia/Karachi, Europe/London or America/New_York.`,
						},
					],
				};
			}
			const result = { timezone: zone, iso: now.toISOString(), local };
			return {
				content: [{ type: "text", text: `${local} (${zone})` }],
				structuredContent: result,
			};
		},
	);
}
