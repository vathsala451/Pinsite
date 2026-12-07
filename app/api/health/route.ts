import { NextResponse } from "next/server";
import { getEnvStatus } from "@/lib/env";

export async function GET() {
  const status = getEnvStatus();
  return NextResponse.json({
    ok: true,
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
