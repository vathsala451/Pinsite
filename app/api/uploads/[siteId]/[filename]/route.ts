import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { dataDir } from "@/lib/db";

const SAFE_ID_RE = /^[a-zA-Z0-9-]+$/;
const SAFE_FILE_RE = /^[a-zA-Z0-9-]+\.(jpg|jpeg|png|webp)$/i;

const MIME_MAP: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

export async function GET(
  _request: Request,
  context: { params: Promise<{ siteId: string; filename: string }> }
) {
  const { siteId, filename } = await context.params;

  if (!SAFE_ID_RE.test(siteId) || !SAFE_FILE_RE.test(filename)) {
    return NextResponse.json({ ok: false, error: "Invalid file path." }, { status: 400 });
  }

  const filePath = path.join(dataDir, "uploads", siteId, filename);
  if (!fs.existsSync(filePath)) {
    return NextResponse.json({ ok: false, error: "Image not found." }, { status: 404 });
  }

  const ext = filename.split(".").pop()?.toLowerCase() ?? "jpg";
  const contentType = MIME_MAP[ext] || "image/jpeg";
  const buffer = fs.readFileSync(filePath);

  return new NextResponse(buffer, {
    status: 200,
    headers: {
      "Content-Type": contentType,
      "Cache-Control": "public, max-age=86400",
    },
  });
}
