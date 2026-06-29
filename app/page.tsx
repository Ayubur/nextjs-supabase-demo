export default async function Home() {
  return (
    <div className="space-y-12">
      <section className="text-center py-20">
        <h1 className="text-5xl font-bold mb-4 text-gray-800">
          Welcome to ShopEase
        </h1>
        <p className="text-xl text-gray-600 mb-8">
          Discover amazing products at great prices
        </p>
        <a
          href="/products"
          className="inline-block bg-blue-600 text-white px-8 py-4 rounded-lg hover:bg-blue-700 text-lg font-semibold"
        >
          Start Shopping
        </a>
      </section>

      <section className="grid md:grid-cols-3 gap-8">
        <div className="text-center p-6 bg-white rounded-lg shadow">
          <div className="text-4xl mb-3">🚚</div>
          <h3 className="text-xl font-semibold mb-2">Fast Shipping</h3>
          <p className="text-gray-600">Quick delivery to your doorstep</p>
        </div>

        <div className="text-center p-6 bg-white rounded-lg shadow">
          <div className="text-4xl mb-3">🛡️</div>
          <h3 className="text-xl font-semibold mb-2">Secure Payment</h3>
          <p className="text-gray-600">Safe and secure checkout process</p>
        </div>

        <div className="text-center p-6 bg-white rounded-lg shadow">
          <div className="text-4xl mb-3">💯</div>
          <h3 className="text-xl font-semibold mb-2">Quality Products</h3>
          <p className="text-gray-600">
            Hand-picked items from trusted sellers
          </p>
        </div>
      </section>
    </div>
  );
}
