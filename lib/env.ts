export interface EnvStatus {
  googlePlacesConfigured: boolean;
  openAiConfigured: boolean;
  geminiConfigured: boolean;
  aiProvider: "openai" | "gemini" | "none";
  aiModel: string;
  appUrl: string;
}

let loggedOnce = false;

export function getEnvStatus(): EnvStatus {
  const googlePlacesConfigured = Boolean(
    process.env.GOOGLE_PLACES_API_KEY?.trim()
  );
  const openAiConfigured = Boolean(process.env.OPENAI_API_KEY?.trim());
  const geminiConfigured = Boolean(process.env.GEMINI_API_KEY?.trim());

  const aiProvider: EnvStatus["aiProvider"] = openAiConfigured
    ? "openai"
    : geminiConfigured
      ? "gemini"
      : "none";

  const aiModel =
    aiProvider === "openai"
      ? process.env.OPENAI_MODEL?.trim() || "gpt-4o-mini"
      : process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite";

  const appUrl =
    process.env.NEXT_PUBLIC_APP_URL?.trim() || "http://localhost:3000";

  if (!loggedOnce && typeof window === "undefined") {
    loggedOnce = true;
    console.info(
      `[Pinsite env] GOOGLE_PLACES_API_KEY=${googlePlacesConfigured ? "loaded" : "missing"} | OPENAI_API_KEY=${openAiConfigured ? "loaded" : "missing"} | GEMINI_API_KEY=${geminiConfigured ? "loaded" : "missing"} | AI_PROVIDER=${aiProvider} (${aiModel}) | NEXT_PUBLIC_APP_URL=${appUrl}`
    );
  }

  return {
    googlePlacesConfigured,
    openAiConfigured,
    geminiConfigured,
    aiProvider,
    aiModel,
    appUrl,
  };
}
