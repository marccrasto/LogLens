// TODO F4: keep the filters in the URL
//
// WHAT: When the filters change, write them into the address bar
//   (/?q=timeout&service=payments&level=error). On page load, read them back.
// WHY: A refresh keeps your search, you can bookmark it, and you can paste the
//   link to a teammate during an incident ("look at this"). Real log tools work
//   this way.
// CONTRACT
//   FILTER_KEYS lists the filters: q, service, level, day
//   readFiltersFromUrl() -> { q, service, level, day } (missing ones as '')
//   writeFiltersToUrl(filters) -> updates the address bar, no page reload
// STEPS
//   readFiltersFromUrl:
//     1. const params = new URLSearchParams(window.location.search)
//     2. Build an object with params.get(key) ?? '' for each key in FILTER_KEYS.
//   writeFiltersToUrl:
//     1. Make a new URLSearchParams and set only the keys with a non-empty value.
//     2. Build the new URL: the pathname, plus '?' + params.toString() if there are any.
//     3. window.history.replaceState(null, '', newUrl)
// CHECK: search for something, refresh the page: the filters and results come back.
//
// INTERVIEW Q: pushState vs replaceState?
// A: Both change the URL without reloading. pushState adds a new history entry
//    (Back returns to the previous filters); replaceState overwrites the current
//    one. Using pushState for every keystroke would fill Back with dozens of
//    near-identical entries, so replaceState fits here.
// INTERVIEW Q: Where can frontend state live, and how do you choose?
// A: Component memory (lost on refresh), the URL (shareable, survives refresh:
//    good for filters, tabs, pagination), localStorage (survives restarts, this
//    browser only: preferences), and the server (shared, durable: user data).
//    Choose by who needs it and how long it should last.

export const FILTER_KEYS = ['q', 'service', 'level', 'day'];

export function readFiltersFromUrl() {
  // Your code goes here
  return { q: '', service: '', level: '', day: '' }; // placeholder
}

export function writeFiltersToUrl(filters) {
  // Your code goes here
}
