"use client";

import { useCartStore } from "@/store/cart-store";
import { Trash2, Plus, Minus } from "lucide-react";
import Image from "next/image";
import { useState, useEffect } from "react";
import { toast } from "sonner";

export function CartClient({ initialCart }: { initialCart: any }) {
    const setItems = useCartStore(s => s.setItems);
    const items = useCartStore(s => s.items);
    const updateQty = useCartStore(s => s.updateQuantity);
    const removeItem = useCartStore(s => s.removeItem);
    
    useEffect(() => {
        if (initialCart && initialCart.items) {
            setItems(initialCart.items);
        } else {
            setItems([]);
        }
    }, [initialCart, setItems]);

    const handleUpdateQty = async (itemId: string, productId: string, newQty: number) => {
        if (newQty < 1) return;
        
        try {
            const res = await fetch("/api/cart", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ productId, quantity: newQty })
            });

            if (!res.ok) {
                const err = await res.json();
                throw new Error(err.error);
            }
            
            updateQty(itemId, newQty);
        } catch (err: any) {
            toast.error(err.message);
        }
    };

    const handleRemove = async (itemId: string, productId: string) => {
        if (!confirm("Remove item?")) return;
        try {
            const res = await fetch(`/api/cart?productId=${productId}`, {
                method: "DELETE"
            });
            
            if (!res.ok) throw new Error("Failed to remove");
            
            removeItem(itemId);
            toast.success("Removed");
        } catch (err: any) {
            toast.error(err.message);
        }
    };
    
    const subtotal = items.reduce((acc, item) => acc + (Number(item.product.price) * item.quantity), 0);

    if (items.length === 0) {
        return <div className="p-8 text-center text-gray-500 bg-gray-50 rounded-lg">Your cart is empty. Start shopping!</div>;
    }

    return (
        <div className="flex flex-col lg:flex-row gap-8">
            <div className="flex-1 space-y-4">
                {items.map(item => (
                    <div key={item.id} className="flex gap-4 p-4 bg-white border rounded-lg shadow-sm">
                        <div className="relative w-24 h-24 bg-gray-100 rounded-md overflow-hidden flex-shrink-0 border">
                             {item.product.images[0] ? (
                                 <Image src={item.product.images[0]} alt={item.product.name} fill className="object-cover" />
                             ) : (
                                 <div className="flex items-center justify-center h-full text-xs text-gray-400">No Image</div>
                             )}
                        </div>
                        <div className="flex-1 flex flex-col justify-between">
                            <div className="flex justify-between items-start">
                                <h3 className="font-semibold text-lg">{item.product.name}</h3>
                                <button onClick={() => handleRemove(item.id, item.productId)} className="text-gray-400 hover:text-red-500 p-1" title="Remove">
                                    <Trash2 size={18} />
                                </button>
                            </div>
                            <div className="flex items-center justify-between mt-2">
                                <span className="font-bold text-lg">${Number(item.product.price).toFixed(2)}</span>
                                <div className="flex items-center gap-3 bg-gray-50 p-1 rounded-md border">
                                    <button 
                                        onClick={() => handleUpdateQty(item.id, item.productId, item.quantity - 1)}
                                        className="p-1 hover:bg-white rounded shadow-sm disabled:opacity-50 text-gray-600"
                                        disabled={item.quantity <= 1}
                                    >
                                        <Minus size={14} />
                                    </button>
                                    <span className="text-sm font-medium w-6 text-center">{item.quantity}</span>
                                    <button 
                                        onClick={() => handleUpdateQty(item.id, item.productId, item.quantity + 1)}
                                        className="p-1 hover:bg-white rounded shadow-sm text-gray-600"
                                    >
                                        <Plus size={14} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
            
            <div className="w-full lg:w-80 h-fit bg-white p-6 border rounded-lg shadow-sm sticky top-24">
                <h2 className="text-lg font-bold mb-4">Summary</h2>
                <div className="flex justify-between mb-2">
                    <span className="text-gray-600">Subtotal</span>
                    <span className="font-medium">${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between mb-6">
                    <span className="text-gray-600">Shipping</span>
                    <span className="font-medium text-green-600">Free</span>
                </div>
                <div className="border-t pt-4 flex justify-between mb-6">
                    <span className="font-bold">Total</span>
                    <span className="font-bold text-xl">${subtotal.toFixed(2)}</span>
                </div>
                <button className="w-full bg-black text-white py-3 rounded-md hover:bg-gray-800 font-medium transition-colors">
                    Checkout
                </button>
            </div>
        </div>
    );
}
