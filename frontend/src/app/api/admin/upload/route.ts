import { requireOwner, problem } from "@/lib/owner";
import { NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import crypto from "crypto";

export async function POST(req: Request) {
  const denied = await requireOwner(req);
  if (denied) return denied;
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File;

    if (
      !(file instanceof File) ||
      file.size > 4000000 ||
      !["application/pdf", "image/png", "image/jpeg", "image/webp"].includes(
        file.type,
      )
    ) {
      return NextResponse.json(
        { success: false, error: "Choose a PDF, JPG, PNG or WebP under 4 MB." },
        { status: 400 },
      );
    }

    const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.replace(
      /^["']|["']$/g,
      "",
    ).trim();
    const apiKey = process.env.CLOUDINARY_API_KEY?.replace(
      /^["']|["']$/g,
      "",
    ).trim();
    const apiSecret = process.env.CLOUDINARY_API_SECRET?.replace(
      /^["']|["']$/g,
      "",
    ).trim();

    // 1. Primary: Cloudinary Cloud CDN Upload (for production deployment & Vercel)
    if (cloudName && apiKey && apiSecret) {
      try {
        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);
        const timestamp = Math.floor(Date.now() / 1000);

        // Generate Cloudinary SHA-1 upload signature
        const paramsToSign = `folder=portfolio&timestamp=${timestamp}${apiSecret}`;
        const signature = crypto
          .createHash("sha1")
          .update(paramsToSign)
          .digest("hex");

        const uploadFormData = new FormData();
        const blob = new Blob([buffer], { type: file.type });
        uploadFormData.append("file", blob, file.name);
        uploadFormData.append("api_key", apiKey);
        uploadFormData.append("timestamp", timestamp.toString());
        uploadFormData.append("signature", signature);
        uploadFormData.append("folder", "portfolio");

        // Determine resource type: 'raw' for PDFs/Documents, 'image' for Images
        const isDocument =
          file.type.includes("pdf") ||
          file.type.includes("doc") ||
          file.name.endsWith(".pdf");
        const resourceType = isDocument ? "raw" : "image";

        const cdnRes = await fetch(
          `https://api.cloudinary.com/v1_1/${cloudName}/${resourceType}/upload`,
          {
            method: "POST",
            body: uploadFormData,
          },
        );

        const cdnData = await cdnRes.json();

        if (cdnData.secure_url) {
          return NextResponse.json({ success: true, url: cdnData.secure_url });
        } else {
          return problem(
            "Upload declined. Check Cloudinary or paste a link.",
            400,
          );
        }
      } catch {
        return problem("Upload failed. Try again or paste a link.", 503);
      }
    }
    // 2. Fallback for Local Development ONLY (Vercel filesystem is read-only)
    if (process.env.VERCEL || process.env.NODE_ENV === "production") {
      return NextResponse.json(
        {
          success: false,
          error:
            "Cloudinary credentials (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET) missing in Vercel Environment Variables.",
        },
        { status: 400 },
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const cleanName =
      "media." +
      ({ "application/pdf": "pdf", "image/webp": "webp", "image/jpeg": "jpg" }[
        file.type
      ] ?? "png");
    const filename = `${Date.now()}-${cleanName}`;

    const uploadDir = path.join(process.cwd(), "public", "uploads");
    await mkdir(uploadDir, { recursive: true });

    const filePath = path.join(uploadDir, filename);
    await writeFile(filePath, buffer);

    return NextResponse.json({ success: true, url: `/uploads/${filename}` });
  } catch {
    return problem("Upload failed. Please try again.", 503);
  }
}
