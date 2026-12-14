const FALLBACK_RESULT = {
  usedFallback: true,
  unit: "cm",
  columns: ["Chest", "Waist", "Length"],
  rows: [
    {
      id: "imp-1",
      size: "S",
      values: { Chest: "91 to 96", Waist: "76", Length: "69" },
      uncertain: {},
    },
    {
      id: "imp-2",
      size: "M",
      values: { Chest: "96 to 101", Waist: "81", Length: "72" },
      uncertain: { Chest: true },
    },
    {
      id: "imp-3",
      size: "L",
      values: { Chest: "101 to 106", Waist: "86", Length: "74" },
      uncertain: { Length: true },
    },
    {
      id: "imp-4",
      size: "XL",
      values: { Chest: "106 to 112", Waist: "91", Length: "76" },
      uncertain: {},
    },
  ],
};

function normalizeExtractedPayload(parsed) {
  const unit = parsed?.unit === "inches" ? "inches" : "cm";
  const columns = Array.isArray(parsed?.columns)
    ? parsed.columns.map((c) => String(c).trim()).filter(Boolean).slice(0, 6)
    : [];
  const rawRows = Array.isArray(parsed?.rows) ? parsed.rows : [];

  if (columns.length === 0 || rawRows.length === 0) {
    return null;
  }

  const rows = rawRows.slice(0, 15).map((row, idx) => {
    const uncertainMap = {};
    if (Array.isArray(row?.uncertain)) {
      row.uncertain.forEach((col) => {
        uncertainMap[String(col)] = true;
      });
    }
    const values = {};
    columns.forEach((col) => {
      values[col] = String(row?.values?.[col] ?? "").trim();
    });
    return {
      id: `ocr-${idx}-${Date.now()}`,
      size: String(row?.size || `Size ${idx + 1}`).trim(),
      values,
      uncertain: uncertainMap,
    };
  });

  return {
    usedFallback: false,
    unit,
    columns,
    rows,
  };
}

const EXTRACTION_PROMPT = `Extract the size chart table from this image into strict JSON with this exact shape:
{
  "unit": "cm" | "inches",
  "columns": ["Chest", "Waist"],
  "rows": [
    {
      "size": "S",
      "values": { "Chest": "91 to 96", "Waist": "76" },
      "uncertain": ["Chest"]
    }
  ]
}
Rules:
- Exclude the "Size" column from "columns" (each row has a top-level "size" string).
- Format numeric ranges with " to " (e.g. "91 to 96").
- Include any column names in "uncertain" where the text is blurry or ambiguous.
- Return JSON only.`;

export async function extractChartFromImage(imageDataUrl) {
  if (!imageDataUrl || typeof imageDataUrl !== "string") {
    return FALLBACK_RESULT;
  }

  const match = imageDataUrl.match(/^data:([^;]+);base64,(.+)$/);
  if (!match) {
    return FALLBACK_RESULT;
  }

  const mimeType = match[1];
  const base64Data = match[2];

  const geminiKey = process.env.GEMINI_API_KEY;
  if (geminiKey) {
    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(geminiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  { text: EXTRACTION_PROMPT },
                  { inlineData: { mimeType, data: base64Data } },
                ],
              },
            ],
            generationConfig: {
              responseMimeType: "application/json",
            },
          }),
        },
      );
      if (response.ok) {
        const json = await response.json();
        const text =
          json?.candidates?.[0]?.content?.parts?.[0]?.text || "";
        const normalized = normalizeExtractedPayload(JSON.parse(text));
        if (normalized) return normalized;
      }
    } catch {
      // Fall through to next provider or fallback
    }
  }

  const openaiKey = process.env.OPENAI_API_KEY;
  if (openaiKey) {
    try {
      const response = await fetch(
        "https://api.openai.com/v1/chat/completions",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${openaiKey}`,
          },
          body: JSON.stringify({
            model: "gpt-4o-mini",
            response_format: { type: "json_object" },
            messages: [
              {
                role: "user",
                content: [
                  { type: "text", text: EXTRACTION_PROMPT },
                  { type: "image_url", image_url: { url: imageDataUrl } },
                ],
              },
            ],
          }),
        },
      );
      if (response.ok) {
        const json = await response.json();
        const text = json?.choices?.[0]?.message?.content || "";
        const normalized = normalizeExtractedPayload(JSON.parse(text));
        if (normalized) return normalized;
      }
    } catch {
      // Fall through to fallback
    }
  }

  return FALLBACK_RESULT;
}
