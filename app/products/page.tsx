import { ProductCard } from "@/components/ProductCard";
import { Product } from "@/types";
import { productsAction } from "./actions";
import Link from "next/link";
import { PRODUCTS_PER_PAGE } from "@/lib/constants/ApplicationConstants";

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{
    page?: string;
  }>;
}) {
  const { page } = await searchParams;
  const currentPage = Number(page) || 1;

  let { data: products, error, count } = await productsAction(currentPage);

  if (error) {
    throw error;
  }

  products =
    products?.map(
      (p: any) =>
        ({
          ...p,
        }) as Product[],
    ) || [];

  if (products.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600 mb-4">No products available yet.</p>
        <p className="text-gray-600">
          Create some products in your Supabase database to get started.
        </p>
      </div>
    );
  }

  const totalPages = Math.ceil((count || 0) / PRODUCTS_PER_PAGE);

  return (
    <div>
      <h1 className="text-4xl font-bold mb-8">Our Products</h1>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {products.map((product: any) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
      <div className="flex justify-center mt-8">
        {Array.from({ length: totalPages }, (_, i) => i + 1).map(
          (pageNumber) => (
            <Link
              key={pageNumber}
              href={`/products?page=${pageNumber}`}
              className={`px-4 py-2 mx-1 rounded ${
                pageNumber === currentPage
                  ? "bg-blue-500 text-white"
                  : "bg-gray-200"
              }`}
            >
              {pageNumber}
            </Link>
          ),
        )}
      </div>
    </div>
  );
}
