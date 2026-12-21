// TODO F1: debounce
//
// WHAT: Wrap a function so it only runs once calls have STOPPED for `waitMs`.
//   Typing "timeout" fires 7 input events; debounced at 300 ms, the search runs
//   once, 300 ms after the last key.
// WHY HERE: The search box (main.js). Without it, every keystroke sends a
//   request, wasting requests and making results flicker. Until you write this,
//   main.js still works; it just searches on every key. Watch the Network tab
//   in DevTools before and after.
// CONTRACT
//   const debounced = debounce(fn, waitMs)
//   debounced(...args)   schedules fn(...args) for waitMs from now, cancelling
//                        any call that's still waiting
//   debounced.cancel()   cancels a waiting call
// STEPS
//   1. Declare `let timerId` inside debounce (outside the returned function).
//      This is a CLOSURE: every call to `debounced` sees the same timerId.
//   2. Return a function (...args) that clearTimeout(timerId), then
//      timerId = setTimeout(() => fn(...args), waitMs).
//      Use `function (...args)` and fn.apply(this, args) if you want `this` to
//      work when it's used as a method; an arrow function is fine for main.js.
//   3. Attach a cancel method: debounced.cancel = () => clearTimeout(timerId).
// CHECK: type quickly in the search box; the Network tab shows ONE /api/logs request.
//
// INTERVIEW Q: Debounce vs throttle?
// A: Debounce waits until calls stop for N ms, then runs ONCE (search-as-you-type,
//    saving a form, resize-end). Throttle runs AT MOST once every N ms while
//    calls keep coming (scroll position, mouse move, progress updates).
// INTERVIEW Q: Why does debounce need a closure?
// A: The timer ID must survive between calls but stay private to this one
//    debounced function. A closure keeps it alive without a global, and two
//    debounced functions each get their own timer.
// INTERVIEW Q: Debounce vs AbortController for search?
// A: They solve different problems and work well together. Debounce reduces how
//    many requests you START. Abort (F3) makes sure a slow OLD response can't
//    overwrite a newer one once requests are in flight.

export function debounce(fn, waitMs) {
  // Your code goes here
  const notDebounced = (...args) => fn(...args); // placeholder: runs immediately
  notDebounced.cancel = () => {};
  return notDebounced;
}
