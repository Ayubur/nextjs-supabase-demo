"use server";

import { PRODUCTS_PER_PAGE } from "@/lib/constants/ApplicationConstants";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function productsAction(page: number = 1) {
  const supabase = await createSupabaseServerClient();
  const limit = PRODUCTS_PER_PAGE;
  const start = (page - 1) * limit;
  const end = start + limit - 1;
  const { data, error, count } = await supabase
    .from("products")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(start, end);
  return JSON.parse(JSON.stringify({ data, error, count }));
}
