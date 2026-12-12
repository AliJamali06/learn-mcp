# Step 01 notes: Hello World MCP server

**Live MCP URL:** https://learn-mcp-step-01.jamali03025889216.workers.dev/mcp

Worker name: `learn-mcp-step-01`. Deployed on 2026-12-12 with `cf deploy` (version `c7cbb742-f2a7-4726-a03e-2ac794f590bf`).

## What it is

A small remote MCP server on Cloudflare Workers, served over Streamable HTTP at `/mcp`. It is stateless: `createMcpHandler` is created once at module level, and a fresh `McpServer` is built for every request (`src/server.ts`). It has two tools:

| Tool | What it does |
| --- | --- |
| `greet` | Takes a `name` and returns `Hello, <name>! Welcome to Stockroom.` |
| `get_time` | Returns the current time. The optional `timezone` is an IANA name and defaults to `Asia/Karachi`. An unknown zone returns a clear tool error. |

## Run, test and deploy

Run everything from inside `step-01-hello-world/`.

| Job | Command |
| --- | --- |
| Install | `npm install` |
| Run locally | `npm run dev` (`cf dev`), then use `http://localhost:5173/mcp` |
| Type-check | `npm run typecheck` (`cf workers types && tsc`) |
| Tests | `npm test` (Vitest in the Workers runtime) |
| Sign in to Cloudflare | `npx cf auth login` (approve it in the browser yourself) |
| Deploy | `npm run deploy` (`cf deploy`) |

To try it by hand before deploying I used the MCP Inspector: `npx @modelcontextprotocol/inspector --server-url http://localhost:5173/mcp --transport http`.

A deploy needs a workers.dev subdomain registered once on the Cloudflare account (dashboard, Workers onboarding page). My first three `cf deploy` runs after registering it still said "register a workers.dev subdomain", and the fourth worked with no change on my side. I think it was a delay on Cloudflare's side, but I did not confirm that.

## What I tested

- **Local tests:** `npm run typecheck` and `npm test` pass (2 test files, 5 tests): four smoke tests (`tools/list`, `greet`, `get_time` default, unknown timezone) and one test that sends 20 concurrent `greet` calls and checks each reply carries its own name and its own request id.
- **Inspector (local):** it connected using the older 2025 protocol style (`initialize`, then `tools/list`), and both tools worked, including the `Mars/Olympus` error. I did not try its modern mode. The modern 2026-07-28 style is covered by the Vitest tests and the live check below.
- **Live URL:** I sent modern 2026-07-28 requests (with the `Mcp-Method` and `Mcp-Name` headers) to the deployed URL. `tools/list` returned both tools, `greet` with `Ayesha` returned the greeting, and `get_time` returned a Karachi time. All three were HTTP 200.
- **Claude:** the custom connector works; the chat used `learn-mcp-step-01` to greet Ayesha and read the time in Karachi and London. Screenshot: `claude.png`.
- **ChatGPT:** the custom MCP server works; ChatGPT showed "Connector actions successful" and the `greet` reply. Screenshot: `chatgpt.png`. Its time answer used a clock card, and I cannot tell from the screenshot whether that came from `get_time` or from ChatGPT itself, so I only claim `greet` there.

## Experiments: breaking the design on purpose

I wanted to see the "fresh server per request" rule fail, so I temporarily broke it, ran `npm test`, and restored the files (checked by file hash, `git status` and a passing test run).

1. **Shared module-level `McpServer`, nothing else changed:** all 5 tests still passed. So the concurrency test alone did not catch the mistake. `greet` finishes instantly, so the 20 calls never really overlapped.
2. **Same break plus a 50 ms delay inside `greet`:** the concurrency test failed. One call came back as `{ code: -32603, message: "Internal server error" }`. The other calls and the four smoke tests were fine.

What I conclude, and what I do not: a server shared between requests can fail when requests overlap, and the test can catch that, but only when the tool takes some time. I did not investigate why it fails (my guess is that one server object cannot serve overlapping requests), and I saw an error, not a mixed-up greeting. The delay was only in the experiment and is not in the final code. The shipped test has no delay, so on its own it would not catch this mistake with a fast tool.

## How the project was set up

- **Scaffold:** `cf init` treats a non-empty folder as an existing project, so I generated the scaffold in a scratch folder outside the repo (`--no-install`), read the files, and copied eight of them in. `README.md` was never touched.
- **Changes to the scaffold:** removed the sample `WORLD` binding; set `compatibilityDate` to `2026-12-12` (the scaffold had `2026-12-08`); changed the `typecheck` script from `vp check --no-fmt --no-lint` to `cf workers types && tsc`, as AGENTS.md asks; added `node` to the tsconfig `types`; raised the Vitest timeout to 30 s because the Workers runtime takes about 5 s to start.
- **Build tool:** I kept Vite+ (`vp`, `vite-plus`), the wrapper that `cf init` chose, for building and testing.
- **Versions:** Node 26.15.0, npm 11.21.3, `cf` 1.1.0, TypeScript 7.0.2, `agents` 0.36.0, `@modelcontextprotocol/server` 2.4.0 (SDK v2, not v1), Zod 4.6.7. Dependencies are pinned to exact versions.

## Open items and known risks

- **Vite+ security advisory, not fixed.** `npm audit` reports 1 high-severity issue in `vite-plus` 1.5.0 and earlier: shell-command injection through an unchecked registry version string, and code execution through an unverified package-manager download. The only fix offered is `npm audit fix --force`, which jumps to `vite-plus` 1.10.0, outside the pinned version range and a breaking change to the build tool. I left it because it affects a development tool, not the deployed Worker. That reasoning is my judgement and I have not verified it. I will revisit it when I can test a newer version.
- **Three install scripts left unapproved.** npm 11 blocks install scripts by default. I did not approve the scripts for `workerd`, `esbuild` and `core-js-pure`. Tests, `cf dev` and `cf deploy` all still worked without them.
- **Cloudflare login is stored in a plain file.** Windows has no OS keyring the CLI can use, so `cf auth login` saved the login as a plain file in my user folder (`AppData\Roaming\xdg.config\cloudflare\config\default.json`). I did not open it. The login asked for a very wide set of permissions and expires after about an hour. Remove it with `npx cf auth logout` when I am done with the bootcamp. My Cloudflare account ID is not written anywhere in this repo.
- **Node 26.15.0.** I run Node 26.15.0, which satisfies `cf` 1.1.0 and the `engines` range in `package.json`.
- **Inspector token.** The MCP Inspector printed a one-time session token in my terminal output. It was valid only for that local session and stopped working when the Inspector was stopped.

## Reflection

<!-- Write three lines in your own words: what you learned, what was hard and how you got past it, and what you will learn next on your own. -->
- What I learned: A server must be created fresh for every request, otherwise overlapping requests can fail. I proved it with a concurrent test and a deliberate break.
- What was hard and how I got past it: Cloudflare said my workers.dev subdomain was missing even after I registered it. I checked the dashboard and retried, and the deploy worked.
- What I will learn next on my own: How to add sign-in to the server so each company's staff only see their own data.