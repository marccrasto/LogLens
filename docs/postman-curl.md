# Postman and curl

You'll test every endpoint twice: with **curl** (fast, scriptable, what you'll use on servers and in CI) and with **Postman** (saved requests, variables, automated tests, shareable collections). Do the curl exercise for an endpoint as soon as its TODO is done, then add it to Postman.

## curl essentials

| Flag | What it does |
|---|---|
| `-i` | Show the response headers (status line, `X-Request-Id`, `Retry-After`) |
| `-s` | Silent: hide the progress bar |
| `-X POST` | Set the method (`-d` already implies POST) |
| `-H 'name: value'` | Add a request header |
| `-d '...'` | Send a body. Add `-H 'content-type: application/json'` for JSON |
| `-d @file.json` | Send a file's contents as the body |
| `-o /dev/null -w "%{http_code}\n"` | Print only the status code |
| `-w "%{time_total}\n"` | Print how long the request took (great for Q-stage before/after) |
| `-v` | Verbose: the full conversation, including the request it sent |
| `--fail` (`-f`) | Exit non-zero on HTTP errors. Useful in scripts (C6's health check) |

Quote URLs that contain `&` or `?`, or the shell will treat them as its own syntax: `curl "localhost:3000/api/logs?level=error&limit=5"`.

Pretty-print JSON with `| python3 -m json.tool` or `| jq` (add jq to devbox.json). With jq you can pull one field out: `| jq -r .next_cursor`.

## curl exercises

Work through these as you finish each TODO. Write the command yourself first, then compare with the hint.

1. **Health with your own request ID (M1).** Send `X-Request-Id: from-curl-1` and confirm it comes back. Then send an invalid one.
2. **Search (L1).** Errors from `payments`, 5 per page. Then fetch page 2 using `next_cursor`.
   Hint: save the cursor in a shell variable: `CURSOR=$(curl -s "..." | jq -r .next_cursor)`.
3. **Detail (L2).** Fetch one id from exercise 2. Then try an id that doesn't exist and `abc`. Note the three status codes.
4. **Ingest (L3).** POST two logs for `payments`, newest first, from a file: put the JSON array in `batch.json` and use `-d @batch.json`. Then GET `/api/timeline?services=payments` and confirm they come back oldest first.
5. **XSS check (F5).** POST a log whose message is `<b>bold?</b><img src=x onerror=alert(1)>`. Open the UI: it must show as plain text.
6. **Validation (M3).** POST a batch with a bad level and no message. Read the `details` array.
7. **Rate limit (M2).** Loop 25 POSTs, printing only status codes, and watch 400s turn into 429s. Then repeat one with `-i` and find `Retry-After`.
8. **Timing (Q stage).** `curl -s -o /dev/null -w "%{time_total}\n" "localhost:3000/api/logs?day=2026-12-18"` before and after Q3. Same for `/api/services` before and after Q4.
9. **FastAPI direct vs through Node (X1).** Call `localhost:8000/analytics/latency` and `localhost:3000/api/analytics/latency`, both with `X-Request-Id: trace-me-2`, then find `trace-me-2` in both services' logs.
10. **FastAPI validation.** `?hours=0` and `?bucket=week`: read the 422 body FastAPI generates.

## Postman

### Setup
1. Import `postman/LogLens.postman_collection.json` and `postman/LogLens.local.postman_environment.json` (Import button, top left).
2. Select the **LogLens local** environment (top right). `{{baseUrl}}` and `{{pyUrl}}` now resolve.
3. Open **Node API → Health** and click **Send**. Then open the **Tests** tab of the request (in newer Postman versions, **Scripts → Post-response**) to see the three example tests, and the **Test Results** tab of the response to see them pass.

### Build the rest of the collection
For each endpoint in the folder descriptions:

1. **Variables, not hard-coded values.** Use `{{baseUrl}}/api/logs?...`. Later, add a second environment ("LogLens AWS") with the EC2 address and run the same collection against production.
2. **Query params in the Params tab**, not typed into the URL. You can tick them on and off.
3. **Chain requests with scripts.** In **Search logs**, save values for the next request:
   ```js
   const body = pm.response.json();
   pm.environment.set('cursor', body.next_cursor);
   pm.environment.set('logId', body.items[0].id);
   ```
   Then **Next page** uses `cursor={{cursor}}`, and **Get one log** uses `/api/logs/{{logId}}`.
4. **Write tests for every request**, at least: the status code, the shape of the body, and one business rule. Examples:
   - Search: every item has `level === 'error'` when you filtered by error.
   - Timeline: `created_at` values are in ascending order (this checks your algorithms through the API).
   - Error cases: the status is 400 and `details` is an array.
5. **Ingest body:** Body tab → raw → JSON. Use dynamic variables so each run is unique: `"request_id": "{{$randomUUID}}"`, `"created_at": "{{$isoTimestamp}}"`.
6. **Collection Runner:** right-click the collection → Run. It runs every request in order with its tests. Set iterations to 25 on the Ingest request to see the rate limiter.
7. **Export** the finished collection back into `postman/` and commit it, so the API's documentation lives in the repo.

Bonus: run the collection in CI with **Newman** (Postman's command-line runner) against the Docker Compose stack: `npx newman run postman/LogLens.postman_collection.json -e postman/LogLens.local.postman_environment.json`.

### Interview questions

**Q: How do you test an API by hand, and how do you automate it?**
A: By hand: curl or Postman, checking status codes, headers and body for normal and error cases. Automated: tests in code (Jest + Supertest, pytest + TestClient) run in CI, plus a Postman collection run with Newman as an API-level smoke test against a deployed environment.

**Q: What's the difference between PUT, PATCH and POST? Which are idempotent?**
A: POST creates (or triggers an action); calling it twice usually creates two things, so it's not idempotent. PUT replaces a resource entirely; repeating it gives the same result, so it is idempotent. PATCH changes part of a resource; it may or may not be idempotent depending on the change. GET, PUT and DELETE are idempotent; GET is also "safe" (no side effects).

**Q: What's in an HTTP request and response?**
A: Request: method, URL (path + query string), headers (Content-Type, Authorization, custom ones like X-Request-Id), and an optional body. Response: status code, headers (Content-Type, Retry-After, caching headers), and a body. `curl -v` shows all of it.
