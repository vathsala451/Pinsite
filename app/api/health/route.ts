import { NextResponse } from "next/server";
import { isPostgres } from "@/lib/db";
import { getEnvStatus } from "@/lib/env";
import { getSupabaseStorageConfig } from "@/lib/storage/supabase";

export const dynamic = "force-dynamic";

export async function GET() {
  const status = getEnvStatus();
  const supabaseStorage = Boolean(getSupabaseStorageConfig());
  return NextResponse.json({
    ok: true,
    database: isPostgres ? "postgres" : "sqlite",
    storage: supabaseStorage ? "supabase" : "local",
    integrations: {
      googlePlaces: status.googlePlacesConfigured,
      openAi: status.openAiConfigured,
      gemini: status.geminiConfigured,
      aiReady: status.aiProvider !== "none",
    },
    aiProvider: status.aiProvider,
    model: status.aiModel,
    appUrl: status.appUrl,
  });
}
