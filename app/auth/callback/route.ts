import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);

  const code = searchParams.get("code");

  if (!code) {
    return NextResponse.redirect(`${origin}/auth/login`);
  }

  const supabase = await createSupabaseServerClient();

  console.log("Exchanging code for session:", code);

  const { error } = await supabase.auth.exchangeCodeForSession(code);

  console.log("Exchange result:", { error });

  if (error) {
    return NextResponse.redirect(`${origin}/auth/login`);
  }

  return NextResponse.redirect(`${origin}/products`);
}
