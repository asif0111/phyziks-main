import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const response = NextResponse.next();
  const { pathname } = request.nextUrl;
  const nonPublicPaths = [
    '/admin',
    '/analytics',
    '/create-post',
    '/create-quiz',
    '/create-iit-question',
    '/edit-quiz',
    '/edit-iit-question',
    '/favorites',
    '/search-demo',
  ];

  if (nonPublicPaths.includes(pathname) || pathname.startsWith('/demo/')) {
    response.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
  }

  return response;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
