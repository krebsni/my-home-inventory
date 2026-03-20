interface VisionItem {
  name: string;
  quantity: number;
  unit: string;
  price: number | null;
  estimatedShelfLifeDays: number | null;
}

interface VisionResponse {
  items: VisionItem[];
  storeName?: string;
  totalAmount?: number;
  purchaseDate?: string;
}

const SYSTEM_PROMPT = `You are a receipt parser. Analyze the receipt image and extract all products and metadata.

Return a JSON object with this exact structure:
{
  "items": [
    {
      "name": "product name",
      "quantity": 1,
      "unit": "pcs",
      "price": 2.99,
      "estimatedShelfLifeDays": 7
    }
  ],
  "storeName": "optional store name",
  "totalAmount": 45.99,
  "purchaseDate": "2024-03-19"
}

Rules:
- Only include actual products (not totals, taxes, or store info)
- quantity: number of items (default to 1 if unclear)
- unit: "pcs", "kg", "L", "pack", "g", "ml" etc (default to "pcs")
- price: the item price if visible, otherwise null
- estimatedShelfLifeDays: your best estimate based on product type (e.g., milk=7, bread=5, canned=365, frozen=90). Default to 14 if unsure.
- Be specific with product names (e.g., "Whole Milk 1L" not just "Milk")
- purchaseDate: extract the date from the receipt if visible. Format as YYYY-MM-DD. This is critical for calculating product expiry!
- If the receipt is hard to read or unclear, still try your best but note it in the response`;

function buildApiUrl(baseUrl: string): string {
  const url = new URL(baseUrl);
  if (!url.pathname.includes("/v1/")) {
    url.pathname = url.pathname.replace(/\/$/, "") + "/v1/chat/completions";
  }
  return url.toString();
}

export async function parseReceipt(imageUrl: string, apiUrl: string, apiKey: string, modelName: string = "qwen-vl-max"): Promise<VisionResponse> {
  const imagePath = imageUrl.replace("/uploads/", "");
  const fullPath = `file://${process.cwd()}/public/uploads/${imagePath}`;
  const endpoint = buildApiUrl(apiUrl);

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: modelName,
      messages: [
        {
          role: "system",
          content: SYSTEM_PROMPT,
        },
        {
          role: "user",
          content: [
            {
              type: "image_url",
              image_url: { url: fullPath },
            },
          ],
        },
      ],
      max_tokens: 2048,
      temperature: 0.1,
    }),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Vision API error: ${response.status} - ${text}`);
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content;

  if (!content) {
    throw new Error("No content in vision API response");
  }

  const jsonMatch = content.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error("Could not parse JSON from vision response");
  }

  const parsed = JSON.parse(jsonMatch[0]) as VisionResponse;

  if (!parsed.items || !Array.isArray(parsed.items)) {
    throw new Error("Invalid response format from vision API");
  }

  return parsed;
}
