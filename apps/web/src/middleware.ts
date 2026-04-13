import { NextResponse } from 'next/server';

// Auth is handled client-side via AuthContext + useEffect redirects.
// Middleware intentionally does nothing here.
export function middleware() {
  return NextResponse.next();
}

export const config = {
  matcher: [],
};
