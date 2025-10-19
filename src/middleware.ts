/**
 * Next.js Middleware
 * Handles authentication and multi-tenant subdomain routing
 */

import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { auth } from "@/lib/auth";

// Reserved subdomains that cannot be used for coach profiles
const RESERVED_SUBDOMAINS = [
  "www",
  "app",
  "api",
  "admin",
  "blog",
  "docs",
  "help",
  "support",
  "status",
  "marketplace",
  "dashboard",
  "settings",
  "auth",
  "login",
  "signup",
  "register",
];

export default auth((req) => {
  const url = req.nextUrl;
  const hostname = req.headers.get("host") || "";
  const searchParams = url.searchParams.toString();
  const path = `${url.pathname}${searchParams ? `?${searchParams}` : ""}`;

  // Get subdomain
  const subdomain = getSubdomain(hostname);

  // ============================================
  // SUBDOMAIN ROUTING (Coach Profiles)
  // ============================================

  if (subdomain && !RESERVED_SUBDOMAINS.includes(subdomain)) {
    // Rewrite to coach profile page
    // E.g., coach-ahmed.coachos.com -> /coach/[subdomain]
    return NextResponse.rewrite(
      new URL(`/coach/${subdomain}${path}`, req.url)
    );
  }

  // ============================================
  // AUTHENTICATION PROTECTION
  // ============================================

  const isAuthenticated = !!req.auth;
  const isAuthPage =
    path.startsWith("/auth/") ||
    path.startsWith("/api/auth/") ||
    path === "/";

  // Protected routes (require authentication)
  const protectedRoutes = [
    "/dashboard",
    "/clients",
    "/sessions",
    "/insights",
    "/settings",
    "/onboarding",
  ];

  const isProtectedRoute = protectedRoutes.some((route) =>
    path.startsWith(route)
  );

  // Redirect unauthenticated users to sign in
  if (!isAuthenticated && isProtectedRoute) {
    const signInUrl = new URL("/auth/signin", req.url);
    signInUrl.searchParams.set("callbackUrl", path);
    return NextResponse.redirect(signInUrl);
  }

  // Redirect authenticated users away from auth pages
  if (isAuthenticated && isAuthPage && path !== "/") {
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }

  // ============================================
  // ROLE-BASED ACCESS CONTROL
  // ============================================

  if (isAuthenticated && req.auth?.user) {
    const userRole = req.auth.user.role;

    // Admin-only routes
    if (path.startsWith("/admin") && userRole !== "SUPER_ADMIN") {
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }

    // Client portal routes (clients only)
    if (path.startsWith("/portal") && userRole !== "CLIENT") {
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }

    // Coach-only routes
    const coachOnlyRoutes = [
      "/dashboard",
      "/clients",
      "/sessions",
      "/insights",
    ];
    const isCoachRoute = coachOnlyRoutes.some((route) =>
      path.startsWith(route)
    );

    if (isCoachRoute && userRole === "CLIENT") {
      return NextResponse.redirect(new URL("/portal", req.url));
    }
  }

  return NextResponse.next();
});

/**
 * Extract subdomain from hostname
 */
function getSubdomain(hostname: string): string | null {
  // Remove port if present
  const host = hostname.split(":")[0];

  // Split by dots
  const parts = host.split(".");

  // If localhost or IP address, no subdomain
  if (
    host === "localhost" ||
    host.startsWith("192.168.") ||
    host.startsWith("127.0.0.1") ||
    parts.length < 3
  ) {
    return null;
  }

  // Return first part (subdomain)
  return parts[0];
}

// Configure which routes middleware should run on
export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
