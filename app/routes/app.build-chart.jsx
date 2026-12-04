import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { useAppBridge } from "@shopify/app-bridge-react";
import { boundary } from "@shopify/shopify-app-react-router/server";
import { authenticate } from "../shopify.server";
import styles from "../styles/build-chart.module.css";

const WIZARD_STEPS = [
  { number: 1, label: "Products" },
  { number: 2, label: "Chart" },
  { number: 3, label: "Display" },
  { number: 4, label: "Fit" },
];

const TEMPLATES = [
  {
    id: "apparel",
    title: "Apparel",
    subtitle: "tops & tees",
    measurements: ["Chest", "Waist", "Length"],
    rows: [
      {
        id: "xs",
        size: "XS",
        intl: { US: "2", UK: "6", EU: "34", IN: "34", JP: "5" },
        values: { Chest: "86 to 91", Waist: "71", Length: "66" },
      },
      {
        id: "s",
        size: "S",
        intl: { US: "4", UK: "8", EU: "36", IN: "36", JP: "7" },
        values: { Chest: "91 to 96", Waist: "76", Length: "69" },
      },
      {
        id: "m",
        size: "M",
        intl: { US: "6", UK: "10", EU: "38", IN: "38", JP: "9" },
        values: { Chest: "96 to 101", Waist: "81", Length: "72" },
      },
      {
        id: "l",
        size: "L",
        intl: { US: "8", UK: "12", EU: "40", IN: "40", JP: "11" },
        values: { Chest: "101 to 106", Waist: "86", Length: "74" },
      },
      {
        id: "xl",
        size: "XL",
        intl: { US: "10", UK: "14", EU: "42", IN: "42", JP: "13" },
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
        intl: { US: "7", UK: "6", EU: "40", IN: "6", JP: "25" },
        values: { "Foot length": "25" },
      },
      {
        id: "f2",
        size: "8",
        intl: { US: "8", UK: "7", EU: "41", IN: "7", JP: "26" },
        values: { "Foot length": "26" },
      },
      {
        id: "f3",
        size: "9",
        intl: { US: "9", UK: "8", EU: "42", IN: "8", JP: "27" },
        values: { "Foot length": "27" },
      },
      {
        id: "f4",
        size: "10",
        intl: { US: "10", UK: "9", EU: "43", IN: "9", JP: "28" },
        values: { "Foot length": "28" },
      },
      {
        id: "f5",
        size: "11",
        intl: { US: "11", UK: "10", EU: "44", IN: "10", JP: "29" },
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
        intl: { US: "5", UK: "J 1/2", EU: "49", IN: "9", JP: "9" },
        values: { Diameter: "1.6", Circumference: "4.9" },
      },
      {
        id: "r2",
        size: "6",
        intl: { US: "6", UK: "L 1/2", EU: "52", IN: "12", JP: "11" },
        values: { Diameter: "1.7", Circumference: "5.2" },
      },
      {
        id: "r3",
        size: "7",
        intl: { US: "7", UK: "N 1/2", EU: "54", IN: "14", JP: "14" },
        values: { Diameter: "1.7", Circumference: "5.4" },
      },
      {
        id: "r4",
        size: "8",
        intl: { US: "8", UK: "P 1/2", EU: "57", IN: "17", JP: "16" },
        values: { Diameter: "1.8", Circumference: "5.7" },
      },
      {
        id: "r5",
        size: "9",
        intl: { US: "9", UK: "R 1/2", EU: "60", IN: "19", JP: "18" },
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
        intl: { US: "2T", UK: "2-3", EU: "92", IN: "2-3", JP: "90" },
        values: { Height: "86 to 92", Chest: "53" },
      },
      {
        id: "k2",
        size: "4Y",
        intl: { US: "4T", UK: "3-4", EU: "104", IN: "3-4", JP: "100" },
        values: { Height: "98 to 104", Chest: "56" },
      },
      {
        id: "k3",
        size: "6Y",
        intl: { US: "6", UK: "5-6", EU: "116", IN: "5-6", JP: "120" },
        values: { Height: "110 to 116", Chest: "60" },
      },
      {
        id: "k4",
        size: "8Y",
        intl: { US: "8", UK: "7-8", EU: "128", IN: "7-8", JP: "130" },
        values: { Height: "122 to 128", Chest: "64" },
      },
      {
        id: "k5",
        size: "10Y",
        intl: { US: "10", UK: "9-10", EU: "140", IN: "9-10", JP: "140" },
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
        intl: { US: "32A", UK: "32A", EU: "70A", IN: "32A", JP: "A70" },
        values: { Underbust: "68 to 72", Bust: "81 to 83" },
      },
      {
        id: "i2",
        size: "32B",
        intl: { US: "32B", UK: "32B", EU: "70B", IN: "32B", JP: "B70" },
        values: { Underbust: "68 to 72", Bust: "83 to 85" },
      },
      {
        id: "i3",
        size: "34B",
        intl: { US: "34B", UK: "34B", EU: "75B", IN: "34B", JP: "B75" },
        values: { Underbust: "73 to 77", Bust: "88 to 90" },
      },
      {
        id: "i4",
        size: "34C",
        intl: { US: "34C", UK: "34C", EU: "75C", IN: "34C", JP: "C75" },
        values: { Underbust: "73 to 77", Bust: "90 to 92" },
      },
      {
        id: "i5",
        size: "36C",
        intl: { US: "36C", UK: "36C", EU: "80C", IN: "36C", JP: "C80" },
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
        intl: { US: "S", UK: "S", EU: "S", IN: "S", JP: "S" },
        values: { Width: "48", Length: "68" },
      },
      {
        id: "c2",
        size: "M",
        intl: { US: "M", UK: "M", EU: "M", IN: "M", JP: "M" },
        values: { Width: "52", Length: "71" },
      },
      {
        id: "c3",
        size: "L",
        intl: { US: "L", UK: "L", EU: "L", IN: "L", JP: "L" },
        values: { Width: "56", Length: "74" },
      },
    ],
  },
];

const INTERNATIONAL_COUNTRIES = [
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

const INITIAL_IMAGE_IMPORT_ROWS = [
  {
    id: "imp-1",
    size: "S",
    chest: "91 to 96",
    waist: "76",
    length: "69",
    uncertain: {},
  },
  {
    id: "imp-2",
    size: "M",
    chest: "96 to 101",
    waist: "81",
    length: "72",
    uncertain: { chest: true },
  },
  {
    id: "imp-3",
    size: "L",
    chest: "101 to 106",
    waist: "86",
    length: "74",
    uncertain: { length: true },
  },
  {
    id: "imp-4",
    size: "XL",
    chest: "106 to 112",
    waist: "91",
    length: "76",
    uncertain: {},
  },
];

export const loader = async ({ request }) => {
  await authenticate.admin(request);
  return null;
};

function convertNumericString(raw, toUnit) {
  const factor = toUnit === "inches" ? 1 / 2.54 : 2.54;
  return raw.replace(/\d+(\.\d+)?/g, (match) => {
    const num = Number.parseFloat(match);
    if (Number.isNaN(num)) return match;
    const converted = num * factor;
    return toUnit === "inches"
      ? converted.toFixed(1).replace(/\.0$/, "")
      : String(Math.round(converted));
  });
}

function renderTemplateIcon(templateId) {
  switch (templateId) {
    case "apparel":
      return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M8 5L4 8L6 12L8.5 10.5V19H15.5V10.5L18 12L20 8L16 5C15 6.5 13.6 7.3 12 7.3C10.4 7.3 9 6.5 8 5Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "footwear":
      return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M4 10V16.5C4 17.3 4.7 18 5.5 18H18.5C19.3 18 20 17.3 20 16.5V15C20 13.8 19.2 12.8 18 12.5L13 11.2L10.5 7.5H6C4.9 7.5 4 8.4 4 9.5V10Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "rings":
      return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="7" stroke="currentColor" strokeWidth="1.6" />
          <circle cx="12" cy="12" r="3.6" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      );
    case "kids":
      return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="8" r="3" stroke="currentColor" strokeWidth="1.6" />
          <path
            d="M6.5 19C6.5 15.9 9 13.8 12 13.8C15 13.8 17.5 15.9 17.5 19"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      );
    case "intimates":
      return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M5 9C5 13.2 7.2 16 9.8 16C11.1 16 11.8 15.2 12 14.2C12.2 15.2 12.9 16 14.2 16C16.8 16 19 13.2 19 9M6.5 9V6.5M17.5 9V6.5"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "custom":
      return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <rect
            x="5"
            y="5"
            width="14"
            height="14"
            rx="2.5"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeDasharray="2.5 2.5"
          />
          <path
            d="M12 9V15M9 12H15"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      );
    default:
      return null;
  }
}

function CheckIcon() {
  return (
    <svg width="11" height="11" viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <path
        d="M2.5 6.2L4.9 8.6L9.5 3.8"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function UploadIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M8 11V3.5M8 3.5L5 6.5M8 3.5L11 6.5M3 13H13"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CsvIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <rect
        x="2.5"
        y="2"
        width="11"
        height="12"
        rx="1.8"
        stroke="currentColor"
        strokeWidth="1.3"
      />
      <path
        d="M5 6H11M5 9H11M5 11.5H8.5"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <circle cx="7" cy="7" r="4.5" stroke="currentColor" strokeWidth="1.4" />
      <path
        d="M10.5 10.5L13.5 13.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ChevronIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M4.5 6.25L8 9.75L11.5 6.25"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function SparkleIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M8 2L9.3 6.2L13.5 7.5L9.3 8.8L8 13L6.7 8.8L2.5 7.5L6.7 6.2L8 2Z"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M4 4L12 12M12 4L4 12"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function GalleryIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <rect
        x="2.5"
        y="3.5"
        width="13"
        height="11"
        rx="2"
        stroke="currentColor"
        strokeWidth="1.35"
      />
      <circle cx="6.5" cy="7.2" r="1.1" fill="currentColor" />
      <path
        d="M4 12.5L7.5 9.2L10.5 11.8L12.5 10L14.5 12.5"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function SizeTagIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M8.7 2.4H3.4C2.85 2.4 2.4 2.85 2.4 3.4V8.7C2.4 9.05 2.54 9.38 2.79 9.63L7.29 14.13C7.8 14.64 8.63 14.64 9.14 14.13L14.13 9.14C14.64 8.63 14.64 7.8 14.13 7.29L9.63 2.79C9.38 2.54 9.05 2.4 8.7 2.4Z"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <circle cx="5.8" cy="5.8" r="0.9" fill="currentColor" />
    </svg>
  );
}

export default function BuildChartPage() {
  const navigate = useNavigate();
  const shopify = useAppBridge();
  const imageInputRef = useRef(null);

  const [selectedTemplateId, setSelectedTemplateId] = useState("apparel");
  const [measurements, setMeasurements] = useState(TEMPLATES[0].measurements);
  const [rows, setRows] = useState(TEMPLATES[0].rows);
  const [unit, setUnit] = useState("cm");

  const [activeCountries, setActiveCountries] = useState(["US", "UK"]);
  const [countrySearch, setCountrySearch] = useState("");
  const [isIntlOpen, setIsIntlOpen] = useState(true);
  const [isImagesOpen, setIsImagesOpen] = useState(true);
  const [imagePlacement, setImagePlacement] = useState("How to measure tab");
  const [imageCaption, setImageCaption] = useState("");

  const [previewDevice, setPreviewDevice] = useState("desktop");
  const [previewTab, setPreviewTab] = useState("chart");

  // Modal state for "Build chart from an image"
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);
  const [importRows, setImportRows] = useState(INITIAL_IMAGE_IMPORT_ROWS);
  const [importedFileMeta, setImportedFileMeta] = useState({
    name: "size-chart-tees.jpg",
    sizeLabel: "1.2 MB",
    previewUrl: null,
  });

  useEffect(() => {
    if (!isImageModalOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsImageModalOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isImageModalOpen]);

  const filteredCountries = useMemo(() => {
    const query = countrySearch.trim().toLowerCase();
    if (!query) return INTERNATIONAL_COUNTRIES;
    return INTERNATIONAL_COUNTRIES.filter(
      (country) =>
        country.name.toLowerCase().includes(query) ||
        country.code.toLowerCase().includes(query),
    );
  }, [countrySearch]);

  const handleSelectTemplate = (template) => {
    setSelectedTemplateId(template.id);
    setMeasurements([...template.measurements]);
    setRows(
      template.rows.map((row) => ({
        ...row,
        intl: { ...row.intl },
        values: { ...row.values },
      })),
    );
    setUnit("cm");
  };

  const handleUnitChange = (nextUnit) => {
    if (nextUnit === unit) return;
    setUnit(nextUnit);
    setRows((prevRows) =>
      prevRows.map((row) => {
        const nextValues = {};
        Object.entries(row.values).forEach(([key, val]) => {
          nextValues[key] = convertNumericString(val, nextUnit);
        });
        return { ...row, values: nextValues };
      }),
    );
  };

  const handleCellChange = (rowId, columnType, columnKey, value) => {
    setRows((prev) =>
      prev.map((row) => {
        if (row.id !== rowId) return row;
        if (columnType === "size") {
          return { ...row, size: value };
        }
        if (columnType === "intl") {
          return { ...row, intl: { ...row.intl, [columnKey]: value } };
        }
        return { ...row, values: { ...row.values, [columnKey]: value } };
      }),
    );
  };

  const handleAddSize = () => {
    if (rows.length >= 5) {
      shopify?.toast?.show("Upgrade to add more than 5 sizes");
      return;
    }
    const nextValues = {};
    measurements.forEach((m) => {
      nextValues[m] = "";
    });
    setRows((prev) => [
      ...prev,
      {
        id: `size-${Date.now()}`,
        size: `Size ${prev.length + 1}`,
        intl: { US: "-", UK: "-", EU: "-", IN: "-", JP: "-" },
        values: nextValues,
      },
    ]);
  };

  const handleAddMeasurement = () => {
    const newCol = `Measure ${measurements.length + 1}`;
    setMeasurements((prev) => [...prev, newCol]);
    setRows((prev) =>
      prev.map((row) => ({
        ...row,
        values: { ...row.values, [newCol]: "-" },
      })),
    );
  };

  const handleRemoveMeasurement = (colName) => {
    if (measurements.length <= 1) return;
    setMeasurements((prev) => prev.filter((item) => item !== colName));
  };

  const handleToggleCountry = (code) => {
    setActiveCountries((prev) => {
      if (prev.includes(code)) {
        return prev.filter((item) => item !== code);
      }
      if (prev.length >= 2) {
        shopify?.toast?.show("Free plan supports up to 2 international systems");
        return prev;
      }
      return [...prev, code];
    });
  };

  const openImageModal = () => {
    setImportRows(
      INITIAL_IMAGE_IMPORT_ROWS.map((row) => ({
        ...row,
        uncertain: { ...row.uncertain },
      })),
    );
    setIsImageModalOpen(true);
  };

  const handleImportCellChange = (rowId, field, value) => {
    setImportRows((prev) =>
      prev.map((row) =>
        row.id === rowId
          ? {
              ...row,
              [field]: value,
              uncertain: { ...row.uncertain, [field]: false },
            }
          : row,
      ),
    );
  };

  const handlePickAnotherImage = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const sizeInMb = (file.size / (1024 * 1024)).toFixed(1);
    const objectUrl = URL.createObjectURL(file);
    setImportedFileMeta({
      name: file.name,
      sizeLabel: `${sizeInMb === "0.0" ? "0.1" : sizeInMb} MB`,
      previewUrl: objectUrl,
    });
  };

  const handleUseImportedChart = () => {
    setMeasurements(["Chest", "Waist", "Length"]);
    setUnit("cm");
    setRows(
      importRows.map((row, idx) => ({
        id: `imported-${idx}`,
        size: row.size,
        intl: {
          US: String((idx + 2) * 2),
          UK: String((idx + 4) * 2),
          EU: String(36 + idx * 2),
          IN: String(36 + idx * 2),
          JP: String(7 + idx * 2),
        },
        values: {
          Chest: row.chest,
          Waist: row.waist,
          Length: row.length,
        },
      })),
    );
    setIsImageModalOpen(false);
    shopify?.toast?.show("Chart imported from image");
  };

  const handleContinue = () => {
    shopify?.toast?.show("Chart saved");
  };

  return (
    <div className={styles.page}>
      <nav className={styles.stepperBar} aria-label="Setup steps">
        <ol className={styles.stepperList}>
          {WIZARD_STEPS.map((step) => {
            const isCompleted = step.number < 2;
            const isActive = step.number === 2;
            return (
              <li
                key={step.number}
                className={`${styles.stepperItem} ${
                  isCompleted ? styles.stepperItemCompleted : ""
                }`}
              >
                <span
                  className={`${styles.stepCircle} ${
                    isCompleted
                      ? styles.stepCircleCompleted
                      : isActive
                        ? styles.stepCircleActive
                        : styles.stepCircleInactive
                  }`}
                >
                  {isCompleted ? <CheckIcon /> : step.number}
                </span>
                <span
                  className={`${styles.stepLabel} ${
                    isCompleted || isActive
                      ? styles.stepLabelActive
                      : styles.stepLabelInactive
                  }`}
                >
                  {step.label}
                </span>
              </li>
            );
          })}
        </ol>
      </nav>

      <main className={styles.contentWrapper}>
        <section aria-labelledby="build-chart-heading">
          <p className={styles.stepCounter}>Step 2 of 4</p>
          <h1 id="build-chart-heading" className={styles.heading}>
            Build the chart
          </h1>
          <p className={styles.subheading}>
            Pick a starting template, then edit any cell. Switch units at any
            time and every value converts.
          </p>

          <div className={styles.importBanner}>
            <button
              type="button"
              onClick={openImageModal}
              style={{
                background: "none",
                border: "none",
                padding: 0,
                textAlign: "left",
                cursor: "pointer",
                flex: "1 1 220px",
                fontFamily: "inherit",
              }}
            >
              <span
                className={styles.importBannerTitle}
                style={{ display: "block" }}
              >
                Have a chart already?
              </span>
              <span
                className={styles.importBannerSubtitle}
                style={{ display: "block" }}
              >
                Upload a photo or screenshot and AI builds the table for you.
              </span>
            </button>

            <div className={styles.importBannerActions}>
              <button
                type="button"
                className={styles.importButton}
                onClick={openImageModal}
              >
                <UploadIcon />
                <span>Upload image</span>
              </button>
              <button
                type="button"
                className={styles.importButton}
                onClick={() =>
                  shopify?.toast?.show("CSV import ready — choose a .csv file")
                }
              >
                <CsvIcon />
                <span>Import CSV</span>
              </button>
            </div>
          </div>

          <p className={styles.sectionOverline}>TEMPLATES</p>
          <div className={styles.templateGrid}>
            {TEMPLATES.map((template) => {
              const isSelected = template.id === selectedTemplateId;
              return (
                <button
                  key={template.id}
                  type="button"
                  aria-pressed={isSelected}
                  className={`${styles.templateCard} ${
                    isSelected ? styles.templateCardSelected : ""
                  }`}
                  onClick={() => handleSelectTemplate(template)}
                >
                  {isSelected && (
                    <span className={styles.templateCheckBadge}>
                      <CheckIcon />
                    </span>
                  )}
                  <span className={styles.templateIcon}>
                    {renderTemplateIcon(template.id)}
                  </span>
                  <span>
                    <span
                      className={styles.templateTitle}
                      style={{ display: "block" }}
                    >
                      {template.title}
                    </span>
                    <span
                      className={styles.templateSubtitle}
                      style={{ display: "block" }}
                    >
                      {template.subtitle}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          <div className={styles.tableToolbar}>
            <div className={styles.tableToolbarLeft}>
              <button
                type="button"
                className={styles.smallActionButton}
                onClick={handleAddSize}
              >
                + Add size
              </button>
              <button
                type="button"
                className={styles.smallActionButton}
                onClick={handleAddMeasurement}
              >
                + Add measurement
              </button>
              <span className={styles.sizeCountLabel}>
                {rows.length} of 5 sizes
              </span>
            </div>

            <div className={styles.unitToggle} role="group" aria-label="Unit">
              <button
                type="button"
                className={`${styles.unitButton} ${
                  unit === "cm" ? styles.unitButtonActive : ""
                }`}
                onClick={() => handleUnitChange("cm")}
              >
                cm
              </button>
              <button
                type="button"
                className={`${styles.unitButton} ${
                  unit === "inches" ? styles.unitButtonActive : ""
                }`}
                onClick={() => handleUnitChange("inches")}
              >
                inches
              </button>
            </div>
          </div>

          <div className={styles.tableCard}>
            <div className={styles.tableScroll}>
              <table className={styles.chartTable}>
                <thead>
                  <tr>
                    <th>Size</th>
                    {activeCountries.map((code) => (
                      <th key={code}>{code}</th>
                    ))}
                    {measurements.map((col) => (
                      <th key={col}>
                        <div className={styles.colHeaderInner}>
                          <span>{col}</span>
                          {measurements.length > 1 && (
                            <button
                              type="button"
                              className={styles.removeColButton}
                              aria-label={`Remove ${col} column`}
                              onClick={() => handleRemoveMeasurement(col)}
                            >
                              ×
                            </button>
                          )}
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={row.id}>
                      <td>
                        <input
                          type="text"
                          aria-label={`Size ${row.size}`}
                          className={`${styles.cellInput} ${styles.cellInputFirstCol}`}
                          value={row.size}
                          onChange={(event) =>
                            handleCellChange(
                              row.id,
                              "size",
                              "size",
                              event.target.value,
                            )
                          }
                        />
                      </td>
                      {activeCountries.map((code) => (
                        <td key={code}>
                          <input
                            type="text"
                            aria-label={`${row.size} ${code}`}
                            className={styles.cellInput}
                            value={row.intl[code] ?? ""}
                            onChange={(event) =>
                              handleCellChange(
                                row.id,
                                "intl",
                                code,
                                event.target.value,
                              )
                            }
                          />
                        </td>
                      ))}
                      {measurements.map((col) => (
                        <td key={col}>
                          <input
                            type="text"
                            aria-label={`${row.size} ${col}`}
                            className={styles.cellInput}
                            value={row.values[col] ?? ""}
                            onChange={(event) =>
                              handleCellChange(
                                row.id,
                                "measure",
                                col,
                                event.target.value,
                              )
                            }
                          />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className={styles.upgradeStrip}>
              <span>
                Need XXL, 3XL or more sizes? Upgrade to add unlimited sizes.
              </span>
              <button
                type="button"
                className={styles.seePlansLink}
                onClick={() => shopify?.toast?.show("Plans preview")}
              >
                See plans
              </button>
            </div>
          </div>

          <p className={styles.tableHint}>
            Ranges like <span className={styles.inlineBadge}>86 to 91</span> are
            supported. The first column stays pinned when the table scrolls
            sideways.
          </p>

          {/* International sizes (optional) */}
          <div className={styles.accordionCard}>
            <button
              type="button"
              className={styles.accordionHeader}
              aria-expanded={isIntlOpen}
              onClick={() => setIsIntlOpen((prev) => !prev)}
            >
              <span className={styles.accordionTitleWrap}>
                <span className={styles.accordionTitle}>
                  International sizes
                </span>
                <span className={styles.accordionOptional}>(optional)</span>
              </span>
              <ChevronIcon />
            </button>

            {isIntlOpen && (
              <div className={styles.accordionBody}>
                <div className={styles.accordionIntroRow}>
                  <span>
                    Add size columns shoppers already know. Values are filled in
                    for you and stay editable.
                  </span>
                  <span className={styles.usedBadge}>
                    {activeCountries.length} of 2 used
                  </span>
                </div>

                <div className={styles.countrySearchWrap}>
                  <span className={styles.countrySearchIcon}>
                    <SearchIcon />
                  </span>
                  <input
                    type="search"
                    className={styles.countrySearchInput}
                    placeholder="Search countries"
                    aria-label="Search countries"
                    value={countrySearch}
                    onChange={(event) => setCountrySearch(event.target.value)}
                  />
                </div>

                <div className={styles.countryPills}>
                  {filteredCountries.map((country) => {
                    const isSelected = activeCountries.includes(country.code);
                    return (
                      <button
                        key={country.code}
                        type="button"
                        aria-pressed={isSelected}
                        className={`${styles.countryPill} ${
                          isSelected ? styles.countryPillActive : ""
                        }`}
                        onClick={() => handleToggleCountry(country.code)}
                      >
                        {isSelected && <CheckIcon />}
                        <span className={styles.countryPillCode}>
                          {country.code}
                        </span>
                        <span>{country.name}</span>
                      </button>
                    );
                  })}
                </div>

                <div className={styles.innerUpgradeBanner}>
                  <span>
                    Want to show more than 2 size systems? Upgrade to add as
                    many as you need.
                  </span>
                  <button
                    type="button"
                    className={styles.seePlansLink}
                    onClick={() => shopify?.toast?.show("Plans preview")}
                  >
                    See plans
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Images (optional) */}
          <div className={styles.accordionCard}>
            <button
              type="button"
              className={styles.accordionHeader}
              aria-expanded={isImagesOpen}
              onClick={() => setIsImagesOpen((prev) => !prev)}
            >
              <span className={styles.accordionTitleWrap}>
                <span className={styles.accordionTitle}>Images</span>
                <span className={styles.accordionOptional}>(optional)</span>
              </span>
              <ChevronIcon />
            </button>

            {isImagesOpen && (
              <div className={styles.accordionBody}>
                <p className={styles.imagesSubtitle}>
                  Help shoppers measure themselves. Add a diagram or a model
                  photo.
                </p>

                <div className={styles.imageOptionsRow}>
                  <div className={styles.imageSelectedTile}>
                    <div className={styles.imageSelectedPreview}>
                      {renderTemplateIcon("apparel")}
                    </div>
                    <div className={styles.imageSelectedCaption}>
                      How to measure
                    </div>
                  </div>

                  <button
                    type="button"
                    className={styles.imageDashedTile}
                    onClick={() =>
                      shopify?.toast?.show("Diagram library selected")
                    }
                  >
                    <GalleryIcon />
                    <span>Add from library</span>
                  </button>

                  <button
                    type="button"
                    className={styles.imageDashedTile}
                    onClick={() =>
                      shopify?.toast?.show("Upload custom measurement diagram")
                    }
                  >
                    <UploadIcon />
                    <span>Upload your own</span>
                  </button>
                </div>

                <div className={styles.imageFieldsRow}>
                  <div>
                    <label
                      htmlFor="image-placement"
                      className={styles.fieldLabel}
                    >
                      Placement
                    </label>
                    <select
                      id="image-placement"
                      className={styles.fieldSelect}
                      value={imagePlacement}
                      onChange={(event) =>
                        setImagePlacement(event.target.value)
                      }
                    >
                      <option value="How to measure tab">
                        How to measure tab
                      </option>
                      <option value="Above size chart">Above size chart</option>
                      <option value="Below size chart">Below size chart</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="image-caption" className={styles.fieldLabel}>
                      Caption
                    </label>
                    <input
                      id="image-caption"
                      type="text"
                      className={styles.fieldInput}
                      placeholder="Model is 170 cm and wears S"
                      value={imageCaption}
                      onChange={(event) => setImageCaption(event.target.value)}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className={styles.leftDivider} />

          <div className={styles.footerRow}>
            <button
              type="button"
              className={styles.backButton}
              onClick={() => navigate("/app/choose-products")}
            >
              Back
            </button>
            <div className={styles.footerRight}>
              <span className={styles.footerStepMeta}>Step 2 of 4</span>
              <button
                type="button"
                className={styles.continueButton}
                onClick={handleContinue}
              >
                Continue
              </button>
            </div>
          </div>
        </section>

        <aside className={styles.previewColumn} aria-label="Live preview">
          <div className={styles.previewHeader}>
            <p className={styles.previewTitle}>LIVE PREVIEW</p>
            <div className={styles.viewportToggle}>
              <button
                type="button"
                className={`${styles.viewportButton} ${
                  previewDevice === "desktop" ? styles.viewportButtonActive : ""
                }`}
                onClick={() => setPreviewDevice("desktop")}
              >
                Desktop
              </button>
              <button
                type="button"
                className={`${styles.viewportButton} ${
                  previewDevice === "mobile" ? styles.viewportButtonActive : ""
                }`}
                onClick={() => setPreviewDevice("mobile")}
              >
                Mobile
              </button>
            </div>
          </div>

          <div
            className={`${styles.previewCard} ${
              previewDevice === "mobile" ? styles.previewCardMobile : ""
            }`}
          >
            <div className={styles.browserChrome}>
              <div className={styles.browserDots} aria-hidden="true">
                <span className={styles.browserDot} />
                <span className={styles.browserDot} />
                <span className={styles.browserDot} />
              </div>
              <div className={styles.urlBar}>
                yourstore.com/products/heavy-boxy-tee
              </div>
            </div>

            <div className={styles.productHeaderRow}>
              <div className={styles.previewThumb}>
                {renderTemplateIcon("apparel")}
              </div>
              <div>
                <p className={styles.previewProductName}>Heavyweight Boxy Tee</p>
                <p className={styles.previewProductPrice}>$48.00</p>
                <div className={styles.swatches} aria-hidden="true">
                  <span
                    className={styles.swatch}
                    style={{ backgroundColor: "#141414" }}
                  />
                  <span
                    className={styles.swatch}
                    style={{ backgroundColor: "#4b5563" }}
                  />
                  <span
                    className={styles.swatch}
                    style={{ backgroundColor: "#cbd5e1" }}
                  />
                </div>
                <span className={styles.sizeGuideButton}>
                  <SizeTagIcon />
                  <span>Size guide</span>
                </span>
              </div>
            </div>

            <div className={styles.previewGuidePopup}>
              <div className={styles.previewPopupHeader}>
                <p className={styles.previewPopupTitle}>Size guide</p>
                <span aria-hidden="true" style={{ color: "#6d7175" }}>
                  ×
                </span>
              </div>

              <div className={styles.previewTabs}>
                <button
                  type="button"
                  className={`${styles.previewTab} ${
                    previewTab === "chart" ? styles.previewTabActive : ""
                  }`}
                  onClick={() => setPreviewTab("chart")}
                >
                  Size chart
                </button>
                <button
                  type="button"
                  className={`${styles.previewTab} ${
                    previewTab === "measure" ? styles.previewTabActive : ""
                  }`}
                  onClick={() => setPreviewTab("measure")}
                >
                  How to measure
                </button>
                <button
                  type="button"
                  className={`${styles.previewTab} ${
                    previewTab === "fit" ? styles.previewTabActive : ""
                  }`}
                  onClick={() => setPreviewTab("fit")}
                >
                  Find my size
                </button>
              </div>

              {previewTab === "chart" && (
                <>
                  <div className={styles.previewControlsRow}>
                    <div className={styles.previewUnitToggle}>
                      <button
                        type="button"
                        className={`${styles.previewUnitButton} ${
                          unit === "cm" ? styles.previewUnitButtonActive : ""
                        }`}
                        onClick={() => handleUnitChange("cm")}
                      >
                        cm
                      </button>
                      <button
                        type="button"
                        className={`${styles.previewUnitButton} ${
                          unit === "inches"
                            ? styles.previewUnitButtonActive
                            : ""
                        }`}
                        onClick={() => handleUnitChange("inches")}
                      >
                        in
                      </button>
                    </div>

                    <span className={styles.previewSystemBadge}>
                      Size system: {activeCountries[0] || "US"} ⌄
                    </span>
                  </div>

                  <div className={styles.previewTableWrap}>
                    <table className={styles.previewTable}>
                      <thead>
                        <tr>
                          <th>Size</th>
                          {activeCountries.map((code) => (
                            <th key={code}>{code}</th>
                          ))}
                          {measurements.map((col) => (
                            <th key={col}>{col}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {rows.map((row) => (
                          <tr key={row.id}>
                            <td>{row.size}</td>
                            {activeCountries.map((code) => (
                              <td key={code}>{row.intl[code] ?? "-"}</td>
                            ))}
                            {measurements.map((col) => (
                              <td key={col}>{row.values[col] ?? "-"}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}

              {previewTab === "measure" && (
                <div className={styles.previewHowToBox}>
                  <p style={{ margin: 0, fontWeight: 600, color: "#141414" }}>
                    How to measure diagram
                  </p>
                  <p style={{ margin: "6px 0 0" }}>
                    {imageCaption || "Model is 170 cm and wears S"}
                  </p>
                </div>
              )}

              {previewTab === "fit" && (
                <div className={styles.previewHowToBox}>
                  <p style={{ margin: 0, fontWeight: 600, color: "#141414" }}>
                    Find my size calculator
                  </p>
                  <p style={{ margin: "6px 0 0" }}>
                    Shoppers enter height & weight in Step 4.
                  </p>
                </div>
              )}

              <p className={styles.poweredBy}>Powered by Fitline</p>
            </div>
          </div>

          <p className={styles.previewFootnote}>
            This is what shoppers see. Nothing publishes until the final step.
          </p>
        </aside>
      </main>

      {isImageModalOpen && (
        <div className={styles.modalBackdrop}>
          <div
            className={styles.modalDialog}
            role="dialog"
            aria-modal="true"
            aria-labelledby="build-from-image-title"
          >
            <div className={styles.modalHeader}>
              <div className={styles.modalTitleWrap}>
                <SparkleIcon />
                <h2 id="build-from-image-title" className={styles.modalTitle}>
                  Build chart from an image
                </h2>
              </div>
              <button
                type="button"
                className={styles.modalCloseButton}
                aria-label="Close image chart modal"
                onClick={() => setIsImageModalOpen(false)}
              >
                <CloseIcon />
              </button>
            </div>

            <div className={styles.modalBody}>
              <div className={styles.modalInfoRow}>
                <p className={styles.modalInfoText}>
                  Check the table below. Grey cells are ones AI wasn&apos;t sure
                  about.
                </p>
                <span className={styles.importsLeftPill}>
                  1 of 2 free imports left
                </span>
              </div>

              <div className={styles.modalSplit}>
                <div className={styles.yourImageCard}>
                  <p className={styles.yourImageLabel}>YOUR IMAGE</p>

                  {importedFileMeta.previewUrl ? (
                    <img
                      src={importedFileMeta.previewUrl}
                      alt={importedFileMeta.name}
                      className={styles.uploadedImagePreview}
                    />
                  ) : (
                    <div className={styles.skeletonPreview} aria-hidden="true">
                      <div className={styles.skeletonRow}>
                        <span
                          className={`${styles.skeletonBar} ${styles.skeletonBarHeader}`}
                        />
                        <span
                          className={`${styles.skeletonBar} ${styles.skeletonBarHeader}`}
                        />
                        <span
                          className={`${styles.skeletonBar} ${styles.skeletonBarHeader}`}
                        />
                        <span
                          className={`${styles.skeletonBar} ${styles.skeletonBarHeader}`}
                        />
                      </div>
                      {[1, 2, 3, 4, 5, 6].map((idx) => (
                        <div key={idx} className={styles.skeletonRow}>
                          <span className={styles.skeletonBar} />
                          <span className={styles.skeletonBar} />
                          <span className={styles.skeletonBar} />
                          <span className={styles.skeletonBar} />
                        </div>
                      ))}
                    </div>
                  )}

                  <p className={styles.imageFileCaption}>
                    {importedFileMeta.name} · {importedFileMeta.sizeLabel}
                  </p>
                </div>

                <div>
                  <div className={styles.parsedTableCard}>
                    <table className={styles.parsedTable}>
                      <thead>
                        <tr>
                          <th>Size</th>
                          <th>Chest</th>
                          <th>Waist</th>
                          <th>Length</th>
                        </tr>
                      </thead>
                      <tbody>
                        {importRows.map((row) => (
                          <tr key={row.id}>
                            <td>
                              <input
                                type="text"
                                aria-label={`Imported size ${row.size}`}
                                className={styles.parsedCellInput}
                                value={row.size}
                                onChange={(event) =>
                                  handleImportCellChange(
                                    row.id,
                                    "size",
                                    event.target.value,
                                  )
                                }
                              />
                            </td>
                            <td
                              className={
                                row.uncertain.chest
                                  ? styles.parsedCellUncertain
                                  : ""
                              }
                            >
                              <input
                                type="text"
                                aria-label={`Imported ${row.size} chest`}
                                className={styles.parsedCellInput}
                                value={row.chest}
                                onChange={(event) =>
                                  handleImportCellChange(
                                    row.id,
                                    "chest",
                                    event.target.value,
                                  )
                                }
                              />
                            </td>
                            <td
                              className={
                                row.uncertain.waist
                                  ? styles.parsedCellUncertain
                                  : ""
                              }
                            >
                              <input
                                type="text"
                                aria-label={`Imported ${row.size} waist`}
                                className={styles.parsedCellInput}
                                value={row.waist}
                                onChange={(event) =>
                                  handleImportCellChange(
                                    row.id,
                                    "waist",
                                    event.target.value,
                                  )
                                }
                              />
                            </td>
                            <td
                              className={
                                row.uncertain.length
                                  ? styles.parsedCellUncertain
                                  : ""
                              }
                            >
                              <input
                                type="text"
                                aria-label={`Imported ${row.size} length`}
                                className={styles.parsedCellInput}
                                value={row.length}
                                onChange={(event) =>
                                  handleImportCellChange(
                                    row.id,
                                    "length",
                                    event.target.value,
                                  )
                                }
                              />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <p className={styles.parsedTableHint}>
                    Click any cell to fix it. Units detected: cm
                  </p>
                </div>
              </div>
            </div>

            <div className={styles.modalFooter}>
              <input
                ref={imageInputRef}
                type="file"
                accept="image/*"
                style={{ display: "none" }}
                onChange={handlePickAnotherImage}
              />
              <button
                type="button"
                className={styles.secondaryModalButton}
                onClick={() => imageInputRef.current?.click()}
              >
                Try another image
              </button>
              <button
                type="button"
                className={styles.primaryModalButton}
                onClick={handleUseImportedChart}
              >
                Use this chart
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export const headers = (headersArgs) => {
  return boundary.headers(headersArgs);
};
