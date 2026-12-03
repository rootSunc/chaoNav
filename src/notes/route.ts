export type Route =
  | { readonly name: "home" }
  | { readonly name: "projects" }
  | { readonly name: "notes" }
  | { readonly name: "note"; readonly id: string }
  | { readonly name: "missing" };

/** `/` is the front page. Anything unrecognised is a missing page, still on this site. */
export function parseRoute(pathname: string): Route {
  let path = pathname;
  try {
    path = decodeURIComponent(pathname);
  } catch {
    path = pathname;
  }
  path = path.replace(/\/+$/, "") || "/";
  if (path === "/projects") return { name: "projects" };
  if (path === "/notes") return { name: "notes" };
  if (path.startsWith("/notes/")) {
    return { name: "note", id: path.slice("/notes/".length) };
  }
  if (path === "/") return { name: "home" };
  return { name: "missing" };
}
