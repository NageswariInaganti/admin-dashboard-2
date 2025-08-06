import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  // Get token from localStorage won't work in middleware, so we'll check differently
  const isAuthPage = request.nextUrl.pathname === '/login' || request.nextUrl.pathname === '/signup'
  const isProtectedRoute = request.nextUrl.pathname.startsWith('/dashboard') ||
                          request.nextUrl.pathname.startsWith('/upload') ||
                          request.nextUrl.pathname.startsWith('/genres') ||
                          request.nextUrl.pathname.startsWith('/watch-age')

  // For now, let's allow access to all routes and handle auth in components
  return NextResponse.next()
}

export const config = {
  matcher: ['/dashboard/:path*', '/upload/:path*', '/genres/:path*', '/watch-age/:path*', '/login', '/signup']
}
