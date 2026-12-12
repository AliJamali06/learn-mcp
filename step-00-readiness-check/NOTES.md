# Step 00 NOTES: Readiness Check

Date: 2026-12-12

## Tool versions

| Tool | Version |
| --- | --- |
| Node.js | v26.15.0 |
| npm | 11.21.3 |
| Git | 2.43.0.windows.1 |
| `npx cf --version` | cf v1.1.0 |

Node 26.15.0 is newer than the docs' "Node 24 LTS, 24.22.1 or later". The `cf` 1.1.0 package accepts `^22.23.0 || ^24.22.0 || ^26.12.0`, so it runs on this version. I have not yet run the MCP Inspector on Node 26, and I will check that in Step 01.

## The seven checks

| Check | Passed? | What I read |
| --- | --- | --- |
| 1. Git and GitHub | In progress: I commit, tag `step-00-done` and push this file myself in GitHub Desktop | Nothing yet |
| 2. The terminal | Yes. Versions printed, `$env:STOCKROOM_ENV` read back as `dev`, and I explained why a new window prints nothing | Nothing, passed the test |
| 3. Reading TypeScript | Yes. Q2 and Q3 right first time. Q1 needed the exact returned value, which I then gave | Nothing, passed the test |
| 4. HTTP, JSON and APIs | Yes. 200, `application/json; charset=utf-8`, `default_branch` is `main`, and a missing repo gives 404 | Nothing, passed the test |
| 5. SQL basics | Yes. One row, `Karachi Foods` with 500, and I named `customers.id` as the primary key and `orders.customer_id` as the foreign key | Nothing, passed the test |
| 6. Keeping secrets safe | Yes, after one correction: production uses `cf workers secrets update NEON_URL` (not Wrangler's `put`) | Nothing, passed the test |
| 7. Working with Claude in a Claude project | Passed with a note (my own report): I have Claude projects but worked in the Code tab on my `learn-mcp` folder. The `mcp-server-dev` plugin was not available to me, so I use the skills in `.claude/skills/`. | Nothing |

## Reflection

- What I learned:I learned the basics of Git and GitHub, terminal commands, TypeScript, HTTP and JSON APIs, SQL queries, and how to keep API secrets safe. I also learned how to use the Cloudflare CLI.
- What was hard and how I got past it:Understanding some terminal commands, SQL queries, and the correct Cloudflare secrets command was challenging. I got past these difficulties by reading the documentation, checking command outputs, and asking questions to understand each step.
- What I will learn next on my own: I will learn how to build MCP servers and MCP apps, connect APIs and databases, and develop practical AI-powered applications using TypeScript and Claude.
