import { NextResponse } from "next/server";
import { ok, error } from "@/app/lib/api";
import { getConfig } from "@/app/api/config/route";

function buildApiUrl(baseUrl: string): string {
  const url = new URL(baseUrl);
  if (!url.pathname.includes("/v1/")) {
    url.pathname = url.pathname.replace(/\/$/, "") + "/v1/chat/completions";
  }
  return url.toString();
}

export async function POST() {
  try {
    const config = getConfig();

    if (!config.visionApiUrl || !config.visionApiKey) {
      return NextResponse.json(error("Vision API not configured"), { status: 400 });
    }

    const apiUrl = buildApiUrl(config.visionApiUrl);

    const response = await fetch(apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${config.visionApiKey}`,
      },
      body: JSON.stringify({
        model: config.modelName,
        messages: [
          {
            role: "user",
            content: "Reply with exactly: {\"status\": \"ok\"}",
          },
        ],
        max_tokens: 50,
      }),
    });

    if (!response.ok) {
      const text = await response.text();
      return NextResponse.json(error(`API Error ${response.status}: ${text}`), { status: 400 });
    }

    const data = await response.json();
    
    if (data.error) {
      return NextResponse.json(error(`API Error: ${data.error.message || JSON.stringify(data.error)}`), { status: 400 });
    }

    return NextResponse.json(ok({ success: true, message: `Connection successful! Using model: ${config.modelName}` }));
  } catch (e) {
    console.error("POST /api/config/test:", e);
    const message = e instanceof Error ? e.message : "Failed to test connection";
    return NextResponse.json(error(message), { status: 500 });
  }
}
