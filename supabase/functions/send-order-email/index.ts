import { serve } from "https://deno.land/std@0.177.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface EmailItem {
  name: string;
  price: number;
  quantity: number;
}

interface EmailPayload {
  orderId: string;
  userEmail: string;
  items: EmailItem[];
  totalAmount: number;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const { orderId, userEmail, items, totalAmount }: EmailPayload =
      await req.json();

    const resendApiKey = Deno.env.get("RESEND_API_KEY");
    if (!resendApiKey) {
      throw new Error("RESEND_API_KEY is not configured");
    }

    const itemRows = items
      .map(
        (item) => `
        <tr>
          <td style="padding:10px 8px;border-bottom:1px solid #e5e7eb;">${item.name}</td>
          <td style="padding:10px 8px;border-bottom:1px solid #e5e7eb;text-align:center;">${item.quantity}</td>
          <td style="padding:10px 8px;border-bottom:1px solid #e5e7eb;text-align:right;">$${(item.price * item.quantity).toFixed(2)}</td>
        </tr>`
      )
      .join("");

    const html = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="margin:0;padding:0;background:#f9fafb;font-family:Arial,sans-serif;">
  <div style="max-width:600px;margin:40px auto;background:#fff;border-radius:8px;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,.1);">
    <div style="background:#1d4ed8;padding:32px 40px;">
      <h1 style="margin:0;color:#fff;font-size:24px;">Order Confirmed!</h1>
      <p style="margin:8px 0 0;color:#bfdbfe;font-size:14px;">Thank you for shopping with ShopEase</p>
    </div>
    <div style="padding:32px 40px;">
      <p style="margin:0 0 24px;color:#374151;">Hi there! Your order has been placed successfully.</p>
      <div style="background:#f3f4f6;border-radius:6px;padding:12px 16px;margin-bottom:24px;">
        <span style="color:#6b7280;font-size:13px;">Order ID</span><br>
        <span style="color:#111827;font-weight:600;font-size:15px;">${orderId}</span>
      </div>
      <table style="width:100%;border-collapse:collapse;">
        <thead>
          <tr style="background:#f3f4f6;">
            <th style="padding:10px 8px;text-align:left;color:#374151;font-size:13px;">Product</th>
            <th style="padding:10px 8px;text-align:center;color:#374151;font-size:13px;">Qty</th>
            <th style="padding:10px 8px;text-align:right;color:#374151;font-size:13px;">Price</th>
          </tr>
        </thead>
        <tbody>${itemRows}</tbody>
      </table>
      <div style="text-align:right;margin-top:16px;padding-top:16px;border-top:2px solid #e5e7eb;">
        <span style="font-size:18px;font-weight:700;color:#111827;">Total: $${totalAmount.toFixed(2)}</span>
      </div>
      <p style="margin:32px 0 0;color:#6b7280;font-size:13px;">
        Questions about your order? Reply to this email and we'll be happy to help.
      </p>
    </div>
  </div>
</body>
</html>`;

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "ShopEase <onboarding@resend.dev>",
        to: userEmail,
        subject: `Order Confirmed – #${orderId}`,
        html,
      }),
    });

    if (!res.ok) {
      const detail = await res.text();
      throw new Error(`Resend error: ${detail}`);
    }

    const result = await res.json();

    return new Response(
      JSON.stringify({ success: true, emailId: result.id }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    console.error("send-order-email error:", err);
    return new Response(
      JSON.stringify({ success: false, error: (err as Error).message }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 500,
      }
    );
  }
});