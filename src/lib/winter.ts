/**
 * Where the winter background shows. Home pages and menus have it. Lessons, reviews, games and tests
 * do not, because things that move make it harder to read and think. A page not listed here is calm.
 */
const MENUS = ["/login", "/register", "/forgot-password", "/reset-password", "/jlpt", "/journey", "/play", "/coach", "/listening", "/progress", "/jft", "/skill-test"];
const LEVEL_MENU = /^\/jlpt\/[^/]+(\/[^/]+)?$/;

export type Scene = "home" | "today" | "menu" | null;

/** `hasQuery`: the quiz menu and a running quiz share one address, and only the quiz has a query. */
export function winterScene(pathname: string, hasQuery: boolean): Scene {
  if (pathname === "/") return "home";
  if (pathname === "/dashboard") return "today";
  if (MENUS.includes(pathname) || LEVEL_MENU.test(pathname) || (pathname === "/quizzes" && !hasQuery)) return "menu";
  return null;
}
