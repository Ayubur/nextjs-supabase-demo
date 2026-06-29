"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function sendOtpAction(email: string) {
  const supabase = await createSupabaseServerClient();
  if (!email || !email.includes("@")) {
    return { error: { message: "Invalid email address" } };
  }
  const { data, error } = await supabase.auth.signInWithOtp({
    email: email,
    options: {
      shouldCreateUser: true,
    },
  });
  return JSON.parse(JSON.stringify({ data, error }));
}

export async function verifyOtpAction(email: string, otp: string) {
  const supabase = await createSupabaseServerClient();
  if (!email || !email.includes("@")) {
    return { error: { message: "Invalid email address" } };
  }
  if (!otp || otp.length !== 6) {
    return { error: { message: "Invalid OTP" } };
  }
  const { data, error } = await supabase.auth.verifyOtp({
    email: email,
    token: otp,
    type: "email",
  });
  return JSON.parse(JSON.stringify({ data, error }));
}