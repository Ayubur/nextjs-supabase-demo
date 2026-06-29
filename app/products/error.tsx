"use client";

export default function Error({ error }: { error: Error }) {
  return (
    <div className="text-center py-12">
      <p className="text-red-600 mb-4">{error.message}</p>
      <p className="text-gray-600 mb-4">
        Make sure your Supabase database has a 'products' table or add sample
        products.
      </p>
      <a href="/" className="text-blue-600 hover:underline">
        Back to Home
      </a>
    </div>
  );
}
