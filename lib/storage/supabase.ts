export interface SupabaseStorageConfig {
  url: string;
  serviceRoleKey: string;
  bucket: string;
}

export function getSupabaseStorageConfig(): SupabaseStorageConfig | null {
  const url = process.env.SUPABASE_URL?.trim().replace(/\/+$/, "") || "";
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || "";
  if (!url || !serviceRoleKey) return null;
  const bucket =
    process.env.SUPABASE_STORAGE_BUCKET?.trim() || "pinsite-uploads";
  return { url, serviceRoleKey, bucket };
}

/**
 * Uploads an image buffer to a public Supabase Storage bucket and returns its public CDN URL.
 */
export async function uploadToSupabaseStorage(params: {
  objectPath: string;
  contentType: string;
  bytes: Buffer;
}): Promise<string> {
  const cfg = getSupabaseStorageConfig();
  if (!cfg) {
    throw new Error("Supabase Storage is not configured.");
  }

  const endpoint = `${cfg.url}/storage/v1/object/${encodeURIComponent(cfg.bucket)}/${params.objectPath}`;
  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${cfg.serviceRoleKey}`,
      apikey: cfg.serviceRoleKey,
      "Content-Type": params.contentType,
      "x-upsert": "true",
    },
    body: new Uint8Array(params.bytes),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(
      `Supabase Storage upload failed (${res.status}): ${errText.slice(0, 180)}`
    );
  }

  return `${cfg.url}/storage/v1/object/public/${encodeURIComponent(cfg.bucket)}/${params.objectPath}`;
}

/**
 * Deletes an object from Supabase Storage if the URL belongs to our configured bucket.
 */
export async function deleteFromSupabaseStorageByUrl(
  publicUrl: string
): Promise<void> {
  const cfg = getSupabaseStorageConfig();
  if (!cfg) return;

  const prefix = `${cfg.url}/storage/v1/object/public/${encodeURIComponent(cfg.bucket)}/`;
  if (!publicUrl.startsWith(prefix)) return;

  const objectPath = publicUrl.slice(prefix.length);
  if (!objectPath) return;

  const endpoint = `${cfg.url}/storage/v1/object/${encodeURIComponent(cfg.bucket)}`;
  await fetch(endpoint, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${cfg.serviceRoleKey}`,
      apikey: cfg.serviceRoleKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ prefixes: [objectPath] }),
  }).catch(() => null);
}
