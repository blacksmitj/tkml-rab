import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Session cookie
  const session = request.cookies.get("tkml_session")?.value;

  // Protected paths (only /admin routes)
  const isProtectedPath = pathname.startsWith("/admin");
  const isLoginPath = pathname === "/login";

  if (isProtectedPath && !session) {
    // Redirect to login page
    const loginUrl = new URL("/login", request.url);
    return NextResponse.redirect(loginUrl);
  }

  if (isLoginPath && session) {
    // Redirect to admin dashboard if already logged in
    const adminUrl = new URL("/admin", request.url);
    return NextResponse.redirect(adminUrl);
  }

  return NextResponse.next();
}

// Config to specify matching paths
export const config = {
  matcher: [
    "/admin/:path*",
    "/login",
  ],
};
