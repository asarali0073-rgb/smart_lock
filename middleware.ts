import { NextResponse, type NextRequest } from 'next/server';
import { ADMIN_COOKIE, verifySessionToken } from '@/lib/auth';

// Everything under /admin needs a valid session, except the login page itself.
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const authed = await verifySessionToken(request.cookies.get(ADMIN_COOKIE)?.value);
  const isLogin = pathname === '/admin/login';

  let response: NextResponse;
  if (!authed && !isLogin) {
    response = NextResponse.redirect(new URL('/admin/login', request.url));
  } else if (authed && isLogin) {
    response = NextResponse.redirect(new URL('/admin', request.url));
  } else {
    response = NextResponse.next();
  }
  response.headers.set('X-Robots-Tag', 'noindex, nofollow');
  response.headers.set('Cache-Control', 'no-store');
  return response;
}

export const config = { matcher: ['/admin', '/admin/:path*'] };
