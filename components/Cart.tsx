"use client";

import Link from "next/link";
import { useCartStore } from "@/lib/store/cart";

export function Cart() {
  const { items, removeFromCart, updateQuantity, getTotalPrice, clearCart } =
    useCartStore();

  if (items.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600 mb-4">Your cart is empty</p>
        <Link href="/products" className="text-blue-600 hover:underline">
          Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {items.map((item) => (
        <div
          key={item.id}
          className="bg-white rounded-lg shadow p-4 flex justify-between items-start"
        >
          <div className="flex-1">
            <h3 className="font-semibold">{item.name}</h3>
            <p className="text-gray-600">${item.price.toFixed(2)}</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => updateQuantity(item.id, item.quantity - 1)}
              className="px-2 py-1 bg-gray-200 rounded hover:bg-gray-300"
            >
              -
            </button>
            <span className="w-8 text-center">{item.quantity}</span>
            <button
              onClick={() => updateQuantity(item.id, item.quantity + 1)}
              className="px-2 py-1 bg-gray-200 rounded hover:bg-gray-300"
            >
              +
            </button>
            <button
              onClick={() => removeFromCart(item.id)}
              className="ml-4 text-red-600 hover:text-red-800"
            >
              Remove
            </button>
          </div>
          <div className="ml-4 text-right">
            <p className="font-semibold">
              ${(item.price * item.quantity).toFixed(2)}
            </p>
          </div>
        </div>
      ))}

      <div className="bg-white rounded-lg shadow p-4">
        <div className="flex justify-between items-center text-lg font-bold mb-4">
          <span>Total:</span>
          <span className="text-blue-600">${getTotalPrice().toFixed(2)}</span>
        </div>
        <button
          onClick={clearCart}
          className="block w-full bg-gray-200 text-gray-800 py-3 rounded hover:bg-gray-300"
        >
          Clear Cart
        </button>
      </div>
    </div>
  );
}
