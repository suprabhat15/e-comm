"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { Search, X } from "lucide-react";

interface SearchBarProps {
  placeholder?: string;
  className?: string;
  showFilters?: boolean;
}

export function SearchBar({ placeholder = "Search products...", className = "", showFilters = true }: SearchBarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") || "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") || "");

  useEffect(() => {
    const handler = setTimeout(() => {
        const params = new URLSearchParams(searchParams);
        
        if (search) params.set("search", search);
        else params.delete("search");
        
        if (showFilters) {
            if (minPrice) params.set("minPrice", minPrice);
            else params.delete("minPrice");

            if (maxPrice) params.set("maxPrice", maxPrice);
            else params.delete("maxPrice");
        }
        
        if (params.toString() !== searchParams.toString()) {
            params.set("page", "1");
            router.push(`${pathname}?${params.toString()}`, { scroll: false });
        }
    }, 500);

    return () => clearTimeout(handler);
  }, [search, minPrice, maxPrice, router, pathname, searchParams, showFilters]);

  const clearSearch = () => {
    setSearch("");
    setMinPrice("");
    setMaxPrice("");
  };

  return (
    <div className={`space-y-4 ${className}`}>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-5 w-5" />
        <input 
            type="text" 
            placeholder={placeholder} 
            className="w-full pl-10 pr-10 py-3 border rounded-xl bg-white shadow-sm focus:ring-2 focus:ring-black focus:border-transparent outline-none transition-all"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
        />
        {search && (
            <button 
                onClick={() => setSearch("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-black"
            >
                <X className="h-4 w-4" />
            </button>
        )}
      </div>

      {showFilters && (
        <div className="flex flex-wrap gap-4">
            <div className="flex-1 min-w-[120px]">
                <label className="text-xs font-semibold text-gray-400 uppercase mb-1 block">Min Price</label>
                <input 
                    type="number" 
                    placeholder="Min" 
                    className="w-full p-2 border rounded-lg bg-white outline-none focus:border-black transition-colors"
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                />
            </div>
            <div className="flex-1 min-w-[120px]">
                <label className="text-xs font-semibold text-gray-400 uppercase mb-1 block">Max Price</label>
                <input 
                    type="number" 
                    placeholder="Max" 
                    className="w-full p-2 border rounded-lg bg-white outline-none focus:border-black transition-colors"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                />
            </div>
            {(search || minPrice || maxPrice) && (
                <div className="flex items-end">
                    <button 
                        onClick={clearSearch}
                        className="text-sm text-red-600 hover:underline mb-2"
                    >
                        Clear all
                    </button>
                </div>
            )}
        </div>
      )}
    </div>
  );
}
