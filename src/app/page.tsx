import { prisma } from "@/lib/prisma";
import { ProductGrid } from "@/components/product-grid";
import { CategoryCards } from "@/components/category-cards";
import { SearchBar } from "@/components/search/search-bar";

export const dynamic = "force-dynamic";

export default async function HomePage({ searchParams }: { searchParams: Promise<{ page?: string, search?: string, minPrice?: string, maxPrice?: string }> }) {
  const params = await searchParams;
  const page = parseInt(params.page || "1");
  const limit = 12;
  const search = params.search || "";
  
  const minPrice = params.minPrice ? params.minPrice : undefined;
  const maxPrice = params.maxPrice ? params.maxPrice : undefined;

  const where: any = {
        name: { contains: search, mode: "insensitive" },
  };

  if (minPrice !== undefined || maxPrice !== undefined) {
        where.price = {};
        if (minPrice !== undefined) where.price.gte = minPrice;
        if (maxPrice !== undefined) where.price.lte = maxPrice;
  }

  const [products, total] = await Promise.all([
     prisma.product?.findMany({ where, skip: (page-1)*limit, take: limit, orderBy: { createdAt: 'desc' } }),
     prisma.product?.count({ where })
  ]);

  return (
    <div className="container mx-auto px-4 py-8">
       <div className="max-w-2xl mx-auto mb-12">
            <SearchBar />
       </div>

       <div className="mb-12">
            <h2 className="text-2xl font-bold mb-6">Shop by Category</h2>
            <CategoryCards />
       </div>

       <div className="mb-8">
            <h2 className="text-3xl font-bold mb-2">Featured Products</h2>
            <p className="text-gray-500">Discover our latest collection.</p>
       </div>
       <ProductGrid 
          products={products} 
          totalPages={Math.ceil(total / limit)} 
          currentPage={page}
       />
    </div>
  );
}