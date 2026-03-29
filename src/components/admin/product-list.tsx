"use client";

import { useState } from "react";
import { Plus, Edit, Trash2 } from "lucide-react";
import { ProductModal } from "./product-modal";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export function ProductList({ initialProducts }: { initialProducts: any[] }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any | null>(null);
  const router = useRouter();

  const handleDelete = async (id: string) => {
      if (!confirm("Are you sure you want to delete this product?")) return;
      try {
          const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
          if (!res.ok) throw new Error("Failed to delete");
          toast.success("Product deleted");
          router.refresh();
      } catch (err) {
          toast.error("Error deleting product");
      }
  };

  const openAdd = () => {
      setEditingProduct(null);
      setIsModalOpen(true);
  };

  const openEdit = (product: any) => {
      setEditingProduct({
          ...product,
          price: Number(product.price)
      });
      setIsModalOpen(true);
  };

  return (
    <div>
        <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-bold">Products</h1>
            <button 
                onClick={openAdd}
                className="bg-black text-white px-4 py-2 rounded flex items-center gap-2 hover:bg-gray-800 transition-colors"
            >
                <Plus size={16} /> Add Product
            </button>
        </div>
        
        <div className="bg-white rounded shadow overflow-hidden border">
            <table className="w-full text-left">
                <thead className="bg-gray-50 border-b">
                    <tr>
                        <th className="p-4 font-semibold text-gray-600">Name</th>
                        <th className="p-4 font-semibold text-gray-600">Price</th>
                        <th className="p-4 font-semibold text-gray-600">Stock</th>
                        <th className="p-4 font-semibold text-gray-600">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {initialProducts.map(p => (
                        <tr key={p.id} className="border-b hover:bg-gray-50 transition-colors">
                            <td className="p-4 font-medium">{p.name}</td>
                            <td className="p-4">${Number(p.price).toFixed(2)}</td>
                            <td className="p-4">
                                <span className={`px-2 py-1 rounded text-xs ${p.quantity > 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                    {p.quantity} in stock
                                </span>
                            </td>
                            <td className="p-4 flex gap-2">
                                <button onClick={() => openEdit(p)} className="text-blue-600 hover:bg-blue-50 p-2 rounded transition-colors" title="Edit">
                                    <Edit size={18} />
                                </button>
                                <button onClick={() => handleDelete(p.id)} className="text-red-600 hover:bg-red-50 p-2 rounded transition-colors" title="Delete">
                                    <Trash2 size={18} />
                                </button>
                            </td>
                        </tr>
                    ))}
                     {initialProducts.length === 0 && (
                        <tr>
                            <td colSpan={4} className="p-12 text-center text-gray-500">No products found. Click "Add Product" to create one.</td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>

        <ProductModal 
            isOpen={isModalOpen} 
            onClose={() => setIsModalOpen(false)} 
            onSuccess={() => {
                router.refresh();
            }}
            product={editingProduct}
        />
    </div>
  );
}
