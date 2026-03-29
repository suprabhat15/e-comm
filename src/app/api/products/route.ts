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

export async function GET(req: Request) {
    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "12");
    const search = searchParams.get("search") || "";
    // Filtering by price range is less efficient on Strings, 
    // but we'll keep the params for now or just disable them if they cause issues.
    
    const skip = (page - 1) * limit;

    const where: any = {
        name: { contains: search, mode: "insensitive" },
    };

    const [products, total] = await Promise.all([
        prisma.product?.findMany({
            where,
            skip,
            take: limit,
            orderBy: { createdAt: "desc" },
        }),
        prisma.product?.count({ where }),
    ]);

    return NextResponse.json({
        products,
        total,
        page,
        totalPages: Math.ceil(total / limit),
    });
}

export async function POST(req: Request) {
    try {
        await requireAdmin();
        const body = await req.json();
        
        const parsed = productSchema.parse(body);

        const product = await prisma.product?.create({
            data: parsed
        });

        return NextResponse.json(product);
    } catch (err: any) {
        return NextResponse.json({ error: err.message }, { status: 400 });
    }
}
