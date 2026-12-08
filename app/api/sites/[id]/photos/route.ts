import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import type { WebsiteConfig } from "@/lib/ai/schema";
import { getOwnedSite, requireApiUser, siteNotFound } from "@/lib/auth/guards";
import { dataDir, db } from "@/lib/db";
import { sites } from "@/lib/db/schema";
import {
  deleteFromSupabaseStorageByUrl,
  getSupabaseStorageConfig,
  uploadToSupabaseStorage,
} from "@/lib/storage/supabase";

const MAX_FILE_BYTES = 5 * 1024 * 1024;
const MAX_UPLOADED_PHOTOS = 10;

const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiUser();
  if (auth.response) return auth.response;
  const { id } = await context.params;

  const site = await getOwnedSite(id, auth.user.id);
  if (!site) return siteNotFound();

  const formData = await request.formData().catch(() => null);
  if (!formData) {
    return NextResponse.json(
      { ok: false, error: "Expected multipart form data." },
      { status: 400 }
    );
  }

  const files = formData
    .getAll("file")
    .filter((item): item is File => item instanceof File);
  const targetRaw = String(formData.get("target") || "gallery");
  const target =
    targetRaw === "hero" || targetRaw === "about" || targetRaw === "service"
      ? targetRaw
      : "gallery";
  const serviceIndexRaw = formData.get("serviceIndex");
  const serviceIndex =
    serviceIndexRaw !== null ? Number(serviceIndexRaw) : -1;

  if (files.length === 0) {
    return NextResponse.json(
      { ok: false, error: "No image file provided." },
      { status: 400 }
    );
  }

  const config = site.config as WebsiteConfig;
  const existingPhotos = config.ownerInputs?.uploadedPhotos ?? [];

  if (target === "gallery" && existingPhotos.length + files.length > MAX_UPLOADED_PHOTOS) {
    return NextResponse.json(
      {
        ok: false,
        error: `Maximum ${MAX_UPLOADED_PHOTOS} uploaded photos allowed per site.`,
      },
      { status: 400 }
    );
  }

  const supabaseStorage = getSupabaseStorageConfig();
  const uploadDir = path.join(dataDir, "uploads", id);
  if (!supabaseStorage) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }

  const added: Array<{ url: string; caption?: string }> = [];

  for (const file of files) {
    const mime = file.type.toLowerCase();
    const ext = ALLOWED_TYPES[mime];
    if (!ext) {
      return NextResponse.json(
        {
          ok: false,
          error: `Unsupported file type (${file.type || "unknown"}). Use JPG, PNG, or WebP.`,
        },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_BYTES) {
      return NextResponse.json(
        { ok: false, error: "Each image must be 5 MB or smaller." },
        { status: 400 }
      );
    }

    const filename = `${crypto.randomUUID()}.${ext}`;
    const bytes = Buffer.from(await file.arrayBuffer());

    if (supabaseStorage) {
      const publicUrl = await uploadToSupabaseStorage({
        objectPath: `${id}/${filename}`,
        contentType: mime || "image/jpeg",
        bytes,
      });
      added.push({ url: publicUrl });
    } else {
      const destPath = path.join(uploadDir, filename);
      fs.writeFileSync(destPath, bytes);
      added.push({
        url: `/api/uploads/${id}/${filename}`,
      });
    }
  }

  const uploadedUrl = added[0]?.url;
  const updatedPhotos =
    target === "gallery" ? [...existingPhotos, ...added] : existingPhotos;

  const nextServices =
    target === "service" &&
    uploadedUrl &&
    Number.isInteger(serviceIndex) &&
    serviceIndex >= 0 &&
    serviceIndex < config.services.length
      ? config.services.map((srv, idx) =>
          idx === serviceIndex ? { ...srv, photoUrl: uploadedUrl } : srv
        )
      : config.services;

  const nextHeroUrl =
    target === "hero" && uploadedUrl
      ? uploadedUrl
      : target === "gallery" &&
          !config.ownerInputs?.heroPhotoRemoved &&
          !config.ownerInputs?.heroPhotoUrl
        ? uploadedUrl
        : config.ownerInputs?.heroPhotoUrl;

  const nextAboutUrl =
    target === "about" && uploadedUrl
      ? uploadedUrl
      : config.ownerInputs?.aboutPhotoUrl;

  const nextConfig: WebsiteConfig = {
    ...config,
    services: nextServices,
    ownerInputs: {
      ...(config.ownerInputs ?? {}),
      uploadedPhotos: updatedPhotos,
      heroPhotoUrl: nextHeroUrl,
      heroPhotoRemoved:
        target === "hero" ? false : config.ownerInputs?.heroPhotoRemoved,
      aboutPhotoUrl: nextAboutUrl,
      aboutPhotoRemoved:
        target === "about" ? false : config.ownerInputs?.aboutPhotoRemoved,
    },
  };

  await db
    .update(sites)
    .set({ config: nextConfig, updatedAt: Date.now() })
    .where(eq(sites.id, id));

  return NextResponse.json({
    ok: true,
    target,
    added,
    services: nextServices,
    uploadedPhotos: updatedPhotos,
    heroPhotoUrl: nextHeroUrl,
    aboutPhotoUrl: nextAboutUrl,
  });
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiUser();
  if (auth.response) return auth.response;
  const { id } = await context.params;
  const sp = new URL(request.url).searchParams;
  const urlParam = sp.get("url")?.trim() ?? "";
  const target = sp.get("target")?.trim() || "gallery";
  const serviceIndexRaw = sp.get("serviceIndex");
  const serviceIndex =
    serviceIndexRaw !== null ? Number(serviceIndexRaw) : -1;

  const site = await getOwnedSite(id, auth.user.id);
  if (!site) return siteNotFound();

  const config = site.config as WebsiteConfig;
  const existing = config.ownerInputs?.uploadedPhotos ?? [];
  let nextPhotos = existing;
  let nextHeroUrl = config.ownerInputs?.heroPhotoUrl;
  let nextHeroRemoved = config.ownerInputs?.heroPhotoRemoved;
  let nextAboutUrl = config.ownerInputs?.aboutPhotoUrl;
  let nextAboutRemoved = config.ownerInputs?.aboutPhotoRemoved;
  let nextServices = config.services;

  if (target === "hero") {
    nextHeroUrl = undefined;
    nextHeroRemoved = true;
  } else if (target === "about") {
    nextAboutUrl = undefined;
    nextAboutRemoved = true;
  } else if (
    target === "service" &&
    Number.isInteger(serviceIndex) &&
    serviceIndex >= 0 &&
    serviceIndex < config.services.length
  ) {
    nextServices = config.services.map((srv, idx) =>
      idx === serviceIndex ? { ...srv, photoUrl: undefined } : srv
    );
  } else {
    nextPhotos = existing.filter((p) => p.url !== urlParam);
    if (nextHeroUrl === urlParam) {
      nextHeroUrl = nextPhotos[0]?.url;
      if (!nextHeroUrl) nextHeroRemoved = true;
    }
    if (nextAboutUrl === urlParam) {
      nextAboutUrl = nextPhotos[1]?.url || nextPhotos[0]?.url;
      if (!nextAboutUrl) nextAboutRemoved = true;
    }
    nextServices = config.services.map((srv) =>
      srv.photoUrl === urlParam ? { ...srv, photoUrl: undefined } : srv
    );
  }

  const stillReferenced =
    Boolean(urlParam) &&
    (nextPhotos.some((p) => p.url === urlParam) ||
      nextHeroUrl === urlParam ||
      nextAboutUrl === urlParam ||
      nextServices.some((s) => s.photoUrl === urlParam));

  const prefix = `/api/uploads/${id}/`;
  if (!stillReferenced && urlParam) {
    if (urlParam.startsWith(prefix)) {
      const filename = urlParam.slice(prefix.length);
      if (/^[a-zA-Z0-9-]+\.(jpg|jpeg|png|webp)$/i.test(filename)) {
        const targetPath = path.join(dataDir, "uploads", id, filename);
        if (fs.existsSync(targetPath)) {
          fs.unlinkSync(targetPath);
        }
      }
    } else {
      await deleteFromSupabaseStorageByUrl(urlParam);
    }
  }

  const nextConfig: WebsiteConfig = {
    ...config,
    services: nextServices,
    ownerInputs: {
      ...(config.ownerInputs ?? {}),
      uploadedPhotos: nextPhotos,
      heroPhotoUrl: nextHeroUrl,
      heroPhotoRemoved: nextHeroRemoved,
      aboutPhotoUrl: nextAboutUrl,
      aboutPhotoRemoved: nextAboutRemoved,
    },
  };

  await db
    .update(sites)
    .set({ config: nextConfig, updatedAt: Date.now() })
    .where(eq(sites.id, id));

  return NextResponse.json({
    ok: true,
    services: nextServices,
    uploadedPhotos: nextPhotos,
    heroPhotoUrl: nextHeroUrl,
    aboutPhotoUrl: nextAboutUrl,
  });
}
