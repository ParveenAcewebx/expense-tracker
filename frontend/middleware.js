import { NextResponse } from 'next/server';

const publicPaths = ['/login', '/set-password', '/reset-password', '/forgot-password'];

export function middleware(request) {
  const { pathname } = request.nextUrl;

  // Allow public paths
  if (publicPaths.some((path) => pathname.startsWith(path))) {
    return NextResponse.next();
  }

  // Allow static files and API routes
  if (pathname.startsWith('/_next') || pathname.startsWith('/api') || pathname.startsWith('/uploads')) {
    return NextResponse.next();
  }

  // Check for auth cookie (UX protection only — backend independently verifies JWT)
  const token = request.cookies.get('token')?.value;

  if (!token && pathname !== '/') {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
