import i18nConfig from '@app/i18nConfig';
import { isProtectedPath } from '@utils/protected-routes';
import { NextRequest, NextResponse } from 'next/server';
import { i18nRouter } from 'next-i18n-router';

import { envs } from '../middleware-envs';

export async function proxy(req: NextRequest) {
  const { pathname, origin } = req.nextUrl;

  if (pathname === '/admin') {
    return NextResponse.redirect(new URL(envs.adminUrl));
  }

  // The setting is a comma-separated string of path prefixes, so a plain includes() would match substrings

  if (isProtectedPath(pathname, envs.protectedRoutes)) {
    const cookieName = 'connect.sid';
    const token = req.cookies.get(cookieName)?.value ?? '';

    // If the backend does not answer, nobody can say the user is signed in. The login page shows
    // what went wrong instead of the request crashing here.
    let status: number;
    try {
      const response = await fetch(`${envs.apiUrl}/me`, {
        cache: 'no-cache',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
          Cookie: `${cookieName}=${encodeURIComponent(token)}`,
        },
      });
      status = response.status;
    } catch (error) {
      console.error('Could not check the session with the backend', error);
      status = 503;
    }

    if (status >= 500) {
      const loginUrl = new URL(`${envs.basePath}/login`, origin);
      loginUrl.searchParams.set('path', pathname);
      loginUrl.searchParams.set('failMessage', 'SERVICE_UNAVAILABLE');
      return NextResponse.redirect(loginUrl);
    }

    if (status === 401) {
      const loginUrl = new URL(`${envs.basePath}/login`, origin);
      loginUrl.searchParams.set('path', pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  req.headers.set('x-path', pathname);
  return i18nRouter(req, i18nConfig);
}

export const config = {
  matcher: '/((?!api|static|.*\\..*|_next).*)',
};
