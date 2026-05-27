import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const protectedRoutes: Record<string, string[]> = {
  '/super-admin': ['SUPER_ADMIN'],
  '/admin': ['ADMIN'],
  '/teacher': ['TEACHER'],
};

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  for (const [prefix, roles] of Object.entries(protectedRoutes)) {
    if (pathname.startsWith(prefix)) {
      const token = request.cookies.get('trs_token');
      if (!token) {
        return NextResponse.redirect(new URL('/login', request.url));
      }
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/teacher/:path*', '/super-admin/:path*'],
};
