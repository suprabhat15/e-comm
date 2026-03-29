"use client";

import Link from "next/link";
import { ShoppingCart, Package } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { useCartStore } from "@/store/cart-store";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export function Navbar() {
  const { data: session } = authClient.useSession();
  const cartItems = useCartStore((state) => state.items);
  const setItems = useCartStore((state) => state.setItems);
  const totalItems = cartItems.reduce((acc, item) => acc + item.quantity, 0);
  const router = useRouter();

  useEffect(() => {
    if (session) {
      // Fetch cart
      fetch("/api/cart")
        .then((res) => res.ok ? res.json() : null)
        .then((data) => {
           if (data && data.items) {
             setItems(data.items);
           }
        })
        .catch(console.error);
    } else {
        setItems([]);
    }
  }, [session, setItems]);

  const handleSignOut = async () => {
    await authClient.signOut();
    router.push("/");
  };

  return (
    <nav className="border-b bg-white sticky top-0 z-50">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="text-xl font-bold flex items-center gap-2">
          <Package className="h-6 w-6" />
          AdityaRaj
        </Link>

        <div className="flex items-center gap-4">
          {session ? (
            <>
              <Link href="/cart" className="relative p-2 hover:bg-gray-100 rounded-full">
                <ShoppingCart className="h-5 w-5" />
                {totalItems > 0 && (
                  <span className="absolute top-0 right-0 h-4 w-4 bg-red-500 text-white text-xs flex items-center justify-center rounded-full">
                    {totalItems}
                  </span>
                )}
              </Link>

               <div className="flex items-center gap-2">
                  <span className="text-sm font-medium hidden sm:inline-block">
                    {session.user.name || "User"}
                  </span>
                  <button onClick={handleSignOut} className="text-sm text-red-600 hover:underline">
                    Sign Out
                  </button>
               </div>
               
               {/* @ts-ignore */}
               {session.user.role === "ADMIN" && (
                 <Link href="/admin" className="text-sm font-medium text-blue-600 hover:underline border px-2 py-1 rounded">
                   Admin Dashboard
                 </Link>
               )}
            </>
          ) : (
            <Link href="/auth" className="text-sm font-medium bg-black text-white px-4 py-2 rounded-md hover:bg-gray-800">
              Sign In
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
