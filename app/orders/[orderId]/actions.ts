"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function orderDetailsAction(orderId: string) {
  const supabase = await createSupabaseServerClient();

  // Fetch the order together with its items in a single query
  const { data, error } = await supabase
    .from("orders")
    .select("*, order_items(*, products(id, name, image))") // Fetch order items and their associated products
    .eq("id", orderId)
    .single();

  return { data, error };
}
