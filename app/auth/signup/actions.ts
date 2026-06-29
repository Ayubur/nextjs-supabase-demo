"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function signupAction(formData: FormData) {
  const email = String(formData.get("email") || "");
  const password = String(formData.get("password") || "");

  const supabase = await createSupabaseServerClient();

  // Check if email already exists
  const { data: existingUser, error: checkError } = await supabase
    .from("profiles")
    .select("id")
    .eq("email", email)
    .single();

  if (existingUser) {
    return JSON.parse(
      JSON.stringify({
        data: null,
        error: { message: "Email already registered. Please log in." },
      }),
    );
  }

  // Create auth user
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${process.env.NEXT_PUBLIC_BASE_URL}/auth/callback`,
    },
  });

  return JSON.parse(
    JSON.stringify({
      data,
      error,
    }),
  );
}
