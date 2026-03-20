import { NextResponse } from "next/server";
import { ok, error } from "@/app/lib/api";

interface Config {
  visionApiUrl: string | null;
  visionApiKey: string | null;
  modelName: string;
}

const configStore: Config = {
  visionApiUrl: process.env.VISION_API_URL || null,
  visionApiKey: process.env.VISION_API_KEY || null,
  modelName: process.env.VISION_MODEL_NAME || "qwen-vl-max",
};

export async function GET() {
  return NextResponse.json(ok({
    configured: !!(configStore.visionApiUrl && configStore.visionApiKey),
    hasUrl: !!configStore.visionApiUrl,
    apiUrl: configStore.visionApiUrl || null,
    modelName: configStore.modelName,
  }));
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { visionApiUrl, visionApiKey, modelName } = body;

    if (visionApiUrl !== undefined) {
      configStore.visionApiUrl = visionApiUrl || null;
    }
    if (visionApiKey !== undefined) {
      configStore.visionApiKey = visionApiKey || null;
    }
    if (modelName !== undefined) {
      configStore.modelName = modelName || "qwen-vl-max";
    }

    return NextResponse.json(ok({ 
      success: true, 
      configured: !!(configStore.visionApiUrl && configStore.visionApiKey),
      modelName: configStore.modelName,
    }));
  } catch (e) {
    console.error("POST /api/config:", e);
    return NextResponse.json(error("Failed to update config"), { status: 500 });
  }
}

export function getConfig(): Config {
  return configStore;
}
