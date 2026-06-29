"use server";

import { getCurrentUser } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function createOrderAction({
  items,
  total_amount,
}: {
  items: any[];
  total_amount: number;
}) {
  const user = await getCurrentUser();
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .rpc("create_order_with_items", {
      p_user_id: user?.id,
      p_total_amount: total_amount,
      p_items: items,
    })
    .single();

  return JSON.parse(JSON.stringify({ data, error }));
}
