import { prisma } from "@/lib/prisma";
import { ProductList } from "@/components/admin/product-list";

export const dynamic = 'force-dynamic';

export default async function AdminProductsPage() {
  const products = await prisma.product?.findMany({
      orderBy: { createdAt: 'desc' }
  });

  return <ProductList initialProducts={products} />;
}
