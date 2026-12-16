function createNoChartResult(
  errorMessage = "This image does not contain sizes or a size chart.",
  { missingApiKey = false } = {},
) {
  return {
    hasSizeChart: false,
    usedFallback: false,
    missingApiKey,
    errorMessage,
    unit: "cm",
    columns: [],
    rows: [],
  };
}

function parseJsonResponse(rawText) {
  if (!rawText || typeof rawText !== "string") return null;
  const cleaned = rawText
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  return JSON.parse(cleaned);
}

function normalizeExtractedPayload(parsed) {
  if (!parsed || typeof parsed !== "object") {
    return createNoChartResult(
      "This image does not contain sizes or a size chart.",
    );
  }

  if (parsed.hasSizeChart === false) {
    const reason = String(parsed.reason || "").trim();
    return createNoChartResult(
      reason || "This image does not contain sizes or a size chart.",
    );
  }

  const unit = parsed?.unit === "inches" ? "inches" : "cm";
  const columns = Array.isArray(parsed?.columns)
    ? parsed.columns.map((c) => String(c).trim()).filter(Boolean).slice(0, 6)
    : [];
  const rawRows = Array.isArray(parsed?.rows) ? parsed.rows : [];

  if (columns.length === 0 || rawRows.length === 0) {
    return createNoChartResult(
      "This image does not contain sizes or a size chart.",
    );
  }

  const rows = rawRows
    .slice(0, 20)
    .map((row, idx) => {
      const uncertainMap = {};
      if (Array.isArray(row?.uncertain)) {
        row.uncertain.forEach((col) => {
          uncertainMap[String(col)] = true;
        });
      }
      const size = String(row?.size || "").trim();
      const values = {};
      let hasMeasurement = false;
      columns.forEach((col) => {
        const val = String(row?.values?.[col] ?? "").trim();
        if (val && val !== "-") {
          hasMeasurement = true;
        }
        values[col] = val;
      });
      if (!size || !hasMeasurement) {
        return null;
      }
      return {
        id: `ocr-${idx}-${Date.now()}`,
        size,
        values,
        uncertain: uncertainMap,
      };
    })
    .filter(Boolean);

  if (rows.length === 0) {
    return createNoChartResult(
      "This image does not contain sizes or a readable size chart table.",
    );
  }

  return {
    hasSizeChart: true,
    usedFallback: false,
    missingApiKey: false,
    errorMessage: "",
    unit,
    columns,
    rows,
  };
}

const EXTRACTION_PROMPT = `Analyze this image carefully and check whether it contains a product size chart or measurement table with sizes (for example XS/S/M/L/XL, shoe sizes, ring sizes, kids ages, or chest/waist/length measurements).

- If the image does NOT contain a size chart or size measurements (for example: a poster, photo, banner, logo, text flyer, or product photo with no size table), return strictly:
{"hasSizeChart": false, "reason": "This image does not contain sizes or a size chart."}

- If it DOES contain a size chart, extract it into strict JSON with this exact shape:
{
  "hasSizeChart": true,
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
- Never invent, guess, or fabricate sample size rows if the image does not show a real size chart.
- Exclude the "Size" column from "columns" (each row has a top-level "size" string).
- Format numeric ranges with " to " (e.g. "91 to 96").
- Include any column names in "uncertain" where the text is blurry or ambiguous.
- Return JSON only.`;

export async function extractChartFromImage(imageDataUrl) {
  if (!imageDataUrl || typeof imageDataUrl !== "string") {
    return createNoChartResult("No valid image file was provided.");
  }

  const match = imageDataUrl.match(/^data:([^;]+);base64,(.+)$/);
  if (!match) {
    return createNoChartResult(
      "Unsupported image format. Please upload a JPG, PNG, or WebP image.",
    );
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
        return normalizeExtractedPayload(parseJsonResponse(text));
      }
    } catch {
      // Fall through to next provider or error result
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
        return normalizeExtractedPayload(parseJsonResponse(text));
      }
    } catch {
      // Fall through to error result
    }
  }

  if (!geminiKey && !openaiKey) {
    return createNoChartResult(
      "Could not fetch sizes from this image: no size chart was detected (set GEMINI_API_KEY or OPENAI_API_KEY on the server for AI image extraction, or import via CSV / Templates).",
      { missingApiKey: true },
    );
  }

  return createNoChartResult(
    "This image does not contain sizes or a readable size chart. Please try another image.",
  );
}
