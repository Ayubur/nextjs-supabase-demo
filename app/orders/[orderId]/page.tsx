import Link from "next/link";
import { notFound } from "next/navigation";
import orderDetailsAction from "./actions";

export const metadata = {
  title: "Order Details",
};

export default async function OrderDetailsPage({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const { orderId } = await params;


  const { data: order, error: orderError } = await orderDetailsAction(orderId);

  if (orderError || !order) {
    notFound();
  }
  
  // Extract items from the embedded relationship
  const items = (order as any).order_items || [];

  return (
    <div className="max-w-3xl mx-auto p-6 bg-white rounded-lg shadow">
      <h1 className="text-2xl font-bold mb-4">Order #{order.id}</h1>
      <p className="mb-2">
        <strong>Status:</strong>{" "}
        <span
          className={`px-2 py-1 rounded text-sm font-medium ${
            order.status === "completed"
              ? "bg-green-100 text-green-800"
              : order.status === "processing"
                ? "bg-blue-100 text-blue-800"
                : "bg-yellow-100 text-yellow-800"
          }`}
        >
          {order.status?.toUpperCase() ?? "UNKNOWN"}
        </span>
      </p>
      <p className="mb-2">
        <strong>Total:</strong> ${order.total_amount.toFixed(2)}
      </p>
      <p className="mb-4 text-gray-600">
        <strong>Placed on:</strong>{" "}
        {new Date(order.created_at!).toLocaleDateString()}
      </p>
      <h2 className="text-xl font-semibold mb-3">Items</h2>
      {items && items.length > 0 ? (
        <ul className="space-y-2">
          {items.map((item: any) => (
            <li key={item.id} className="border p-3 rounded">
              <p>
                <strong>Product ID:</strong> {item.product_id}
              </p>
              <p>
                <strong>Product Name:</strong> {item.products?.name}
              </p>
              <p>
                <strong>Quantity:</strong> {item.quantity}
              </p>
              <p>
                <strong>Unit Price:</strong> ${item.unit_price.toFixed(2)}
              </p>
              <p>
                <strong>Subtotal:</strong> $
                {(item.quantity * item.unit_price).toFixed(2)}
              </p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-gray-500">No items found for this order.</p>
      )}

      <div className="mt-6">
        <Link href="/orders" className="text-blue-600 hover:underline">
          ← Back to Orders
        </Link>
      </div>
    </div>
  );
}
