import { useEffect, useSyncExternalStore } from "react";

/*
 * A deliberately tiny router: the site only has the home page, the project / film
 * detail pages and the admin app, so react-router would be overkill.
 *
 *  - navigate(to)            push a new entry without reloading the page
 *  - goHome(hash)            "Back" button of the detail pages: returns to the exact
 *                            scroll position the visitor left (or to the #section)
 *  - useRoute()              { path, hash, stamp } and re-renders on every navigation
 *  - useLinkInterceptor()    makes ordinary <a href="/..."> clicks client side
 *  - itemPath / parseItemSlug  URL helpers for /projects/... and /films/...
 */

const normalize = (path) => path.replace(/\/+$/, "") || "/";
const isBrowser = typeof window !== "undefined";

const scrollMemory = new Map();
const listeners = new Set();
let pendingScroll; // y position to restore after the next navigation
let stamp = 0;
let route = read();

function read() {
  if (!isBrowser) return { path: "/", hash: "", stamp };
  return { path: normalize(window.location.pathname), hash: window.location.hash.slice(1), stamp };
}

function emit() {
  stamp += 1;
  route = read();
  listeners.forEach((fn) => fn());
}

if (isBrowser) {
  window.addEventListener("popstate", () => {
    // Browser back / forward: bring back where the visitor was on that page.
    pendingScroll = scrollMemory.get(normalize(window.location.pathname));
    emit();
  });
}

const subscribe = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
const serverRoute = { path: "/", hash: "", stamp: 0 };

export function useRoute() {
  return useSyncExternalStore(subscribe, () => route, () => serverRoute);
}

export function navigate(to, { replace = false, restore = false } = {}) {
  const url = new URL(to, window.location.origin);
  const target = normalize(url.pathname);
  scrollMemory.set(normalize(window.location.pathname), window.scrollY);
  try { window.history.scrollRestoration = "manual"; } catch { /* not supported */ }
  pendingScroll = restore ? scrollMemory.get(target) : undefined;
  window.history[replace ? "replaceState" : "pushState"](null, "", url.pathname + url.search + url.hash);
  emit();
}

export function goHome(hash = "") {
  navigate("/" + (hash ? "#" + hash : ""), { restore: true });
}

// Called by the page after it has rendered the new route.
export function applyScroll() {
  const y = pendingScroll;
  pendingScroll = undefined;
  const jump = (top) => window.scrollTo({ top, left: 0, behavior: "instant" });
  if (route.path !== "/") return jump(0);
  if (typeof y === "number") return jump(y);
  const target = route.hash && document.getElementById(route.hash);
  if (target) return target.scrollIntoView({ behavior: "instant", block: "start" });
  if (window.history.scrollRestoration === "manual") jump(0);
}

// Turns same-site <a href="/projects/.."> clicks into client side navigations.
export function useLinkInterceptor() {
  useEffect(() => {
    function onClick(event) {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target.closest?.("a[href]");
      if (!link || (link.target && link.target !== "_self") || link.hasAttribute("download")) return;
      const url = new URL(link.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (url.pathname.startsWith("/admin") || url.pathname.startsWith("/api")) return;
      // Same page, other #section: the browser already scrolls there.
      if (normalize(url.pathname) === normalize(window.location.pathname) && url.search === window.location.search) return;
      event.preventDefault();
      navigate(url.pathname + url.search + url.hash);
    }
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
}

/* ------------------------------------------------------------------ */
/* URLs of the detail pages: /projects/<slug>-<id>  and  /films/<slug>-<id> */
/* ------------------------------------------------------------------ */

const slugify = (text = "") =>
  text.toString().normalize("NFKD").toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "").slice(0, 60);

export function itemPath(kind, item, index) {
  const id = item?._id ?? index;
  const slug = slugify(item?.title);
  return "/" + kind + "/" + (slug ? slug + "-" : "") + id;
}

// "/projects/nile-at-dusk-65f0…" → { kind: "projects", id: "65f0…" }
export function parseDetailPath(path) {
  const match = path.match(/^\/(projects|films)\/([^/]+)$/);
  if (!match) return null;
  const slug = decodeURIComponent(match[2]);
  const id = slug.match(/([a-f\d]{24})$/i)?.[1] ?? slug.match(/(?:^|-)(\d+)$/)?.[1];
  return id ? { kind: match[1], id } : { kind: match[1], id: "" };
}
