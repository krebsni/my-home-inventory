import { NextResponse } from "next/server";
import { ok, error } from "@/app/lib/api";
import { getConfig } from "@/app/api/config/route";

function buildApiUrl(baseUrl: string, path: string): string {
  const url = new URL(baseUrl);
  url.pathname = path;
  return url.toString();
}

export async function GET() {
  try {
    const config = getConfig();

    if (!config.visionApiUrl || !config.visionApiKey) {
      return NextResponse.json(error("Vision API not configured"), { status: 400 });
    }

    const modelsEndpoint = buildApiUrl(config.visionApiUrl, "/v1/models");

    const response = await fetch(modelsEndpoint, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${config.visionApiKey}`,
      },
    });

    if (!response.ok) {
      const text = await response.text();
      return NextResponse.json(error(`Failed to fetch models: ${response.status} - ${text}`), { status: 400 });
    }

    const data = await response.json();
    
    const models = data.data?.map((m: { id: string; created?: number }) => ({
      id: m.id,
      created: m.created,
    })) || [];

    return NextResponse.json(ok({ models }));
  } catch (e) {
    console.error("GET /api/config/models:", e);
    const message = e instanceof Error ? e.message : "Failed to fetch models";
    return NextResponse.json(error(message), { status: 500 });
  }
}
