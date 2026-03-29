import { prisma } from "@/lib/prisma";
import { ProductGrid } from "@/components/product-grid";
import { SearchBar } from "@/components/search/search-bar";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";

export const dynamic = "force-dynamic";

interface CategoryPageProps {
  params: Promise<{ category: string }>;
  searchParams: Promise<{ page?: string; search?: string; minPrice?: string; maxPrice?: string }>;
}

const categoryNames: Record<string, string> = {
  "new-arrival": "New Arrival",
  "cigar": "Cigar",
  "spirits": "Spirits",
  "wines": "Wines",
};

export default async function CategoryPage({ params, searchParams }: CategoryPageProps) {
  const { category } = await params;
  const { page: pageStr, search = "", minPrice, maxPrice } = await searchParams;
  
  const page = parseInt(pageStr || "1");
  const limit = 12;
  const categoryName = categoryNames[category] || category.charAt(0).toUpperCase() + category.slice(1);

  const where: any = {
    category: { equals: categoryName, mode: "insensitive" },
    name: { contains: search, mode: "insensitive" },
  };

  if (minPrice !== undefined || maxPrice !== undefined) {
    where.price = {};
    if (minPrice !== undefined) where.price.gte = minPrice;
    if (maxPrice !== undefined) where.price.lte = maxPrice;
  }

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { createdAt: "desc" },
    }),
    prisma.product.count({ where }),
  ]);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
        <div>
          <Link 
            href="/" 
            className="flex items-center text-sm text-gray-500 hover:text-black mb-2 transition-colors"
          >
            <ChevronLeft size={16} />
            Back to Home
          </Link>
          <h1 className="text-4xl font-bold">{categoryName}</h1>
          <p className="text-gray-500 mt-1">
            Showing {products.length} of {total} products
          </p>
        </div>
        
        <div className="w-full md:w-96">
            <SearchBar placeholder={`Search in ${categoryName}...`} showFilters={false} />
        </div>
      </div>

      <ProductGrid 
        products={products} 
        totalPages={Math.ceil(total / limit)} 
        currentPage={page}
      />
    </div>
  );
}
