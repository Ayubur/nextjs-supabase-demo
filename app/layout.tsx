import "./globals.css";
import type { Metadata } from "next";
import { Header } from "@/components/Header";
import AuthHydrator from "@/components/AuthHydrator";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "ShopEase - Your Online Store",
  description: "Buy quality products online with ShopEase",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  let loggedInUserInfo = null;

  if (user) {
    loggedInUserInfo = {
      id: user?.id || "",
      email: user?.email || "",
      created_at: user?.created_at || "",
    };
  }

  return (
    <html lang="en">
      <body className="bg-gray-50">
        <AuthHydrator initialUser={loggedInUserInfo}>
          <Header />
          <main className="max-w-7xl mx-auto px-4 py-8 min-h-screen">
            {children}
          </main>
          <footer className="bg-gray-800 text-white text-center py-8 mt-16">
            <p>&copy; 2026 ShopEase. All rights reserved.</p>
          </footer>
        </AuthHydrator>
      </body>
    </html>
  );
}
