import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/server-utils";
import { NextResponse } from "next/server";
import { z } from "zod";

const productSchema = z.object({
    name: z.string().min(1),
    description: z.string().min(1),
    price: z.union([z.number(), z.string()]).transform(v => v.toString()),
    quantity: z.number().int().nonnegative(),
    images: z.array(z.string()),
    category: z.string().optional(),
});

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const product = await prisma.product.findUnique({
        where: { id }
    });

    if (!product) return NextResponse.json({ error: "Not found" }, { status: 404 });

    return NextResponse.json(product);
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        await requireAdmin();
        const { id } = await params;
        const body = await req.json();
        const parsed = productSchema.parse(body);

        const product = await prisma.product.update({
            where: { id },
            data: parsed
        });

        return NextResponse.json(product);
    } catch (err: any) {
        return NextResponse.json({ error: err.message }, { status: 400 });
    }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        await requireAdmin();
        const { id } = await params;
        await prisma.product.delete({
            where: { id }
        });

        return NextResponse.json({ success: true });
    } catch (err: any) {
        return NextResponse.json({ error: err.message }, { status: 500 });
    }
}
