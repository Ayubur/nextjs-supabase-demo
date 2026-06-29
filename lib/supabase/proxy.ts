import { createServerClient } from "@supabase/ssr";
import { NextRequest, NextResponse } from "next/server";

const PUBLIC_ROUTES = ["/", "/products"];
const GUEST_ONLY_ROUTES = [
  "/auth/login",
  "/auth/signup",
  "/auth/otp-login",
  "/auth/callback",
];

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );

          supabaseResponse = NextResponse.next({
            request,
          });

          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          );

          Object.entries(headers).forEach(([key, value]) => {
            supabaseResponse.headers.set(key, value);
          });
        },
      },
    },
  );

  // IMPORTANT: Don't add logic before this call.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;

  if (pathname === "/") {
    const url = request.nextUrl.clone();
    url.pathname = "/products";
    return NextResponse.redirect(url);
  }

  const isAuthenticated = !!user;
  const isPublicRoute = PUBLIC_ROUTES.includes(pathname);
  const isGuestOnlyRoute = GUEST_ONLY_ROUTES.includes(pathname);

  // Public routes are accessible by everyone.
  if (isPublicRoute) {
    return supabaseResponse;
  }

  // 3. Allow guest-only routes for guests
  if (!isAuthenticated && isGuestOnlyRoute) {
    return supabaseResponse;
  }

  // Authenticated users should not access login/register.
  if (isAuthenticated && isGuestOnlyRoute) {
    const url = request.nextUrl.clone();
    url.pathname = "/products";
    return NextResponse.redirect(url);
  }

  // Unauthenticated users cannot access protected routes.
  if (!isAuthenticated) {
    const url = request.nextUrl.clone();
    url.pathname = "/auth/otp-login";

    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}
