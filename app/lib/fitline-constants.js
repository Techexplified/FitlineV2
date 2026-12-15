export const COUNTRY_DEFAULTS = [
  { name: "India", unit: "cm", sizeStandard: "IN" },
  { name: "United States", unit: "inches", sizeStandard: "US" },
  { name: "United Kingdom", unit: "cm", sizeStandard: "UK" },
  { name: "Canada", unit: "inches", sizeStandard: "US" },
  { name: "Australia", unit: "cm", sizeStandard: "AU" },
  { name: "Germany", unit: "cm", sizeStandard: "EU" },
  { name: "France", unit: "cm", sizeStandard: "EU" },
  { name: "Japan", unit: "cm", sizeStandard: "JP" },
];

export const INTERNATIONAL_COUNTRIES = [
  { code: "US", name: "United States" },
  { code: "UK", name: "United Kingdom" },
  { code: "EU", name: "Europe" },
  { code: "IN", name: "India" },
  { code: "JP", name: "Japan" },
  { code: "AU", name: "Australia" },
  { code: "CN", name: "China" },
  { code: "KR", name: "South Korea" },
  { code: "BR", name: "Brazil" },
  { code: "MX", name: "Mexico" },
  { code: "FR", name: "France" },
  { code: "IT", name: "Italy" },
  { code: "DE", name: "Germany" },
  { code: "AE", name: "UAE" },
  { code: "CA", name: "Canada" },
];

export const TEMPLATES = [
  {
    id: "apparel",
    title: "Apparel",
    subtitle: "tops & tees",
    measurements: ["Chest", "Waist", "Length"],
    rows: [
      {
        id: "xs",
        size: "XS",
        intl: { US: "2", UK: "6", EU: "34", IN: "34", JP: "5", AU: "6" },
        values: { Chest: "86 to 91", Waist: "71", Length: "66" },
      },
      {
        id: "s",
        size: "S",
        intl: { US: "4", UK: "8", EU: "36", IN: "36", JP: "7", AU: "8" },
        values: { Chest: "91 to 96", Waist: "76", Length: "69" },
      },
      {
        id: "m",
        size: "M",
        intl: { US: "6", UK: "10", EU: "38", IN: "38", JP: "9", AU: "10" },
        values: { Chest: "96 to 101", Waist: "81", Length: "72" },
      },
      {
        id: "l",
        size: "L",
        intl: { US: "8", UK: "12", EU: "40", IN: "40", JP: "11", AU: "12" },
        values: { Chest: "101 to 106", Waist: "86", Length: "74" },
      },
      {
        id: "xl",
        size: "XL",
        intl: { US: "10", UK: "14", EU: "42", IN: "42", JP: "13", AU: "14" },
        values: { Chest: "106 to 112", Waist: "91", Length: "76" },
      },
    ],
  },
  {
    id: "footwear",
    title: "Footwear",
    subtitle: "US / EU / cm",
    measurements: ["Foot length"],
    rows: [
      {
        id: "f1",
        size: "7",
        intl: { US: "7", UK: "6", EU: "40", IN: "6", JP: "25", AU: "7" },
        values: { "Foot length": "25" },
      },
      {
        id: "f2",
        size: "8",
        intl: { US: "8", UK: "7", EU: "41", IN: "7", JP: "26", AU: "8" },
        values: { "Foot length": "26" },
      },
      {
        id: "f3",
        size: "9",
        intl: { US: "9", UK: "8", EU: "42", IN: "8", JP: "27", AU: "9" },
        values: { "Foot length": "27" },
      },
      {
        id: "f4",
        size: "10",
        intl: { US: "10", UK: "9", EU: "43", IN: "9", JP: "28", AU: "10" },
        values: { "Foot length": "28" },
      },
      {
        id: "f5",
        size: "11",
        intl: { US: "11", UK: "10", EU: "44", IN: "10", JP: "29", AU: "11" },
        values: { "Foot length": "29" },
      },
    ],
  },
  {
    id: "rings",
    title: "Rings",
    subtitle: "inner diameter",
    measurements: ["Diameter", "Circumference"],
    rows: [
      {
        id: "r1",
        size: "5",
        intl: { US: "5", UK: "J 1/2", EU: "49", IN: "9", JP: "9", AU: "J 1/2" },
        values: { Diameter: "1.6", Circumference: "4.9" },
      },
      {
        id: "r2",
        size: "6",
        intl: { US: "6", UK: "L 1/2", EU: "52", IN: "12", JP: "11", AU: "L 1/2" },
        values: { Diameter: "1.7", Circumference: "5.2" },
      },
      {
        id: "r3",
        size: "7",
        intl: { US: "7", UK: "N 1/2", EU: "54", IN: "14", JP: "14", AU: "N 1/2" },
        values: { Diameter: "1.7", Circumference: "5.4" },
      },
      {
        id: "r4",
        size: "8",
        intl: { US: "8", UK: "P 1/2", EU: "57", IN: "17", JP: "16", AU: "P 1/2" },
        values: { Diameter: "1.8", Circumference: "5.7" },
      },
      {
        id: "r5",
        size: "9",
        intl: { US: "9", UK: "R 1/2", EU: "60", IN: "19", JP: "18", AU: "R 1/2" },
        values: { Diameter: "1.9", Circumference: "6.0" },
      },
    ],
  },
  {
    id: "kids",
    title: "Kids",
    subtitle: "by age",
    measurements: ["Height", "Chest"],
    rows: [
      {
        id: "k1",
        size: "2Y",
        intl: { US: "2T", UK: "2-3", EU: "92", IN: "2-3", JP: "90", AU: "2" },
        values: { Height: "86 to 92", Chest: "53" },
      },
      {
        id: "k2",
        size: "4Y",
        intl: { US: "4T", UK: "3-4", EU: "104", IN: "3-4", JP: "100", AU: "4" },
        values: { Height: "98 to 104", Chest: "56" },
      },
      {
        id: "k3",
        size: "6Y",
        intl: { US: "6", UK: "5-6", EU: "116", IN: "5-6", JP: "120", AU: "6" },
        values: { Height: "110 to 116", Chest: "60" },
      },
      {
        id: "k4",
        size: "8Y",
        intl: { US: "8", UK: "7-8", EU: "128", IN: "7-8", JP: "130", AU: "8" },
        values: { Height: "122 to 128", Chest: "64" },
      },
      {
        id: "k5",
        size: "10Y",
        intl: { US: "10", UK: "9-10", EU: "140", IN: "9-10", JP: "140", AU: "10" },
        values: { Height: "134 to 140", Chest: "70" },
      },
    ],
  },
  {
    id: "intimates",
    title: "Intimates",
    subtitle: "band & cup",
    measurements: ["Underbust", "Bust"],
    rows: [
      {
        id: "i1",
        size: "32A",
        intl: { US: "32A", UK: "32A", EU: "70A", IN: "32A", JP: "A70", AU: "10A" },
        values: { Underbust: "68 to 72", Bust: "81 to 83" },
      },
      {
        id: "i2",
        size: "32B",
        intl: { US: "32B", UK: "32B", EU: "70B", IN: "32B", JP: "B70", AU: "10B" },
        values: { Underbust: "68 to 72", Bust: "83 to 85" },
      },
      {
        id: "i3",
        size: "34B",
        intl: { US: "34B", UK: "34B", EU: "75B", IN: "34B", JP: "B75", AU: "12B" },
        values: { Underbust: "73 to 77", Bust: "88 to 90" },
      },
      {
        id: "i4",
        size: "34C",
        intl: { US: "34C", UK: "34C", EU: "75C", IN: "34C", JP: "C75", AU: "12C" },
        values: { Underbust: "73 to 77", Bust: "90 to 92" },
      },
      {
        id: "i5",
        size: "36C",
        intl: { US: "36C", UK: "36C", EU: "80C", IN: "36C", JP: "C80", AU: "14C" },
        values: { Underbust: "78 to 82", Bust: "95 to 97" },
      },
    ],
  },
  {
    id: "custom",
    title: "Custom",
    subtitle: "your own product",
    measurements: ["Width", "Length"],
    rows: [
      {
        id: "c1",
        size: "S",
        intl: { US: "S", UK: "S", EU: "S", IN: "S", JP: "S", AU: "S" },
        values: { Width: "48", Length: "68" },
      },
      {
        id: "c2",
        size: "M",
        intl: { US: "M", UK: "M", EU: "M", IN: "M", JP: "M", AU: "M" },
        values: { Width: "52", Length: "71" },
      },
      {
        id: "c3",
        size: "L",
        intl: { US: "L", UK: "L", EU: "L", IN: "L", JP: "L", AU: "L" },
        values: { Width: "56", Length: "74" },
      },
    ],
  },
];

export const INITIAL_BRANDS = [
  { id: "zara", name: "Zara", selected: true },
  { id: "hm", name: "H&M", selected: true },
  { id: "uniqlo", name: "Uniqlo", selected: true },
  { id: "nike", name: "Nike", selected: true },
  { id: "adidas", name: "Adidas", selected: true },
  { id: "levis", name: "Levi's", selected: true },
  { id: "mango", name: "Mango", selected: false },
  { id: "gap", name: "Gap", selected: false },
  { id: "asos", name: "ASOS", selected: false },
  { id: "shein", name: "Shein", selected: false },
];

// Positive offset means this brand runs smaller than standard (need to size up less when converting from it),
// negative offset means this brand runs larger/relaxed. Used to shift recommended row index.
export const BRAND_FIT_OFFSETS = {
  Zara: -1,
  Mango: -1,
  Shein: -1,
  ASOS: 0,
  Uniqlo: 0,
  Nike: 0,
  Adidas: 0,
  "H&M": 1,
  Gap: 1,
  "Levi's": 0,
};

function makeDiagramDataUrl(svgInner) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 150" fill="none">${svgInner}</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const DIAGRAM_LIBRARY = [
  {
    id: "apparel-measure",
    title: "Tops & Tees",
    subtitle: "Chest · Waist · Length",
    templateId: "apparel",
    url: makeDiagramDataUrl(
      '<rect width="260" height="150" rx="10" fill="#F8FAFC"/>' +
        '<path d="M90 28L70 42L79 60L92 52V122H168V52L181 60L190 42L170 28C163 36 149 41 130 41C111 41 97 36 90 28Z" fill="#FFFFFF" stroke="#1E293B" stroke-width="2" stroke-linejoin="round"/>' +
        '<line x1="92" y1="68" x2="168" y2="68" stroke="#2563EB" stroke-width="2" stroke-dasharray="4 3"/>' +
        '<line x1="92" y1="96" x2="168" y2="96" stroke="#0EA5E9" stroke-width="2" stroke-dasharray="4 3"/>' +
        '<line x1="184" y1="30" x2="184" y2="122" stroke="#64748B" stroke-width="1.6" stroke-dasharray="3 3"/>' +
        '<circle cx="130" cy="68" r="9" fill="#2563EB"/><text x="130" y="71.5" font-family="sans-serif" font-size="10" font-weight="700" fill="#FFF" text-anchor="middle">A</text>' +
        '<circle cx="130" cy="96" r="9" fill="#0EA5E9"/><text x="130" y="99.5" font-family="sans-serif" font-size="10" font-weight="700" fill="#FFF" text-anchor="middle">B</text>' +
        '<circle cx="184" cy="76" r="9" fill="#475569"/><text x="184" y="79.5" font-family="sans-serif" font-size="10" font-weight="700" fill="#FFF" text-anchor="middle">C</text>' +
        '<text x="16" y="138" font-family="sans-serif" font-size="10" fill="#475569">A: Chest   B: Waist   C: Length</text>',
    ),
  },
  {
    id: "bottoms-measure",
    title: "Pants & Jeans",
    subtitle: "Waist · Hip · Inseam",
    templateId: "apparel",
    url: makeDiagramDataUrl(
      '<rect width="260" height="150" rx="10" fill="#F8FAFC"/>' +
        '<path d="M96 24H164L172 122H142L130 68L118 122H88L96 24Z" fill="#FFFFFF" stroke="#1E293B" stroke-width="2" stroke-linejoin="round"/>' +
        '<line x1="96" y1="32" x2="164" y2="32" stroke="#2563EB" stroke-width="2" stroke-dasharray="4 3"/>' +
        '<line x1="92" y1="54" x2="168" y2="54" stroke="#0EA5E9" stroke-width="2" stroke-dasharray="4 3"/>' +
        '<line x1="138" y1="70" x2="145" y2="122" stroke="#64748B" stroke-width="1.8" stroke-dasharray="3 3"/>' +
        '<circle cx="130" cy="32" r="9" fill="#2563EB"/><text x="130" y="35.5" font-family="sans-serif" font-size="10" font-weight="700" fill="#FFF" text-anchor="middle">A</text>' +
        '<circle cx="130" cy="54" r="9" fill="#0EA5E9"/><text x="130" y="57.5" font-family="sans-serif" font-size="10" font-weight="700" fill="#FFF" text-anchor="middle">B</text>' +
        '<circle cx="152" cy="96" r="9" fill="#475569"/><text x="152" y="99.5" font-family="sans-serif" font-size="10" font-weight="700" fill="#FFF" text-anchor="middle">C</text>' +
        '<text x="16" y="138" font-family="sans-serif" font-size="10" fill="#475569">A: Waist   B: Hip   C: Inseam</text>',
    ),
  },
  {
    id: "dresses-measure",
    title: "Dresses",
    subtitle: "Bust · Waist · Length",
    templateId: "dresses",
    url: makeDiagramDataUrl(
      '<rect width="260" height="150" rx="10" fill="#F8FAFC"/>' +
        '<path d="M104 22L94 56L76 122H184L166 56L156 22C149 28 140 31 130 31C120 31 111 28 104 22Z" fill="#FFFFFF" stroke="#1E293B" stroke-width="2" stroke-linejoin="round"/>' +
        '<line x1="97" y1="45" x2="163" y2="45" stroke="#2563EB" stroke-width="2" stroke-dasharray="4 3"/>' +
        '<line x1="94" y1="64" x2="166" y2="64" stroke="#0EA5E9" stroke-width="2" stroke-dasharray="4 3"/>' +
        '<line x1="192" y1="24" x2="192" y2="122" stroke="#64748B" stroke-width="1.6" stroke-dasharray="3 3"/>' +
        '<circle cx="130" cy="45" r="9" fill="#2563EB"/><text x="130" y="48.5" font-family="sans-serif" font-size="10" font-weight="700" fill="#FFF" text-anchor="middle">A</text>' +
        '<circle cx="130" cy="64" r="9" fill="#0EA5E9"/><text x="130" y="67.5" font-family="sans-serif" font-size="10" font-weight="700" fill="#FFF" text-anchor="middle">B</text>' +
        '<circle cx="192" cy="74" r="9" fill="#475569"/><text x="192" y="77.5" font-family="sans-serif" font-size="10" font-weight="700" fill="#FFF" text-anchor="middle">C</text>' +
        '<text x="16" y="138" font-family="sans-serif" font-size="10" fill="#475569">A: Bust   B: Waist   C: Length</text>',
    ),
  },
  {
    id: "footwear-measure",
    title: "Footwear",
    subtitle: "Heel to toe length",
    templateId: "footwear",
    url: makeDiagramDataUrl(
      '<rect width="260" height="150" rx="10" fill="#F8FAFC"/>' +
        '<path d="M58 96C52 82 60 58 84 54C102 51 116 62 142 64C172 67 204 72 206 90C208 106 184 110 144 110C106 110 66 112 58 96Z" fill="#FFFFFF" stroke="#1E293B" stroke-width="2" stroke-linejoin="round"/>' +
        '<line x1="56" y1="122" x2="206" y2="122" stroke="#2563EB" stroke-width="2"/>' +
        '<line x1="56" y1="115" x2="56" y2="128" stroke="#2563EB" stroke-width="2"/>' +
        '<line x1="206" y1="115" x2="206" y2="128" stroke="#2563EB" stroke-width="2"/>' +
        '<circle cx="131" cy="122" r="9" fill="#2563EB"/><text x="131" y="125.5" font-family="sans-serif" font-size="10" font-weight="700" fill="#FFF" text-anchor="middle">A</text>' +
        '<text x="130" y="34" font-family="sans-serif" font-size="11" font-weight="600" fill="#1E293B" text-anchor="middle">Measure heel to longest toe</text>' +
        '<text x="130" y="142" font-family="sans-serif" font-size="10" fill="#475569" text-anchor="middle">A: Foot length (stand flat on paper)</text>',
    ),
  },
  {
    id: "outerwear-measure",
    title: "Hoodies & Jackets",
    subtitle: "Chest · Sleeve · Length",
    templateId: "apparel",
    url: makeDiagramDataUrl(
      '<rect width="260" height="150" rx="10" fill="#F8FAFC"/>' +
        '<path d="M98 28L56 54L68 106L88 98V122H172V98L192 106L204 54L162 28L148 20H112L98 28Z" fill="#FFFFFF" stroke="#1E293B" stroke-width="2" stroke-linejoin="round"/>' +
        '<line x1="88" y1="68" x2="172" y2="68" stroke="#2563EB" stroke-width="2" stroke-dasharray="4 3"/>' +
        '<line x1="162" y1="28" x2="198" y2="100" stroke="#0EA5E9" stroke-width="2" stroke-dasharray="4 3"/>' +
        '<circle cx="130" cy="68" r="9" fill="#2563EB"/><text x="130" y="71.5" font-family="sans-serif" font-size="10" font-weight="700" fill="#FFF" text-anchor="middle">A</text>' +
        '<circle cx="182" cy="66" r="9" fill="#0EA5E9"/><text x="182" y="69.5" font-family="sans-serif" font-size="10" font-weight="700" fill="#FFF" text-anchor="middle">B</text>' +
        '<text x="16" y="138" font-family="sans-serif" font-size="10" fill="#475569">A: Chest width   B: Sleeve length</text>',
    ),
  },
  {
    id: "body-measure",
    title: "Body Measurements",
    subtitle: "Bust / Chest · Waist · Hips",
    templateId: "apparel",
    url: makeDiagramDataUrl(
      '<rect width="260" height="150" rx="10" fill="#F8FAFC"/>' +
        '<circle cx="130" cy="24" r="10" fill="#FFFFFF" stroke="#1E293B" stroke-width="2"/>' +
        '<path d="M104 42C112 37 148 37 156 42L164 78H150L154 124H106L110 78H96L104 42Z" fill="#FFFFFF" stroke="#1E293B" stroke-width="2" stroke-linejoin="round"/>' +
        '<line x1="102" y1="54" x2="158" y2="54" stroke="#2563EB" stroke-width="2" stroke-dasharray="4 3"/>' +
        '<line x1="108" y1="73" x2="152" y2="73" stroke="#0EA5E9" stroke-width="2" stroke-dasharray="4 3"/>' +
        '<line x1="105" y1="94" x2="155" y2="94" stroke="#64748B" stroke-width="2" stroke-dasharray="4 3"/>' +
        '<circle cx="130" cy="54" r="8" fill="#2563EB"/><text x="130" y="57" font-family="sans-serif" font-size="9.5" font-weight="700" fill="#FFF" text-anchor="middle">A</text>' +
        '<circle cx="130" cy="73" r="8" fill="#0EA5E9"/><text x="130" y="76" font-family="sans-serif" font-size="9.5" font-weight="700" fill="#FFF" text-anchor="middle">B</text>' +
        '<circle cx="130" cy="94" r="8" fill="#475569"/><text x="130" y="97" font-family="sans-serif" font-size="9.5" font-weight="700" fill="#FFF" text-anchor="middle">C</text>' +
        '<text x="16" y="140" font-family="sans-serif" font-size="10" fill="#475569">A: Chest   B: Natural waist   C: Hips</text>',
    ),
  },
];

export function getDefaultDiagramUrl(templateId) {
  return (
    DIAGRAM_LIBRARY.find((item) => item.templateId === templateId)?.url ||
    DIAGRAM_LIBRARY[0].url
  );
}

export const PLAN_CONFIG = {
  free: {
    id: "free",
    name: "Free",
    monthlyAmount: 0,
    yearlyAmount: 0,
    maxGuides: 3,
    maxSizes: 5,
    maxIntlSystems: 2,
    maxAiRecos: 50,
    maxAiImports: 2,
    allowCustomCss: false,
    allowRemoveBranding: false,
  },
  starter: {
    id: "starter",
    name: "Starter",
    monthlyAmount: 5.99,
    yearlyAmount: 4.79,
    maxGuides: 15,
    maxSizes: 999,
    maxIntlSystems: 999,
    maxAiRecos: 1000,
    maxAiImports: 20,
    allowCustomCss: false,
    allowRemoveBranding: true,
  },
  growth: {
    id: "growth",
    name: "Growth",
    monthlyAmount: 11.99,
    yearlyAmount: 9.59,
    maxGuides: 999,
    maxSizes: 999,
    maxIntlSystems: 999,
    maxAiRecos: 3000,
    maxAiImports: 50,
    allowCustomCss: false,
    allowRemoveBranding: true,
  },
  pro: {
    id: "pro",
    name: "Pro",
    monthlyAmount: 22.99,
    yearlyAmount: 18.39,
    maxGuides: 999,
    maxSizes: 999,
    maxIntlSystems: 999,
    maxAiRecos: 8000,
    maxAiImports: 999,
    allowCustomCss: true,
    allowRemoveBranding: true,
  },
};

export function formatMoney(amountRaw, currencyCode = "USD") {
  const num = Number.parseFloat(amountRaw);
  if (Number.isNaN(num)) return "$0.00";
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currencyCode || "USD",
    }).format(num);
  } catch {
    return `$${num.toFixed(2)}`;
  }
}

export function safeJsonParse(raw, fallback) {
  if (!raw || typeof raw !== "string") return fallback;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function parseCellMidpoint(raw) {
  const nums = String(raw || "")
    .match(/\d+(\.\d+)?/g)
    ?.map((n) => Number.parseFloat(n))
    .filter((n) => !Number.isNaN(n));
  if (!nums || nums.length === 0) return null;
  if (nums.length === 1) return nums[0];
  return (nums[0] + nums[1]) / 2;
}

export function recommendRowByMeasurements(rows, cols, inputValues, transformCell) {
  if (!Array.isArray(rows) || rows.length === 0) return null;
  let bestRow = null;
  let bestDist = Infinity;

  for (const row of rows) {
    let dist = 0;
    let count = 0;
    for (const col of cols) {
      const val = Number.parseFloat(inputValues?.[col]);
      const rawCell = row.values?.[col] || "";
      const cell = transformCell ? transformCell(rawCell) : rawCell;
      const mid = parseCellMidpoint(cell);
      if (!Number.isNaN(val) && val > 0 && mid != null) {
        dist += Math.abs(val - mid);
        count += 1;
      }
    }
    if (count > 0 && dist < bestDist) {
      bestDist = dist;
      bestRow = row;
    }
  }
  return bestRow?.size || null;
}

export const FONT_OPTIONS = [
  { label: "Use theme font", value: "inherit", googleFont: null },
  {
    label: "System UI",
    value: "-apple-system, BlinkMacSystemFont, sans-serif",
    googleFont: null,
  },
  { label: "Inter", value: '"Inter", sans-serif', googleFont: "Inter:wght@400;500;600;700" },
  { label: "DM Sans", value: '"DM Sans", sans-serif', googleFont: "DM+Sans:wght@400;500;600;700" },
  {
    label: "Plus Jakarta Sans",
    value: '"Plus Jakarta Sans", sans-serif',
    googleFont: "Plus+Jakarta+Sans:wght@400;500;600;700",
  },
  { label: "Poppins", value: '"Poppins", sans-serif', googleFont: "Poppins:wght@400;500;600;700" },
  {
    label: "Montserrat",
    value: '"Montserrat", sans-serif',
    googleFont: "Montserrat:wght@400;500;600;700",
  },
  { label: "Lato", value: '"Lato", sans-serif', googleFont: "Lato:wght@400;700" },
  {
    label: "Open Sans",
    value: '"Open Sans", sans-serif',
    googleFont: "Open+Sans:wght@400;500;600;700",
  },
  { label: "Roboto", value: '"Roboto", sans-serif', googleFont: "Roboto:wght@400;500;700" },
  { label: "Manrope", value: '"Manrope", sans-serif', googleFont: "Manrope:wght@400;500;600;700" },
  {
    label: "Work Sans",
    value: '"Work Sans", sans-serif',
    googleFont: "Work+Sans:wght@400;500;600;700",
  },
  { label: "Nunito", value: '"Nunito", sans-serif', googleFont: "Nunito:wght@400;600;700" },
  {
    label: "Playfair Display",
    value: '"Playfair Display", serif',
    googleFont: "Playfair+Display:wght@400;600;700",
  },
  {
    label: "Merriweather",
    value: '"Merriweather", serif',
    googleFont: "Merriweather:wght@400;700",
  },
  { label: "Lora", value: '"Lora", serif', googleFont: "Lora:wght@400;600;700" },
  { label: "Georgia", value: "Georgia, serif", googleFont: null },
  {
    label: "Times New Roman",
    value: '"Times New Roman", Times, serif',
    googleFont: null,
  },
  {
    label: "JetBrains Mono",
    value: '"JetBrains Mono", monospace',
    googleFont: "JetBrains+Mono:wght@400;500;600",
  },
];

export function getGoogleFontStylesheet(fontFamilyValue) {
  const match = FONT_OPTIONS.find((item) => item.value === fontFamilyValue);
  if (!match?.googleFont) return null;
  return `https://fonts.googleapis.com/css2?family=${match.googleFont}&display=swap`;
}
