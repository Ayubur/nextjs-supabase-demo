"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import Link from "next/link";
import { Cart } from "@/components/Cart";
import { useCartStore } from "@/lib/store/cart";
import { useAuthStore } from "@/lib/store/auth";
import createOrderAction from "./actions";

export default function CheckoutPage() {
  const router = useRouter();
  const { items, getTotalPrice, clearCart } = useCartStore();
  const { user } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [cardInfo, setCardInfo] = useState({
    cardNumber: "",
    expiry: "",
    cvc: "",
    name: "",
  });
  const [shippingInfo, setShippingInfo] = useState({
    address: "",
    city: "",
    postalCode: "",
    country: "",
  });

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();

    if (items.length === 0) {
      alert("Your cart is empty!");
      return;
    }

    try {
      setLoading(true);

      const { data, error } = await createOrderAction({
        items: items.map((item) => ({
          productId: item.id,
          price: item.price,
          quantity: item.quantity,
        })),
        total_amount: getTotalPrice(),
      });

      if (error) throw error;

      clearCart();

      console.log("Order created successfully:", data);

      const orderId =
        typeof data === "object" && data !== null && "order_id" in data
          ? (data as any).order_id
          : "Unknown";
      alert("Order placed successfully! Order ID: " + orderId);
      router.push("/");
    } catch (err: any) {
      alert("Checkout failed: " + (err.message || "Unknown error"));
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600 mb-4">
          Please log in to proceed with checkout
        </p>
        <Link href="/auth/login" className="text-blue-600 hover:underline">
          Go to Login
        </Link>
      </div>
    );
  }

  return (
    <div className="grid lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2">
        <h1 className="text-3xl font-bold mb-8">Checkout</h1>

        <form onSubmit={handleCheckout} className="space-y-8">
          {/* Shipping Information */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4">Shipping Address</h2>
            <div className="space-y-4">
              <input
                type="text"
                placeholder="Street Address"
                value={shippingInfo.address}
                onChange={(e) =>
                  setShippingInfo({ ...shippingInfo, address: e.target.value })
                }
                required
                className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-600"
              />
              <div className="grid grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="City"
                  value={shippingInfo.city}
                  onChange={(e) =>
                    setShippingInfo({ ...shippingInfo, city: e.target.value })
                  }
                  required
                  className="px-4 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-600"
                />
                <input
                  type="text"
                  placeholder="Postal Code"
                  value={shippingInfo.postalCode}
                  onChange={(e) =>
                    setShippingInfo({
                      ...shippingInfo,
                      postalCode: e.target.value,
                    })
                  }
                  required
                  className="px-4 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-600"
                />
              </div>
              <input
                type="text"
                placeholder="Country"
                value={shippingInfo.country}
                onChange={(e) =>
                  setShippingInfo({ ...shippingInfo, country: e.target.value })
                }
                required
                className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-600"
              />
            </div>
          </div>

          {/* Payment Information */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4">Payment Method</h2>
            <div className="space-y-4">
              <input
                type="text"
                placeholder="Cardholder Name"
                value={cardInfo.name}
                onChange={(e) =>
                  setCardInfo({ ...cardInfo, name: e.target.value })
                }
                required
                className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-600"
              />
              <input
                type="text"
                placeholder="Card Number"
                value={cardInfo.cardNumber}
                onChange={(e) =>
                  setCardInfo({ ...cardInfo, cardNumber: e.target.value })
                }
                required
                className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-600"
              />
              <div className="grid grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="MM/YY"
                  value={cardInfo.expiry}
                  onChange={(e) =>
                    setCardInfo({ ...cardInfo, expiry: e.target.value })
                  }
                  required
                  className="px-4 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-600"
                />
                <input
                  type="text"
                  placeholder="CVC"
                  value={cardInfo.cvc}
                  onChange={(e) =>
                    setCardInfo({ ...cardInfo, cvc: e.target.value })
                  }
                  required
                  className="px-4 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-600"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-3 rounded font-semibold hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? "Processing..." : "Place Order"}
          </button>
        </form>
      </div>

      {/* Order Summary */}
      <div>
        <div className="bg-white rounded-lg shadow p-6 sticky top-8">
          <h2 className="text-xl font-semibold mb-4">Order Summary</h2>
          <Cart />
        </div>
      </div>
    </div>
  );
}
