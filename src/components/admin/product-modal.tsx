"use client";

import { useState, useEffect } from "react";
import { X, Upload, Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import Image from "next/image";

interface ProductFormData {
  id?: string;
  name: string;
  description: string;
  price: number | string;
  quantity: number;
  category: string;
  images: string[];
}

interface ProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  product?: ProductFormData | null;
}

export function ProductModal({ isOpen, onClose, onSuccess, product }: ProductModalProps) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<ProductFormData>({
    name: "",
    description: "",
    price: "",
    quantity: 0,
    category: "New Arrival",
    images: [],
  });
  const [files, setFiles] = useState<File[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);

  useEffect(() => {
    if (product) {
      setFormData({
        ...product,
        category: product.category || "New Arrival"
      });
      setPreviewUrls(product.images);
    } else {
      setFormData({
        name: "",
        description: "",
        price: "",
        quantity: 0,
        category: "New Arrival",
        images: [],
      });
      setPreviewUrls([]);
      setFiles([]);
    }
  }, [product, isOpen]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files);
      
      // Validate size (5MB total for new files)
      const totalSize = newFiles.reduce((acc, file) => acc + file.size, 0);
      if (totalSize > 5 * 1024 * 1024) {
        toast.error("Total image size must be less than 5MB");
        return;
      }

      setFiles((prev) => [...prev, ...newFiles]);
      
      // Create previews
      const newPreviews = newFiles.map(file => URL.createObjectURL(file));
      setPreviewUrls((prev) => [...prev, ...newPreviews]);
    }
  };

  const removeImage = (index: number) => {
    // If index < formData.images.length, it's an existing image
    // Else it's a new file
    if (index < formData.images.length) {
        // Remove existing image
        setFormData(prev => ({
            ...prev,
            images: prev.images.filter((_, i) => i !== index)
        }));
        setPreviewUrls(prev => prev.filter((_, i) => i !== index));
    } else {
        // Remove new file
        const fileIndex = index - formData.images.length;
        setFiles(prev => prev.filter((_, i) => i !== fileIndex));
        setPreviewUrls(prev => prev.filter((_, i) => i !== index));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // 1. Upload new images if any
      let uploadedUrls: string[] = [];
      if (files.length > 0) {
        const uploadFormData = new FormData();
        files.forEach(file => uploadFormData.append("files", file));
        
        const uploadRes = await fetch("/api/upload", {
          method: "POST",
          body: uploadFormData,
        });

        if (!uploadRes.ok) throw new Error("Image upload failed");
        
        const uploadData = await uploadRes.json();
        uploadedUrls = uploadData.urls;
      }

      const finalImages = [...formData.images, ...uploadedUrls];
      
      const payload = {
        ...formData,
        images: finalImages,
        quantity: Number(formData.quantity)
      };

      // 2. Create or Update Product
      const url = product?.id ? `/api/products/${product.id}` : "/api/products";
      const method = product?.id ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
          const error = await res.json();
          throw new Error(error.error || "Failed to save product");
      }

      toast.success(product ? "Product updated" : "Product created");
      onSuccess();
      onClose();
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center p-6 border-b">
          <h2 className="text-xl font-bold">{product ? "Edit Product" : "Add New Product"}</h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="grid grid-cols-2 gap-4">
             <div className="col-span-2">
                <label className="block text-sm font-medium mb-1">Product Name</label>
                <input 
                  type="text" 
                  required
                  className="w-full p-2 border rounded"
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                />
             </div>
             
             <div className="col-span-2">
                <label className="block text-sm font-medium mb-1">Description</label>
                <textarea 
                  required
                  rows={3}
                  className="w-full p-2 border rounded"
                  value={formData.description}
                  onChange={e => setFormData({...formData, description: e.target.value})}
                />
             </div>

             <div>
                <label className="block text-sm font-medium mb-1">Price ($)</label>
                <input 
                  type="text" 
                  required
                  placeholder="0.00"
                  className="w-full p-2 border rounded"
                  value={formData.price}
                  onChange={e => setFormData({...formData, price: e.target.value})}
                />
             </div>

             <div>
                <label className="block text-sm font-medium mb-1">Category</label>
                <select 
                  className="w-full p-2 border rounded"
                  value={formData.category}
                  onChange={e => setFormData({...formData, category: e.target.value})}
                >
                    <option value="New Arrival">New Arrival</option>
                    <option value="Cigar">Cigar</option>
                    <option value="Spirits">Spirits</option>
                    <option value="Wines">Wines</option>
                </select>
             </div>

             <div>
                <label className="block text-sm font-medium mb-1">Quantity</label>
                <input 
                  type="number" 
                  required
                  min="0"
                  step="1"
                  className="w-full p-2 border rounded"
                  value={formData.quantity}
                  onChange={e => setFormData({...formData, quantity: parseInt(e.target.value)})}
                />
             </div>
          </div>

          <div>
             <label className="block text-sm font-medium mb-2">Images (Max 5MB)</label>
             <div className="grid grid-cols-4 gap-4 mb-4">
                {previewUrls.map((url, index) => (
                    <div key={index} className="relative aspect-square border rounded overflow-hidden group">
                        <Image src={url} alt="Preview" fill className="object-cover" />
                        <button 
                            type="button"
                            onClick={() => removeImage(index)}
                            className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                            <Trash2 size={12} />
                        </button>
                    </div>
                ))}
                <label className="aspect-square border-2 border-dashed rounded flex flex-col items-center justify-center cursor-pointer hover:bg-gray-50">
                    <Upload size={24} className="text-gray-400 mb-2" />
                    <span className="text-xs text-gray-500">Upload</span>
                    <input 
                        type="file" 
                        multiple 
                        accept="image/*" 
                        className="hidden" 
                        onChange={handleFileChange}
                    />
                </label>
             </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t">
            <button 
                type="button" 
                onClick={onClose}
                className="px-4 py-2 border rounded hover:bg-gray-50"
            >
                Cancel
            </button>
            <button 
                type="submit" 
                disabled={loading}
                className="px-4 py-2 bg-black text-white rounded hover:bg-gray-800 disabled:opacity-50 flex items-center gap-2"
            >
                {loading && <Loader2 size={16} className="animate-spin" />}
                {product ? "Save Changes" : "Create Product"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
