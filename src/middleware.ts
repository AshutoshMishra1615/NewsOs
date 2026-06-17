import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

export async function middleware(req: NextRequest) {
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  
  if (!token) {
    const url = new URL("/login", req.url);
    url.searchParams.set("callbackUrl", encodeURI(req.url));
    return NextResponse.redirect(url);
  }

  const role = token.role as string;
  const path = req.nextUrl.pathname;

  // Protect Admin routes
  if (path.startsWith("/admin") && role !== "ADMIN") {
    return NextResponse.redirect(new URL("/", req.url));
  }

  // Protect Studio routes
  if (path.startsWith("/studio") && !["ADMIN", "EDITOR", "LAYOUT_DESIGNER"].includes(role)) {
    return NextResponse.redirect(new URL("/", req.url));
  }

  // Protect Ads routes
  if (path.startsWith("/ads") && !["ADMIN", "EDITOR", "ADVERTISER"].includes(role)) {
    return NextResponse.redirect(new URL("/", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/studio/:path*",
    "/ads/:path*",
    "/editions/:path*",
    // Note: /articles is accessible to REPORTERs as well, so we don't strict block it here.
    // Specific article actions will be protected via checkPermission in Server Actions.
  ]
};
