"use server";

import { getCurrentUser } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { CartItem } from "@/lib/store/cart";

export default async function createOrderAction({
  cartItems,
  total_amount,
}: {
  cartItems: CartItem[];
  total_amount: number;
}) {
  const user = await getCurrentUser();
  const supabase = await createSupabaseServerClient();

  const rpcItems = cartItems.map((item) => ({
    productId: item.id,
    price: item.price,
    quantity: item.quantity,
  }));

  const { data, error } = await supabase
    .rpc("create_order_with_items", {
      p_user_id: user?.id,
      p_total_amount: total_amount,
      p_items: rpcItems,
    })
    .single();

  if (!error && data && user?.email) {
    const orderId =
      typeof data === "object" && data !== null && "order_id" in data
        ? (data as any).order_id
        : null;

    if (orderId) {
      supabase.functions
        .invoke("send-order-email", {
          body: {
            orderId,
            userEmail: user.email,
            items: cartItems.map((item) => ({
              name: item.name,
              price: item.price,
              quantity: item.quantity,
            })),
            totalAmount: total_amount,
          },
        })
        .catch((err) => {
          console.error("Failed to send order confirmation email:", err);
        });
    }
  }

  return JSON.parse(JSON.stringify({ data, error }));
}