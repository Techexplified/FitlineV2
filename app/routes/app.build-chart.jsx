import { useEffect, useMemo, useRef, useState } from "react";
import { redirect, useFetcher, useLoaderData, useNavigate } from "react-router";
import { useAppBridge } from "@shopify/app-bridge-react";
import { boundary } from "@shopify/shopify-app-react-router/server";
import prisma from "../db.server";
import { authenticate } from "../shopify.server";
import {
  DIAGRAM_LIBRARY,
  getDefaultDiagramUrl,
  getIntlSizesForRow,
  INTERNATIONAL_COUNTRIES,
  populateRowIntl,
  recommendRowByMeasurements,
  safeJsonParse,
  TEMPLATES,
} from "../lib/fitline-constants";
import {
  getShopContext,
  getStoreProducts,
  uploadImageToShopifyFiles,
} from "../lib/shopify-data.server";
import { extractChartFromImage } from "../lib/ai-chart-extractor.server";
import {
  getGuideByIdOrDraft,
  getOrCreateShopSettings,
  updateShopSettings,
} from "../lib/guide-repository.server";
import styles from "../styles/build-chart.module.css";

const WIZARD_STEPS = [
  { number: 1, label: "Products" },
  { number: 2, label: "Chart" },
  { number: 3, label: "Display" },
  { number: 4, label: "Fit" },
];

export const loader = async ({ request }) => {
  const { admin, session } = await authenticate.admin(request);
  const url = new URL(request.url);
  const guideIdParam = url.searchParams.get("guideId");

  const [shopContext, catalog] = await Promise.all([
    getShopContext(admin, session.shop),
    getStoreProducts(admin, 50),
  ]);
  const settings = await getOrCreateShopSettings(session.shop, shopContext);
  const guide = await getGuideByIdOrDraft(session.shop, guideIdParam, settings);

  const matchedProduct =
    (guide.selectionMode === "specific" &&
      catalog.products.find((p) => guide.productIds.includes(p.id))) ||
    catalog.products[0] ||
    null;

  return {
    guide,
    storefrontHost: shopContext.storefrontUrl.replace(/^https?:\/\//, ""),
    previewProduct: matchedProduct || {
      title: "Sample Product",
      handle: "sample-product",
      priceFormatted: "$48.00",
      imageUrl: null,
      imageAlt: "Product",
    },
  };
};

export const action = async ({ request }) => {
  const { admin, session } = await authenticate.admin(request);
  const formData = await request.formData();
  const intent = String(formData.get("intent") || "save-chart");

  if (intent === "extract-image") {
    const imageDataUrl = String(formData.get("imageDataUrl") || "");
    const extracted = await extractChartFromImage(imageDataUrl);
    return {
      ok: true,
      extracted,
    };
  }

  if (intent === "upload-diagram") {
    const filename = String(formData.get("filename") || "diagram.png");
    const mimeType = String(formData.get("mimeType") || "image/png");
    const base64Data = String(formData.get("base64Data") || "");
    if (!base64Data) {
      return { ok: false, error: "Empty image upload." };
    }
    const cdnUrl = await uploadImageToShopifyFiles(admin, {
      filename,
      mimeType,
      base64Data,
    });
    if (!cdnUrl) {
      return {
        ok: true,
        diagramUrl: `data:${mimeType};base64,${base64Data}`,
        warning: "Saved inline image (Shopify Files upload unavailable).",
      };
    }
    return { ok: true, diagramUrl: cdnUrl };
  }

  if (intent === "record-image-import") {
    const settings = await getOrCreateShopSettings(session.shop);
    const updated = await updateShopSettings(session.shop, {
      aiImportsUsed: settings.aiImportsUsed + 1,
    });
    return {
      ok: true,
      imported: true,
      aiImportsUsed: updated.aiImportsUsed,
    };
  }

  const guideId = String(formData.get("guideId") || "");
  const templateId = String(formData.get("templateId") || "apparel");
  const templateObj =
    TEMPLATES.find((t) => t.id === templateId) || TEMPLATES[0];

  const measurements = safeJsonParse(
    String(formData.get("measurements") || "[]"),
    templateObj.measurements,
  );
  const intlSystems = safeJsonParse(
    String(formData.get("intlSystems") || "[]"),
    ["US", "UK"],
  );
  const rows = safeJsonParse(
    String(formData.get("rows") || "[]"),
    templateObj.rows,
  );
  const unit = String(formData.get("unit") || "cm") === "inches" ? "inches" : "cm";
  const imageUrl = String(formData.get("imageUrl") || "") || null;
  const imagePlacement = String(
    formData.get("imagePlacement") || "How to measure tab",
  );
  const imageCaption = String(formData.get("imageCaption") || "");

  if (guideId) {
    await prisma.sizeGuide.updateMany({
      where: { id: guideId, shop: session.shop },
      data: {
        templateId,
        title: templateObj.title,
        unit,
        measurementsJson: JSON.stringify(measurements),
        intlSystemsJson: JSON.stringify(intlSystems),
        rowsJson: JSON.stringify(rows),
        imageUrl,
        imagePlacement,
        imageCaption,
      },
    });
  }

  return redirect(`/app/display?guideId=${guideId}`);
};

function convertNumericString(raw, toUnit) {
  const factor = toUnit === "inches" ? 1 / 2.54 : 2.54;
  return String(raw || "").replace(/\d+(\.\d+)?/g, (match) => {
    const num = Number.parseFloat(match);
    if (Number.isNaN(num)) return match;
    const converted = num * factor;
    return toUnit === "inches"
      ? converted.toFixed(1).replace(/\.0$/, "")
      : String(Math.round(converted));
  });
}

function parseCsvText(text) {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  if (lines.length < 2) return null;
  const splitRow = (line) =>
    line.split(",").map((cell) => cell.trim().replace(/^"|"$/g, ""));
  const headers = splitRow(lines[0]);
  if (headers.length < 2) return null;

  const measureHeaders = headers.slice(1);
  const parsedRows = lines.slice(1).map((line, idx) => {
    const cells = splitRow(line);
    const values = {};
    measureHeaders.forEach((h, i) => {
      values[h] = cells[i + 1] || "";
    });
    const sizeLabel = cells[0] || `Size ${idx + 1}`;
    return {
      id: `csv-${idx}-${Date.now()}`,
      size: sizeLabel,
      intl: getIntlSizesForRow("apparel", sizeLabel, idx),
      values,
    };
  });

  return { measurements: measureHeaders, rows: parsedRows };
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
  const loaderData = useLoaderData();
  const navigate = useNavigate();
  const fetcher = useFetcher();
  const importFetcher = useFetcher();
  const diagramFetcher = useFetcher();
  const shopify = useAppBridge();

  const imageInputRef = useRef(null);
  const csvInputRef = useRef(null);
  const diagramUploadRef = useRef(null);

  const guide = loaderData.guide;
  const [selectedTemplateId, setSelectedTemplateId] = useState(
    guide.templateId || "apparel",
  );
  const [measurements, setMeasurements] = useState(guide.measurements);
  const [rows, setRows] = useState(() =>
    (guide.rows || []).map((row, idx) =>
      populateRowIntl(row, guide.templateId || "apparel", idx),
    ),
  );
  const [unit, setUnit] = useState(guide.unit || "cm");

  const [activeCountries, setActiveCountries] = useState(
    guide.intlSystems || ["US", "UK"],
  );
  const [countrySearch, setCountrySearch] = useState("");
  const [isIntlOpen, setIsIntlOpen] = useState(true);
  const [isImagesOpen, setIsImagesOpen] = useState(true);
  const [imageUrl, setImageUrl] = useState(guide.imageUrl || "");
  const [imagePlacement, setImagePlacement] = useState(
    guide.imagePlacement || "How to measure tab",
  );
  const [imageCaption, setImageCaption] = useState(guide.imageCaption || "");

  const [previewDevice, setPreviewDevice] = useState("desktop");
  const [previewTab, setPreviewTab] = useState("chart");
  const [previewFitInputs, setPreviewFitInputs] = useState({});
  const [previewFitResult, setPreviewFitResult] = useState("");

  // Modal state for "Build chart from an image" & "Diagram library"
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);
  const [isLibraryModalOpen, setIsLibraryModalOpen] = useState(false);
  const [importColumns, setImportColumns] = useState([]);
  const [importUnit, setImportUnit] = useState("cm");
  const [importRows, setImportRows] = useState([]);
  const [importError, setImportError] = useState("");
  const [importedFileMeta, setImportedFileMeta] = useState({
    name: "",
    sizeLabel: "",
    previewUrl: null,
  });

  useEffect(() => {
    if (importFetcher.data?.extracted) {
      const ext = importFetcher.data.extracted;
      if (!ext.hasSizeChart || !ext.rows?.length || !ext.columns?.length) {
        const message =
          ext.errorMessage ||
          "This image does not contain sizes or a size chart.";
        setImportColumns([]);
        setImportRows([]);
        setImportError(message);
        shopify?.toast?.show(message);
        return;
      }
      setImportColumns(ext.columns);
      setImportUnit(ext.unit || "cm");
      setImportRows(ext.rows);
      setImportError("");
      shopify?.toast?.show("Size chart extracted from image");
    } else if (importFetcher.data?.error) {
      setImportColumns([]);
      setImportRows([]);
      setImportError(importFetcher.data.error);
      shopify?.toast?.show(importFetcher.data.error);
    }
  }, [importFetcher.data, shopify]);

  useEffect(() => {
    if (diagramFetcher.data?.diagramUrl) {
      setImageUrl(diagramFetcher.data.diagramUrl);
      shopify?.toast?.show(
        diagramFetcher.data.warning || "Uploaded diagram to Shopify Files",
      );
    } else if (diagramFetcher.data?.error) {
      shopify?.toast?.show(diagramFetcher.data.error);
    }
  }, [diagramFetcher.data, shopify]);

  useEffect(() => {
    if (!isImageModalOpen && !isLibraryModalOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsImageModalOpen(false);
        setIsLibraryModalOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isImageModalOpen, isLibraryModalOpen]);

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
    const nextValues = {};
    measurements.forEach((m) => {
      nextValues[m] = "";
    });
    setRows((prev) => {
      const nextLabel = `Size ${prev.length + 1}`;
      return [
        ...prev,
        {
          id: `size-${Date.now()}`,
          size: nextLabel,
          intl: getIntlSizesForRow(selectedTemplateId, nextLabel, prev.length),
          values: nextValues,
        },
      ];
    });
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
    const isAdding = !activeCountries.includes(code);
    setActiveCountries((prev) => {
      if (prev.includes(code)) {
        return prev.filter((item) => item !== code);
      }
      return [...prev, code];
    });
    if (isAdding) {
      setRows((prevRows) =>
        prevRows.map((row, idx) =>
          populateRowIntl(row, selectedTemplateId, idx),
        ),
      );
    }
  };

  const handleCsvFileUpload = (event) => {
    const input = event.target;
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const parsed = parseCsvText(String(reader.result || ""));
      if (!parsed) {
        shopify?.toast?.show("Could not parse CSV. Ensure header + data rows.");
        return;
      }
      setMeasurements(parsed.measurements);
      setRows(
        parsed.rows.map((row, idx) =>
          populateRowIntl(row, selectedTemplateId, idx),
        ),
      );
      shopify?.toast?.show(`Imported ${parsed.rows.length} rows from ${file.name}`);
    };
    reader.readAsText(file);
  };

  const handleDiagramUpload = (event) => {
    const input = event.target;
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      shopify?.toast?.show("Please pick an image smaller than 10 MB.");
      return;
    }

    const submitPayload = (dataUrl, mimeType, filename) => {
      const base64Data = String(dataUrl).split(",")[1] || "";
      if (!base64Data) {
        shopify?.toast?.show("Could not read the selected image.");
        return;
      }
      diagramFetcher.submit(
        {
          intent: "upload-diagram",
          filename,
          mimeType,
          base64Data,
        },
        { method: "POST" },
      );
    };

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") return;
      const rawDataUrl = reader.result;
      // Keep serverless payloads safely below Vercel's 4.5 MB limit by downscaling large photos.
      if (file.size <= 1.2 * 1024 * 1024) {
        submitPayload(rawDataUrl, file.type || "image/png", file.name);
        return;
      }
      const img = new Image();
      img.onload = () => {
        const maxDim = 1200;
        const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          submitPayload(rawDataUrl, file.type || "image/png", file.name);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const compressed = canvas.toDataURL("image/jpeg", 0.85);
        submitPayload(compressed, "image/jpeg", file.name.replace(/\.[^.]+$/, ".jpg"));
      };
      img.onerror = () => {
        submitPayload(rawDataUrl, file.type || "image/png", file.name);
      };
      img.src = rawDataUrl;
    };
    reader.readAsDataURL(file);
  };

  const openImageModal = () => {
    setImportColumns([]);
    setImportUnit("cm");
    setImportRows([]);
    setImportError("");
    setImportedFileMeta({
      name: "",
      sizeLabel: "",
      previewUrl: null,
    });
    setIsImageModalOpen(true);
  };

  const handleImportCellChange = (rowId, field, value) => {
    setImportRows((prev) =>
      prev.map((row) => {
        if (row.id !== rowId) return row;
        if (field === "size") {
          return { ...row, size: value };
        }
        return {
          ...row,
          values: { ...row.values, [field]: value },
          uncertain: { ...row.uncertain, [field]: false },
        };
      }),
    );
  };

  const handlePickAnotherImage = (event) => {
    const input = event.target;
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      shopify?.toast?.show("Please pick an image smaller than 10 MB.");
      return;
    }
    const sizeInMb = (file.size / (1024 * 1024)).toFixed(1);
    const objectUrl = URL.createObjectURL(file);
    setImportedFileMeta({
      name: file.name,
      sizeLabel: `${sizeInMb === "0.0" ? "0.1" : sizeInMb} MB`,
      previewUrl: objectUrl,
    });
    setImportColumns([]);
    setImportRows([]);
    setImportError("");

    const submitImageDataUrl = (dataUrl) => {
      importFetcher.submit(
        {
          intent: "extract-image",
          imageDataUrl: dataUrl,
        },
        { method: "POST" },
      );
    };

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") return;
      const rawDataUrl = reader.result;
      if (file.size <= 1.2 * 1024 * 1024) {
        submitImageDataUrl(rawDataUrl);
        return;
      }
      const img = new Image();
      img.onload = () => {
        const maxDim = 1400;
        const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          submitImageDataUrl(rawDataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        submitImageDataUrl(canvas.toDataURL("image/jpeg", 0.88));
      };
      img.onerror = () => submitImageDataUrl(rawDataUrl);
      img.src = rawDataUrl;
    };
    reader.readAsDataURL(file);
  };

  const handleUseImportedChart = () => {
    if (
      importFetcher.state !== "idle" ||
      importError ||
      importColumns.length === 0 ||
      importRows.length === 0
    ) {
      shopify?.toast?.show("This image does not contain sizes to import");
      return;
    }

    importFetcher.submit(
      { intent: "record-image-import" },
      { method: "POST" },
    );

    setMeasurements([...importColumns]);
    setUnit(importUnit === "inches" ? "inches" : "cm");
    setRows(
      importRows.map((row, idx) => ({
        id: `imported-${idx}-${Date.now()}`,
        size: row.size,
        intl: getIntlSizesForRow(selectedTemplateId, row.size, idx),
        values: { ...row.values },
      })),
    );
    setIsImageModalOpen(false);
    shopify?.toast?.show("Chart imported from image");
  };

  const handleContinue = () => {
    fetcher.submit(
      {
        intent: "save-chart",
        guideId: guide.id,
        templateId: selectedTemplateId,
        unit,
        measurements: JSON.stringify(measurements),
        intlSystems: JSON.stringify(activeCountries),
        rows: JSON.stringify(rows),
        imageUrl,
        imagePlacement,
        imageCaption,
      },
      { method: "POST" },
    );
  };

  const isSaving = fetcher.state !== "idle";
  const isUploadingDiagram = diagramFetcher.state !== "idle";
  const effectiveDiagramUrl = imageUrl || getDefaultDiagramUrl(selectedTemplateId);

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
              <input
                ref={imageInputRef}
                type="file"
                accept="image/*"
                style={{ display: "none" }}
                onChange={handlePickAnotherImage}
              />
              <button
                type="button"
                className={styles.importButton}
                onClick={() => {
                  openImageModal();
                  imageInputRef.current?.click();
                }}
              >
                <UploadIcon />
                <span>Upload image</span>
              </button>
              <input
                ref={csvInputRef}
                type="file"
                accept=".csv,text/csv"
                style={{ display: "none" }}
                onChange={handleCsvFileUpload}
              />
              <button
                type="button"
                className={styles.importButton}
                onClick={() => csvInputRef.current?.click()}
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
                {rows.length} sizes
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
                    {activeCountries.length} selected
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
                      <img
                        src={effectiveDiagramUrl}
                        alt="Measurement guide"
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                        }}
                      />
                    </div>
                    <div className={styles.imageSelectedCaption}>
                      How to measure
                    </div>
                  </div>

                  <button
                    type="button"
                    className={styles.imageDashedTile}
                    onClick={() => setIsLibraryModalOpen(true)}
                  >
                    <GalleryIcon />
                    <span>Add from library</span>
                  </button>

                  <input
                    ref={diagramUploadRef}
                    type="file"
                    accept="image/*"
                    style={{ display: "none" }}
                    onChange={handleDiagramUpload}
                  />
                  <button
                    type="button"
                    className={styles.imageDashedTile}
                    disabled={isUploadingDiagram}
                    onClick={() => diagramUploadRef.current?.click()}
                  >
                    <UploadIcon />
                    <span>
                      {isUploadingDiagram ? "Uploading..." : "Upload your own"}
                    </span>
                  </button>
                </div>

                {imageUrl && (
                  <button
                    type="button"
                    className={styles.imageResetLink}
                    onClick={() => {
                      setImageUrl("");
                      shopify?.toast?.show("Reset to default template diagram");
                    }}
                  >
                    Reset to default diagram
                  </button>
                )}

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
              onClick={() =>
                navigate(`/app/choose-products?guideId=${guide.id}`)
              }
            >
              Back
            </button>
            <div className={styles.footerRight}>
              <span className={styles.footerStepMeta}>Step 2 of 4</span>
              <button
                type="button"
                className={styles.continueButton}
                disabled={isSaving}
                onClick={handleContinue}
              >
                {isSaving ? "Saving..." : "Continue"}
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
                {loaderData.storefrontHost}/products/
                {loaderData.previewProduct.handle}
              </div>
            </div>

            <div className={styles.productHeaderRow}>
              <div className={styles.previewThumb}>
                {loaderData.previewProduct.imageUrl ? (
                  <img
                    src={loaderData.previewProduct.imageUrl}
                    alt={loaderData.previewProduct.imageAlt}
                    className={styles.previewThumbImage}
                  />
                ) : (
                  renderTemplateIcon(selectedTemplateId)
                )}
              </div>
              <div>
                <p className={styles.previewProductName}>
                  {loaderData.previewProduct.title}
                </p>
                <p className={styles.previewProductPrice}>
                  {loaderData.previewProduct.priceFormatted}
                </p>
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
                  {imagePlacement === "Above size chart" && (
                    <div className={styles.previewHowToBox} style={{ marginTop: 10, marginBottom: 10 }}>
                      <img
                        src={effectiveDiagramUrl}
                        alt="How to measure"
                        style={{
                          maxWidth: "100%",
                          maxHeight: 110,
                          borderRadius: 6,
                          marginBottom: 6,
                        }}
                      />
                      {imageCaption && <p style={{ margin: 0 }}>{imageCaption}</p>}
                    </div>
                  )}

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

                  {imagePlacement === "Below size chart" && (
                    <div className={styles.previewHowToBox} style={{ marginTop: 10 }}>
                      <img
                        src={effectiveDiagramUrl}
                        alt="How to measure"
                        style={{
                          maxWidth: "100%",
                          maxHeight: 110,
                          borderRadius: 6,
                          marginBottom: 6,
                        }}
                      />
                      {imageCaption && <p style={{ margin: 0 }}>{imageCaption}</p>}
                    </div>
                  )}
                </>
              )}

              {previewTab === "measure" && (
                <div className={styles.previewHowToBox}>
                  <img
                    src={effectiveDiagramUrl}
                    alt="How to measure"
                    style={{
                      maxWidth: "100%",
                      maxHeight: 130,
                      borderRadius: 6,
                      marginBottom: 8,
                    }}
                  />
                  <p style={{ margin: "6px 0 0" }}>
                    {imageCaption || "Model is 170 cm and wears S"}
                  </p>
                </div>
              )}

              {previewTab === "fit" && (
                <div style={{ padding: "8px 0 4px", textAlign: "left" }}>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns:
                        measurements.length > 1 ? "1fr 1fr" : "1fr",
                      gap: 8,
                    }}
                  >
                    {measurements.slice(0, 2).map((col) => (
                      <label
                        key={col}
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          gap: 4,
                          fontSize: 11,
                          color: "#6d7175",
                        }}
                      >
                        <span>
                          {col} ({unit === "inches" ? "in" : "cm"})
                        </span>
                        <input
                          type="text"
                          placeholder="e.g. 96"
                          value={previewFitInputs[col] ?? ""}
                          onChange={(event) => {
                            const val = event.target.value;
                            setPreviewFitInputs((prev) => ({
                              ...prev,
                              [col]: val,
                            }));
                            setPreviewFitResult("");
                          }}
                          style={{
                            border: "1px solid #d4d7dc",
                            borderRadius: 6,
                            padding: "6px 8px",
                            fontSize: 12,
                            color: "#141414",
                          }}
                        />
                      </label>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const cols = measurements.slice(0, 2);
                      const matched = recommendRowByMeasurements(
                        rows,
                        cols,
                        previewFitInputs,
                      );
                      setPreviewFitResult(
                        matched ||
                          rows?.[Math.floor((rows.length || 1) / 2)]?.size ||
                          "M",
                      );
                    }}
                    style={{
                      marginTop: 10,
                      width: "100%",
                      border: "none",
                      borderRadius: 7,
                      backgroundColor: "#141414",
                      color: "#ffffff",
                      padding: "8px 12px",
                      fontSize: 12,
                      fontWeight: 600,
                      cursor: "pointer",
                      fontFamily: "inherit",
                    }}
                  >
                    Recommend my size
                  </button>
                  {previewFitResult && (
                    <div
                      style={{
                        marginTop: 10,
                        padding: "8px 10px",
                        borderRadius: 8,
                        border: "1px solid #e2e4e8",
                        backgroundColor: "#f8f9fa",
                        fontSize: 12,
                        color: "#141414",
                      }}
                    >
                      Recommended size: <strong>{previewFitResult}</strong>
                    </div>
                  )}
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
                  {importFetcher.state !== "idle"
                    ? "Scanning your uploaded image for size chart rows..."
                    : importError
                      ? "No usable size chart detected in this image."
                      : importRows.length === 0
                        ? "Upload a clear photo or screenshot of a size chart table."
                        : "Check the table below. Grey cells are ones AI wasn't sure about."}
                </p>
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
                    {importedFileMeta.previewUrl
                      ? `${importedFileMeta.name} · ${importedFileMeta.sizeLabel}`
                      : "No image uploaded yet"}
                  </p>
                </div>

                <div>
                  {importFetcher.state !== "idle" ? (
                    <div className={styles.parsedEmptyCard}>
                      <p className={styles.parsedStatusTitle}>
                        Scanning image for sizes...
                      </p>
                      <p className={styles.parsedStatusDesc}>
                        Checking whether this image contains a size chart table.
                      </p>
                    </div>
                  ) : importError ? (
                    <div className={styles.parsedErrorCard} role="alert">
                      <p className={styles.parsedErrorTitle}>
                        Does not contain sizes
                      </p>
                      <p className={styles.parsedStatusDesc}>{importError}</p>
                    </div>
                  ) : importRows.length === 0 ? (
                    <div className={styles.parsedEmptyCard}>
                      <p className={styles.parsedStatusTitle}>
                        Upload a size chart image
                      </p>
                      <p className={styles.parsedStatusDesc}>
                        Pick a photo or screenshot of a size chart table. Non-chart images will be rejected.
                      </p>
                    </div>
                  ) : (
                    <>
                      <div className={styles.parsedTableCard}>
                        <table className={styles.parsedTable}>
                          <thead>
                            <tr>
                              <th>Size</th>
                              {importColumns.map((col) => (
                                <th key={col}>{col}</th>
                              ))}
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
                                {importColumns.map((col) => (
                                  <td
                                    key={col}
                                    className={
                                      row.uncertain?.[col]
                                        ? styles.parsedCellUncertain
                                        : ""
                                    }
                                  >
                                    <input
                                      type="text"
                                      aria-label={`Imported ${row.size} ${col}`}
                                      className={styles.parsedCellInput}
                                      value={row.values?.[col] ?? ""}
                                      onChange={(event) =>
                                        handleImportCellChange(
                                          row.id,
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

                      <p className={styles.parsedTableHint}>
                        {`Click any cell to fix it. Units detected: ${importUnit === "inches" ? "in" : "cm"}`}
                      </p>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className={styles.modalFooter}>
              <button
                type="button"
                className={styles.secondaryModalButton}
                onClick={() => imageInputRef.current?.click()}
              >
                {importedFileMeta.previewUrl ? "Try another image" : "Choose image"}
              </button>
              <button
                type="button"
                className={styles.primaryModalButton}
                disabled={
                  importFetcher.state !== "idle" ||
                  Boolean(importError) ||
                  importRows.length === 0
                }
                onClick={handleUseImportedChart}
              >
                Use this chart
              </button>
            </div>
          </div>
        </div>
      )}

      {isLibraryModalOpen && (
        <div
          className={styles.modalBackdrop}
          role="presentation"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setIsLibraryModalOpen(false);
            }
          }}
        >
          <div
            className={styles.modalDialog}
            role="dialog"
            aria-modal="true"
            aria-labelledby="diagram-library-title"
          >
            <div className={styles.modalHeader}>
              <div className={styles.modalTitleWrap}>
                <GalleryIcon />
                <h2 id="diagram-library-title" className={styles.modalTitle}>
                  Choose from diagram library
                </h2>
              </div>
              <button
                type="button"
                className={styles.modalCloseButton}
                onClick={() => setIsLibraryModalOpen(false)}
                aria-label="Close diagram library"
              >
                <CloseIcon />
              </button>
            </div>

            <div className={styles.libraryGrid}>
              {DIAGRAM_LIBRARY.map((item) => {
                const isSelected = effectiveDiagramUrl === item.url;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`${styles.libraryCard} ${
                      isSelected ? styles.libraryCardActive : ""
                    }`}
                    onClick={() => {
                      setImageUrl(item.url);
                      setIsLibraryModalOpen(false);
                      shopify?.toast?.show(`Selected "${item.title}" diagram`);
                    }}
                  >
                    <img
                      src={item.url}
                      alt={item.title}
                      className={styles.libraryCardThumb}
                    />
                    <span className={styles.libraryCardTitle}>{item.title}</span>
                    <span className={styles.libraryCardSubtitle}>
                      {item.subtitle}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className={styles.modalFooter}>
              <button
                type="button"
                className={styles.secondaryModalButton}
                onClick={() => setIsLibraryModalOpen(false)}
              >
                Close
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
