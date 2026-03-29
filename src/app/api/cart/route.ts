import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/server-utils";
import { NextResponse } from "next/server";
import { z } from "zod";

const cartItemSchema = z.object({
    productId: z.string(),
    quantity: z.number().int().min(1),
});

export async function GET(req: Request) {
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

    return NextResponse.json(cart || { items: [] });
}

export async function POST(req: Request) {
    try {
        const session = await requireUser();
        const body = await req.json();
        const { productId, quantity } = cartItemSchema.parse(body);

        const product = await prisma.product.findUnique({ where: { id: productId } });
        if (!product) return NextResponse.json({ error: "Product not found" }, { status: 404 });

        let cart = await prisma.cart.findUnique({ where: { userId: session.user.id } });
        if (!cart) {
            cart = await prisma.cart.create({ data: { userId: session.user.id } });
        }

        const existingItem = await prisma.cartItem.findUnique({
            where: { cartId_productId: { cartId: cart.id, productId } }
        });

        const currentQty = existingItem?.quantity || 0;
        const targetQty = currentQty + quantity;

        if (targetQty > product.quantity) {
             return NextResponse.json({ error: `Only ${product.quantity} available` }, { status: 400 });
        }

        const item = await prisma.cartItem.upsert({
            where: { cartId_productId: { cartId: cart.id, productId } },
            update: { quantity: targetQty },
            create: { cartId: cart.id, productId, quantity }
        });

        return NextResponse.json(item);
    } catch (err: any) {
        return NextResponse.json({ error: err.message }, { status: 400 });
    }
}

export async function PUT(req: Request) {
     try {
        const session = await requireUser();
        const body = await req.json();
        const { productId, quantity } = cartItemSchema.parse(body);

        const product = await prisma.product.findUnique({ where: { id: productId } });
        if (!product) return NextResponse.json({ error: "Product not found" }, { status: 404 });
        
        if (quantity > product.quantity) {
             return NextResponse.json({ error: `Only ${product.quantity} available` }, { status: 400 });
        }

        const cart = await prisma.cart.findUnique({ where: { userId: session.user.id } });
        if (!cart) return NextResponse.json({ error: "Cart not found" }, { status: 404 });

        const item = await prisma.cartItem.upsert({
            where: { cartId_productId: { cartId: cart.id, productId } },
            update: { quantity },
            create: { cartId: cart.id, productId, quantity }
        });
        
        return NextResponse.json(item);
    } catch (err: any) {
        return NextResponse.json({ error: err.message }, { status: 400 });
    }
}

export async function DELETE(req: Request) {
    try {
        const session = await requireUser();
        const { searchParams } = new URL(req.url);
        const productId = searchParams.get("productId");

        if (!productId) return NextResponse.json({ error: "ProductId required" }, { status: 400 });

        const cart = await prisma.cart.findUnique({ where: { userId: session.user.id } });
        if (cart) {
            await prisma.cartItem.deleteMany({
                where: { cartId: cart.id, productId }
            });
        }

        return NextResponse.json({ success: true });
    } catch (err: any) {
        return NextResponse.json({ error: err.message }, { status: 500 });
    }
}
