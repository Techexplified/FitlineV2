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
