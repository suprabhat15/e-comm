import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/server-utils";
import { CartClient } from "@/components/cart-client";

export const dynamic = "force-dynamic";

export default async function CartPage() {
  const session = await requireUser();
  
  const cart = await prisma.cart.findUnique({
      where: { userId: session.user.id },
      include: {
          items: {
              include: { product: true },
              orderBy: { createdAt: 'asc' }
          }
      }
  });

  return (
      <div className="container mx-auto px-4 py-8">
          <h1 className="text-3xl font-bold mb-8">Your Cart</h1>
          <CartClient initialCart={cart} />
      </div>
  );
}
