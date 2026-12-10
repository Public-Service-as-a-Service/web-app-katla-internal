/**
 * NEXT_PUBLIC_PROTECTED_ROUTES is a comma-separated list of path prefixes that need a signed-in
 * user. `/formular` protects `/formular` and everything under it, such as `/formular/lop_sick_leave`,
 * but not `/formularX`. `/` protects every path.
 */
const parseProtectedRoutes = (setting: string): string[] =>
  setting
    .split(',')
    .map((route) => route.trim())
    .filter((route) => route.startsWith('/'))
    .map((route) => (route === '/' ? route : route.replace(/\/+$/, '')));

export const isProtectedPath = (
  pathname: string,
  setting: string = process.env.NEXT_PUBLIC_PROTECTED_ROUTES ?? ''
): boolean =>
  parseProtectedRoutes(setting).some(
    (route) => route === '/' || pathname === route || pathname.startsWith(`${route}/`)
  );
