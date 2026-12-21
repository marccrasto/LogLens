// Every call to the API goes through request(), so error handling lives in one place.

export class ApiError extends Error {
  constructor(status, message, requestId) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.requestId = requestId;
  }
}

// TODO F2: request() with proper error handling
//
// CONTRACT
//   request(path, { params, signal } = {}) -> Promise of the parsed JSON body
//   - params: an object of query parameters; skip keys whose value is
//     undefined, null or '' (so filters that aren't set don't appear in the URL)
//   - signal: an AbortSignal (F3), passed straight to fetch
//   - on a non-2xx response, throw an ApiError with the status, the server's
//     error message, and the X-Request-Id response header
// STEPS
//   1. const url = new URL(path, window.location.origin), then for each param
//      worth keeping: url.searchParams.set(key, value). URLSearchParams handles
//      the encoding (spaces, &, #), so never glue query strings together by hand.
//   2. const response = await fetch(url, { signal, headers: { Accept: 'application/json' } })
//   3. If !response.ok:
//        - try to read the body as JSON to get body.error; if the body isn't
//          JSON (e.g. a 502 HTML page from Nginx), fall back to response.statusText
//        - throw new ApiError(response.status, message, response.headers.get('x-request-id'))
//   4. Otherwise return response.json().
// CHECK: the log table fills in. Then stop the Node API and reload: the status
//   bar should show a readable error, not "undefined".
//
// INTERVIEW Q: Does fetch reject on a 404 or 500?
// A: No. fetch only rejects for network failures (offline, DNS, CORS blocked) or
//    an abort. Any HTTP response, even a 500, resolves, so you must check
//    response.ok (true for 200-299) or response.status yourself. Axios is
//    different: it rejects on non-2xx by default.
// INTERVIEW Q: What does async/await change compared with .then()?
// A: Nothing underneath: it's still promises. await pauses the async function
//    (not the whole page) until the promise settles, so asynchronous code reads
//    top to bottom, and try/catch handles rejected promises.
export async function request(path, { params, signal } = {}) {
  // Your code goes here
  throw new Error('TODO F2: request() not implemented');
}

// TODO F3: cancel stale requests with AbortController
//
// WHAT: A "latest wins" wrapper around request(). Each new call aborts the
//   previous call if it's still in flight.
// WHY: Search "pay", then "payments". If the "pay" response is slower and
//   arrives SECOND, it overwrites the "payments" results, and the table no longer
//   matches the search box. That's a race condition.
// CONTRACT
//   const latest = createLatestRequest()
//   latest(path, options) -> same as request(), but cancels the previous latest() call
//   An aborted call rejects with an error whose name is 'AbortError'. Callers
//   should ignore that error (main.js's loadPage, F7).
// STEPS
//   1. Inside createLatestRequest, keep `let controller = null` (a closure again).
//   2. Return a function (path, options = {}) that:
//      a. calls controller?.abort() (cancels the previous fetch)
//      b. controller = new AbortController()
//      c. returns request(path, { ...options, signal: controller.signal })
// CHECK: in DevTools > Network, set throttling to "Slow 4G" and type quickly
//   (or with F1 off): earlier /api/logs requests show as "(canceled)".
//
// INTERVIEW Q: How do you handle a race condition between two fetches?
// A: Abort the old one with AbortController, or tag each request with an
//    increasing number and ignore responses that aren't the latest. Libraries
//    like React Query and SWR do this for you.
export function createLatestRequest() {
  // Your code goes here
  return (path, options) => request(path, options); // placeholder: nothing is cancelled
}
