import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import orderListAction from "./actions";

export default async function OrdersPage() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600 mb-4">Please log in to view your orders</p>
        <Link href="/auth/login" className="text-blue-600 hover:underline">
          Go to Login
        </Link>
      </div>
    );
  }

  const { data: orders } = await orderListAction();

  if (!orders || orders.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600 mb-4">You haven't placed any orders yet</p>
        <Link href="/products" className="text-blue-600 hover:underline">
          Start Shopping
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">My Orders</h1>
      <div className="space-y-4">
        {orders.map((order: any) => (
          <div key={order.id} className="bg-white rounded-lg shadow p-6">
            <Link
              href={`/orders/${order.id}`}
              className="text-blue-600 hover:underline block mb-2"
            >
              View Details
            </Link>
            <div className="flex justify-between items-start mb-4">
              <div>
                <p className="text-gray-600">Order ID: {order.id}</p>
                <p className="text-gray-600">
                  Date: {new Date(order.created_at).toLocaleDateString()}
                </p>
              </div>
              <span
                className={`px-4 py-2 rounded font-semibold ${
                  order.status === "completed"
                    ? "bg-green-100 text-green-800"
                    : order.status === "processing"
                      ? "bg-blue-100 text-blue-800"
                      : "bg-yellow-100 text-yellow-800"
                }`}
              >
                {order.status.toUpperCase()}
              </span>
            </div>
            <p className="text-lg font-semibold">
              Total: ${order.total_amount.toFixed(2)}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
