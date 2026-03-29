"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { useCartStore } from "@/store/cart-store";
import { toast } from "sonner";
import { ShoppingCart, Loader2 } from "lucide-react";

export function ProductGrid({ products, totalPages, currentPage }: { products: any[], totalPages: number, currentPage: number }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  
  const handlePageChange = (page: number) => {
      const params = new URLSearchParams(searchParams);
      params.set("page", page.toString());
      router.push(`${pathname}?${params.toString()}`);
  };

  return (
    <div>
      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map(p => (
              <ProductCard key={p.id} product={p} />
          ))}
          {products.length === 0 && (
              <div className="col-span-full text-center py-12 text-gray-500">
                  No products found matching your criteria.
              </div>
          )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-8 flex justify-center gap-2">
            <button 
                disabled={currentPage === 1}
                onClick={() => handlePageChange(currentPage - 1)}
                className="px-4 py-2 border rounded-lg disabled:opacity-50 hover:bg-gray-50 transition-colors"
            >
                Prev
            </button>
            <span className="px-4 py-2 flex items-center font-medium">
                Page {currentPage} of {totalPages}
            </span>
            <button 
                disabled={currentPage === totalPages}
                onClick={() => handlePageChange(currentPage + 1)}
                className="px-4 py-2 border rounded-lg disabled:opacity-50 hover:bg-gray-50 transition-colors"
            >
                Next
            </button>
        </div>
      )}
    </div>
  );
}

function ProductCard({ product }: { product: any }) {
    const { data: session } = authClient.useSession();
    const addItem = useCartStore(state => state.addItem);
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleAddToCart = async () => {
        if (!session) {
            toast.error("Please sign in to add to cart");
            router.push("/auth");
            return;
        }
        
        setLoading(true);
        try {
            const res = await fetch("/api/cart", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ productId: product.id, quantity: 1 })
            });
            
            if (!res.ok) {
                const err = await res.json();
                throw new Error(err.error || "Failed to add");
            }

            // Optimistic update
            addItem({
                id: crypto.randomUUID(), // Temp ID
                productId: product.id,
                quantity: 1,
                product: {
                    name: product.name,
                    price: Number(product.price),
                    images: product.images
                }
            });
            
            toast.success("Added to cart");
        } catch (err: any) {
            toast.error(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-white rounded-lg shadow-sm border overflow-hidden hover:shadow-md transition-shadow flex flex-col h-full">
            <div className="relative aspect-square bg-gray-100">
                {product.images[0] ? (
                    <Image src={product.images[0]} alt={product.name} fill className="object-cover" />
                ) : (
                    <div className="flex items-center justify-center h-full text-gray-400">No Image</div>
                )}
            </div>
            <div className="p-4 flex flex-col flex-1">
                <div className="text-xs font-semibold text-gray-400 uppercase mb-1">{product.category}</div>
                <h3 className="font-semibold text-lg line-clamp-1" title={product.name}>{product.name}</h3>
                <p className="text-gray-500 text-sm mb-4 line-clamp-2">{product.description}</p>
                <div className="mt-auto flex items-center justify-between">
                    <span className="font-bold text-lg">${Number(product.price).toFixed(2)}</span>
                    <button 
                        onClick={handleAddToCart}
                        disabled={loading || product.quantity === 0}
                        className="p-2 bg-black text-white rounded-full hover:bg-gray-800 disabled:opacity-50"
                        title="Add to Cart"
                    >
                        {loading ? <Loader2 size={20} className="animate-spin" /> : <ShoppingCart size={20} />}
                    </button>
                </div>
                {product.quantity === 0 && (
                    <span className="text-red-500 text-xs mt-2 font-medium">Out of Stock</span>
                )}
            </div>
        </div>
    );
}
