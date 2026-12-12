import { cloudflareTest } from "@cloudflare/vitest-plugin";
import { defineConfig } from "vite-plus";

export default defineConfig({
	plugins: [cloudflareTest({ config: true })],
	test: {
		// The first request starts the Workers runtime, which can take about 5
		// seconds, right at Vitest's 5-second default. 30 seconds avoids flaky failures.
		testTimeout: 30_000,
	},
});
