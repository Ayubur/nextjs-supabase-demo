"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export async function loginAction(formData: FormData) {
  const email = String(formData.get("email") || "");
  const password = String(formData.get("password") || "");

  const supabase = await createSupabaseServerClient();
  const result = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  return JSON.parse(JSON.stringify({ data: result.data, error: result.error }));
}
