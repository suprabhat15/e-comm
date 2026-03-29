import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { requireAdmin } from "@/lib/server-utils";
import { NextResponse } from "next/server";

const s3 = new S3Client({
  region: "auto",
  endpoint: process.env.R2_ENDPOINT || "https://dummy-endpoint",
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID || "dummy",
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY || "dummy",
  },
});

export async function POST(req: Request) {
    try {
        await requireAdmin(); 
        
        const formData = await req.formData();
        const files = formData.getAll("files") as File[];
        
        if (!process.env.R2_BUCKET_NAME) {
            console.warn("R2_BUCKET_NAME not set. Returning dummy URLs.");
            // Return dummy URLs for development if R2 is not configured
            return NextResponse.json({ 
                urls: files.map(f => `https://placehold.co/600x400?text=${f.name}`) 
            });
        }
        
        const urls = [];
        
        for (const file of files) {
            const buffer = Buffer.from(await file.arrayBuffer());
            const key = `products/${Date.now()}-${file.name.replace(/\s/g, '-')}`;
            
            await s3.send(new PutObjectCommand({
                Bucket: process.env.R2_BUCKET_NAME,
                Key: key,
                Body: buffer,
                ContentType: file.type,
            }));
            
            const url = `${process.env.R2_PUBLIC_URL}/${key}`;
            urls.push(url);
        }
        
        return NextResponse.json({ urls });
    } catch (err: any) {
        console.error("Upload error:", err);
        return NextResponse.json({ error: "Upload failed" }, { status: 500 });
    }
}
