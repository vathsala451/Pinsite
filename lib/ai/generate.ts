import OpenAI from "openai";
import { getEnvStatus } from "@/lib/env";
import type { BusinessCategory, PlaceDetails } from "@/lib/places/types";
import { applyStarterMediaIfEmpty } from "@/lib/site/starterMedia";
import { buildWebsitePrompt } from "./prompts/website-config";
import {
  CATEGORY_DEFAULT_THEME,
  sanitizeWebsiteConfig,
  WebsiteConfigSchema,
  type WebsiteConfig,
} from "./schema";

export class AiGenerationError extends Error {
  code: "MISSING_AI_KEY" | "INVALID_AI_OUTPUT" | "AI_REQUEST_FAILED";
  status: number;

  constructor(
    message: string,
    code: AiGenerationError["code"],
    status = 500
  ) {
    super(message);
    this.code = code;
    this.status = status;
  }
}

function createAiClient(): { client: OpenAI; model: string } {
  const status = getEnvStatus();

  if (status.openAiConfigured) {
    return {
      client: new OpenAI({
        apiKey: process.env.OPENAI_API_KEY!.trim(),
      }),
      model: status.aiModel,
    };
  }

  if (status.geminiConfigured) {
    return {
      client: new OpenAI({
        apiKey: process.env.GEMINI_API_KEY!.trim(),
        baseURL: "https://generativelanguage.googleapis.com/v1beta/openai/",
      }),
      model: status.aiModel,
    };
  }

  throw new AiGenerationError(
    "No AI API key configured. Add OPENAI_API_KEY or GEMINI_API_KEY to .env to generate website copy.",
    "MISSING_AI_KEY",
    500
  );
}

function stripJsonFences(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.startsWith("```")) {
    return trimmed
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/, "")
      .trim();
  }
  return trimmed;
}

export async function generateWebsiteConfig(params: {
  place: PlaceDetails;
  category: BusinessCategory;
  amenityFlags: string[];
  ownerNotes?: string;
}): Promise<WebsiteConfig> {
  const { client, model } = createAiClient();
  let lastError = "Unknown validation error";

  for (let attempt = 0; attempt < 2; attempt++) {
    const { system, user } = buildWebsitePrompt({
      ...params,
      validationFeedback: attempt === 1 ? lastError : undefined,
    });

    let rawContent = "";
    try {
      const completion = await client.chat.completions.create({
        model,
        messages: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
        response_format: { type: "json_object" },
        temperature: 0.3,
      });

      rawContent = completion.choices[0]?.message?.content ?? "";
    } catch (err) {
      throw new AiGenerationError(
        `AI provider request failed: ${
          err instanceof Error ? err.message : String(err)
        }`,
        "AI_REQUEST_FAILED",
        502
      );
    }

    try {
      const parsedJson = JSON.parse(stripJsonFences(rawContent)) as Record<
        string,
        unknown
      >;
      // Enforce curated category theme defaults on initial generation (owner can customize in editor)
      const defaultTheme = CATEGORY_DEFAULT_THEME[params.category];
      parsedJson.theme = {
        accent: defaultTheme.accent,
        mode: defaultTheme.mode,
        fontPair: defaultTheme.fontPair,
      };
      parsedJson.category = params.category;

      const validated = WebsiteConfigSchema.parse(parsedJson);
      const sanitized = sanitizeWebsiteConfig(validated, params.place, params.category);
      return applyStarterMediaIfEmpty(sanitized, params.place);
    } catch (err) {
      lastError =
        err instanceof Error ? err.message : "Invalid JSON output from AI";
    }
  }

  throw new AiGenerationError(
    `AI returned invalid website configuration after retry: ${lastError}`,
    "INVALID_AI_OUTPUT",
    502
  );
}
