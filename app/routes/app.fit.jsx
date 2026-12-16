import { useEffect, useMemo, useState } from "react";
import { redirect, useFetcher, useLoaderData, useNavigate } from "react-router";
import { useAppBridge } from "@shopify/app-bridge-react";
import { boundary } from "@shopify/shopify-app-react-router/server";
import prisma from "../db.server";
import { authenticate } from "../shopify.server";
import {
  computeBrandMatchRecommendation,
  getBrandSizesForGuide,
  mergeBrandsWithCatalog,
  safeJsonParse,
} from "../lib/fitline-constants";
import {
  getShopContext,
  getStoreProducts,
  syncPublishedGuidesMetafield,
} from "../lib/shopify-data.server";
import {
  getGuideByIdOrDraft,
  getOrCreateShopSettings,
  listPublishedGuides,
} from "../lib/guide-repository.server";
import styles from "../styles/fit.module.css";

const WIZARD_STEPS = [
  { number: 1, label: "Products" },
  { number: 2, label: "Chart" },
  { number: 3, label: "Display" },
  { number: 4, label: "Fit" },
];

const AGE_RANGES = ["18 to 24", "25 to 34", "35 to 44", "45 to 54", "55+"];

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
  const guideId = String(formData.get("guideId") || "");

  if (guideId) {
    const askMeasurements = safeJsonParse(
      String(formData.get("askMeasurements") || "[]"),
      ["Chest", "Waist"],
    );
    const quickFitQuestions = safeJsonParse(
      String(formData.get("quickFitQuestions") || "[]"),
      ["Age", "Body shape", "Fit preference"],
    );
    const brands = safeJsonParse(
      String(formData.get("brands") || "[]"),
      [],
    );
    const parsedDays = Number.parseInt(
      String(formData.get("rememberDays") || "90"),
      10,
    );

    await prisma.sizeGuide.updateMany({
      where: { id: guideId, shop: session.shop },
      data: {
        status: "published",
        fitEnabled: formData.get("fitEnabled") === "true",
        measurementsEnabled: formData.get("measurementsEnabled") === "true",
        askMeasurementsJson: JSON.stringify(askMeasurements),
        quickFitEnabled: formData.get("quickFitEnabled") === "true",
        quickFitQuestionsJson: JSON.stringify(quickFitQuestions),
        brandCompareEnabled: formData.get("brandCompareEnabled") === "true",
        brandsJson: JSON.stringify(brands),
        rememberEnabled: formData.get("rememberEnabled") === "true",
        rememberDays: Number.isNaN(parsedDays) ? 90 : parsedDays,
        saveToAccount: formData.get("saveToAccount") === "true",
        saveTickedDefault: formData.get("saveTickedDefault") === "true",
      },
    });

    const published = await listPublishedGuides(session.shop);
    await syncPublishedGuidesMetafield(admin, published);
  }

  return redirect(`/app/published?guideId=${guideId}`);
};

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

function ShirtThumbIcon() {
  return (
    <svg width="40" height="40" viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <path
        d="M16 10L10 14.5L13 21L17 19V38H31V19L35 21L38 14.5L32 10C30.4 12.6 27.4 14 24 14C20.6 14 17.6 12.6 16 10Z"
        stroke="currentColor"
        strokeWidth="2.4"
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
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
      <circle cx="5.8" cy="5.8" r="0.9" fill="currentColor" />
    </svg>
  );
}

function parseCellMidpoint(raw) {
  const nums = String(raw || "")
    .match(/\d+(\.\d+)?/g)
    ?.map((n) => Number.parseFloat(n))
    .filter((n) => !Number.isNaN(n));
  if (!nums || nums.length === 0) return null;
  if (nums.length === 1) return nums[0];
  return (nums[0] + nums[1]) / 2;
}

function computeFromGuideRows(guide, inputsByCol) {
  const rows = guide.rows || [];
  if (rows.length === 0) {
    return {
      size: "M",
      confidence: "High confidence",
      note: "Default fit recommendation.",
    };
  }

  let bestRow = rows[0];
  let bestDistance = Infinity;

  for (const row of rows) {
    let dist = 0;
    let compared = 0;
    for (const [col, val] of Object.entries(inputsByCol)) {
      const numericInput = Number.parseFloat(val);
      const cellMid = parseCellMidpoint(row.values?.[col]);
      if (!Number.isNaN(numericInput) && cellMid != null) {
        dist += Math.abs(numericInput - cellMid);
        compared += 1;
      }
    }
    if (compared > 0 && dist < bestDistance) {
      bestDistance = dist;
      bestRow = row;
    }
  }

  return {
    size: bestRow.size,
    confidence: bestDistance <= 3 ? "High confidence" : "Medium confidence",
    note: `Matched to ${bestRow.size} from your ${guide.title} chart.`,
  };
}

function computeQuickFitRecommendation(
  guide,
  heightRaw,
  weightRaw,
  bodyShape,
  fitPref,
  ageRange,
) {
  const rows = guide.rows || [];
  const height = Number.parseFloat(heightRaw) || 165;
  const weight = Number.parseFloat(weightRaw) || 62;
  let ratio = (weight - 48) / 38 + (height - 155) / 50;
  if (bodyShape === "Broad") ratio += 0.14;
  if (bodyShape === "Slim") ratio -= 0.12;
  if (fitPref === "Loose") ratio += 0.12;
  if (fitPref === "Snug") ratio -= 0.12;
  if (ageRange === "45 to 54" || ageRange === "55+") ratio += 0.04;

  const clamped = Math.max(0, Math.min(0.99, ratio));
  const idx =
    rows.length > 0 ? Math.min(rows.length - 1, Math.floor(clamped * rows.length)) : 0;
  const size = rows[idx]?.size || "M";

  return {
    size,
    confidence: "Medium confidence",
    note: `Based on your height, weight and body shape.`,
  };
}

export default function FitPage() {
  const loaderData = useLoaderData();
  const navigate = useNavigate();
  const fetcher = useFetcher();
  const shopify = useAppBridge();

  const guide = loaderData.guide;
  const chartMeasurements = guide.measurements || ["Chest", "Waist", "Length"];
  const unitSuffix = guide.unit === "inches" ? "in" : "cm";

  const [isFitEnabled, setIsFitEnabled] = useState(
    guide.fitEnabled !== undefined ? guide.fitEnabled : true,
  );

  // Measurements method
  const [measurementsEnabled, setMeasurementsEnabled] = useState(
    guide.measurementsEnabled !== undefined ? guide.measurementsEnabled : true,
  );
  const [askMeasurements, setAskMeasurements] = useState(() => {
    const validCols = (guide.askMeasurements || []).filter((col) =>
      chartMeasurements.includes(col),
    );
    return validCols.length > 0 ? validCols : chartMeasurements.slice(0, 2);
  });

  // Quick fit method
  const [quickFitEnabled, setQuickFitEnabled] = useState(
    guide.quickFitEnabled !== undefined ? guide.quickFitEnabled : true,
  );
  const [quickFitQuestions, setQuickFitQuestions] = useState(
    guide.quickFitQuestions || ["Age", "Body shape", "Fit preference"],
  );

  // Compare with a brand
  const [brandCompareEnabled, setBrandCompareEnabled] = useState(
    guide.brandCompareEnabled !== undefined ? guide.brandCompareEnabled : true,
  );
  const [brandSearch, setBrandSearch] = useState("");
  const [brands, setBrands] = useState(() =>
    mergeBrandsWithCatalog(guide.brands),
  );
  const [draggedBrandId, setDraggedBrandId] = useState(null);

  // Remember shopper's size
  const [rememberEnabled, setRememberEnabled] = useState(
    guide.rememberEnabled !== undefined ? guide.rememberEnabled : true,
  );
  const [rememberDays, setRememberDays] = useState(guide.rememberDays || 90);
  const [saveToAccounts, setSaveToAccounts] = useState(
    guide.saveToAccount !== undefined ? guide.saveToAccount : true,
  );
  const [saveTickedByDefault, setSaveTickedByDefault] = useState(
    Boolean(guide.saveTickedDefault),
  );

  // "Try it as a shopper would" interactive state
  const [tryTab, setTryTab] = useState("measurements");
  const [simInputs, setSimInputs] = useState(() => {
    const initial = {};
    const midRow = guide.rows?.[Math.floor((guide.rows.length || 1) / 2)];
    chartMeasurements.forEach((col) => {
      const mid = parseCellMidpoint(midRow?.values?.[col]);
      initial[col] = mid != null ? String(Math.round(mid)) : "98";
    });
    return initial;
  });

  const [heightInput, setHeightInput] = useState("165");
  const [weightInput, setWeightInput] = useState("62");
  const [ageInput, setAgeInput] = useState("25 to 34");
  const [bodyShapeInput, setBodyShapeInput] = useState("Regular");
  const [fitPreferenceInput, setFitPreferenceInput] = useState("Regular");

  const [selectedBrandName, setSelectedBrandName] = useState(
    brands[0]?.name || "Zara",
  );
  const [selectedBrandSize, setSelectedBrandSize] = useState(
    guide.rows?.[Math.floor((guide.rows.length || 1) / 2)]?.size || "M",
  );

  const [saveMySizeChecked, setSaveMySizeChecked] = useState(
    Boolean(guide.saveTickedDefault),
  );
  const [recommendation, setRecommendation] = useState(() =>
    computeFromGuideRows(guide, simInputs),
  );

  // Live preview controls
  const [previewDevice, setPreviewDevice] = useState("desktop");
  const [previewReturningShopper, setPreviewReturningShopper] = useState(false);
  const [previewPopupTab, setPreviewPopupTab] = useState(null);

  const selectedBrands = useMemo(
    () => brands.filter((brand) => brand.selected),
    [brands],
  );

  useEffect(() => {
    if (
      selectedBrands.length > 0 &&
      !selectedBrands.some((brand) => brand.name === selectedBrandName)
    ) {
      setSelectedBrandName(selectedBrands[0].name);
    }
  }, [selectedBrands, selectedBrandName]);

  useEffect(() => {
    if (fetcher.data?.error) {
      shopify?.toast?.show(fetcher.data.error);
    }
  }, [fetcher.data, shopify]);

  const activeBrandObj = useMemo(
    () =>
      selectedBrands.find((b) => b.name === selectedBrandName) ||
      selectedBrands[0] ||
      brands[0] ||
      null,
    [selectedBrands, brands, selectedBrandName],
  );

  const activeBrandSizes = useMemo(
    () => getBrandSizesForGuide(activeBrandObj, guide),
    [activeBrandObj, guide],
  );

  useEffect(() => {
    if (
      activeBrandSizes.length > 0 &&
      !activeBrandSizes.includes(selectedBrandSize)
    ) {
      setSelectedBrandSize(
        activeBrandSizes[Math.floor(activeBrandSizes.length / 2)],
      );
    }
  }, [activeBrandSizes, selectedBrandSize]);

  const filteredBrands = useMemo(() => {
    const query = brandSearch.trim().toLowerCase();
    if (!query) return brands;
    return brands.filter(
      (brand) =>
        brand.name.toLowerCase().includes(query) ||
        String(brand.fitNote || "")
          .toLowerCase()
          .includes(query),
    );
  }, [brands, brandSearch]);

  const handleToggleMeasurementCol = (col) => {
    setAskMeasurements((prev) =>
      prev.includes(col) ? prev.filter((item) => item !== col) : [...prev, col],
    );
  };

  const handleToggleQuestion = (q) => {
    setQuickFitQuestions((prev) =>
      prev.includes(q) ? prev.filter((item) => item !== q) : [...prev, q],
    );
  };

  const handleToggleBrand = (id) => {
    setBrands((prev) =>
      prev.map((brand) =>
        brand.id === id ? { ...brand, selected: !brand.selected } : brand,
      ),
    );
  };

  const handleDropBrand = (targetId) => {
    if (!draggedBrandId || draggedBrandId === targetId) return;
    setBrands((prev) => {
      const fromIdx = prev.findIndex((b) => b.id === draggedBrandId);
      const toIdx = prev.findIndex((b) => b.id === targetId);
      if (fromIdx === -1 || toIdx === -1) return prev;
      const next = [...prev];
      const [moved] = next.splice(fromIdx, 1);
      next.splice(toIdx, 0, moved);
      return next;
    });
    setDraggedBrandId(null);
  };

  const runSimulation = (tabKey) => {
    if (tabKey === "measurements") {
      const activeInputs = {};
      askMeasurements.forEach((col) => {
        activeInputs[col] = simInputs[col];
      });
      setRecommendation(computeFromGuideRows(guide, activeInputs));
    } else if (tabKey === "quickFit") {
      setRecommendation(
        computeQuickFitRecommendation(
          guide,
          heightInput,
          weightInput,
          bodyShapeInput,
          fitPreferenceInput,
          ageInput,
        ),
      );
    } else {
      setRecommendation(
        computeBrandMatchRecommendation(
          guide,
          activeBrandObj,
          selectedBrandSize,
        ),
      );
    }
  };

  const handleSwitchTryTab = (nextTab) => {
    setTryTab(nextTab);
    runSimulation(nextTab);
  };

  const handlePublish = () => {
    fetcher.submit(
      {
        guideId: guide.id,
        fitEnabled: String(isFitEnabled),
        measurementsEnabled: String(measurementsEnabled),
        askMeasurements: JSON.stringify(askMeasurements),
        quickFitEnabled: String(quickFitEnabled),
        quickFitQuestions: JSON.stringify(quickFitQuestions),
        brandCompareEnabled: String(brandCompareEnabled),
        brands: JSON.stringify(brands),
        rememberEnabled: String(rememberEnabled),
        rememberDays: String(rememberDays),
        saveToAccount: String(saveToAccounts),
        saveTickedDefault: String(saveTickedByDefault),
      },
      { method: "POST" },
    );
  };

  const isPublishing = fetcher.state !== "idle";

  return (
    <div className={styles.page}>
      <nav className={styles.stepperBar} aria-label="Setup steps">
        <ol className={styles.stepperList}>
          {WIZARD_STEPS.map((step) => {
            const isCompleted = step.number < 4;
            const isActive = step.number === 4;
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
                        : ""
                  }`}
                >
                  {isCompleted ? <CheckIcon /> : step.number}
                </span>
                <span className={`${styles.stepLabel} ${styles.stepLabelActive}`}>
                  {step.label}
                </span>
              </li>
            );
          })}
        </ol>
      </nav>

      <main className={styles.contentWrapper}>
        <section aria-labelledby="fit-heading">
          <p className={styles.stepCounter}>Step 4 of 4</p>
          <h1 id="fit-heading" className={styles.heading}>
            Recommend a size
          </h1>
          <p className={styles.subheading}>
            Choose how shoppers can find their size, and adjust each one.
          </p>

          {/* Top Green Banner */}
          <div
            className={`${styles.enableBanner} ${
              !isFitEnabled ? styles.enableBannerOff : ""
            }`}
          >
            <div>
              <p className={styles.enableBannerTitle}>
                Enable &quot;Recommend a size&quot; on your store
              </p>
              <p className={styles.enableBannerSubtitle}>
                When enabled, shoppers get a suggested size right on the product
                page.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={isFitEnabled}
              aria-label='Enable "Recommend a size" on your store'
              className={`${styles.switchButton} ${
                isFitEnabled ? styles.switchButtonOn : ""
              }`}
              onClick={() => setIsFitEnabled((prev) => !prev)}
            >
              <span
                className={`${styles.switchThumb} ${
                  isFitEnabled ? styles.switchThumbOn : ""
                }`}
              />
            </button>
          </div>

          <p className={styles.sectionOverline}>
            WAYS SHOPPERS CAN FIND THEIR SIZE
          </p>

          <div className={styles.methodsCard}>
            {/* 1. Measurements */}
            <div className={styles.methodSection}>
              <div className={styles.methodHeaderRow}>
                <div>
                  <p className={styles.methodTitle}>Measurements</p>
                  <p className={styles.methodSubtitle}>
                    Shoppers enter their body measurements.
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={measurementsEnabled}
                  aria-label="Measurements"
                  className={`${styles.switchButton} ${
                    measurementsEnabled ? styles.switchButtonOn : ""
                  }`}
                  onClick={() => setMeasurementsEnabled((prev) => !prev)}
                >
                  <span
                    className={`${styles.switchThumb} ${
                      measurementsEnabled ? styles.switchThumbOn : ""
                    }`}
                  />
                </button>
              </div>

              {measurementsEnabled && (
                <div className={styles.subControlsDivider}>
                  <div className={styles.subRowHeader}>
                    <span className={styles.subRowLabel}>
                      Ask shoppers for
                    </span>
                    <span className={styles.subRowMeta}>
                      From your chart columns
                    </span>
                  </div>
                  <div className={styles.checkboxRow}>
                    {chartMeasurements.map((col, idx) => (
                      <label key={col} className={styles.checkboxLabel}>
                        <input
                          type="checkbox"
                          className={styles.checkboxInput}
                          checked={askMeasurements.includes(col)}
                          onChange={() => handleToggleMeasurementCol(col)}
                        />
                        <span>{col}</span>
                        {idx === 1 && (
                          <span className={styles.optionalTag}>optional</span>
                        )}
                      </label>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* 2. Quick fit, no tape measure */}
            <div className={styles.methodSection}>
              <div className={styles.methodHeaderRow}>
                <div>
                  <p className={styles.methodTitle}>
                    Quick fit, no tape measure
                  </p>
                  <p className={styles.methodSubtitle}>
                    Height, weight and a few easy questions.
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={quickFitEnabled}
                  aria-label="Quick fit, no tape measure"
                  className={`${styles.switchButton} ${
                    quickFitEnabled ? styles.switchButtonOn : ""
                  }`}
                  onClick={() => setQuickFitEnabled((prev) => !prev)}
                >
                  <span
                    className={`${styles.switchThumb} ${
                      quickFitEnabled ? styles.switchThumbOn : ""
                    }`}
                  />
                </button>
              </div>

              {quickFitEnabled && (
                <div className={styles.subControlsDivider}>
                  <div className={styles.subRowHeader}>
                    <span className={styles.subRowLabel}>Questions shown</span>
                    <span className={styles.subRowMeta}>
                      Height and weight are always asked
                    </span>
                  </div>
                  <div className={styles.checkboxRow}>
                    {["Age", "Body shape", "Fit preference"].map((q) => (
                      <label key={q} className={styles.checkboxLabel}>
                        <input
                          type="checkbox"
                          className={styles.checkboxInput}
                          checked={quickFitQuestions.includes(q)}
                          onChange={() => handleToggleQuestion(q)}
                        />
                        <span>{q}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* 3. Compare with a brand */}
            <div className={styles.methodSection}>
              <div className={styles.methodHeaderRow}>
                <div>
                  <p className={styles.methodTitle}>Compare with a brand</p>
                  <p className={styles.methodSubtitle}>
                    &quot;I wear M at Zara.&quot; Fitline converts it to your
                    sizes.
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={brandCompareEnabled}
                  aria-label="Compare with a brand"
                  className={`${styles.switchButton} ${
                    brandCompareEnabled ? styles.switchButtonOn : ""
                  }`}
                  onClick={() => setBrandCompareEnabled((prev) => !prev)}
                >
                  <span
                    className={`${styles.switchThumb} ${
                      brandCompareEnabled ? styles.switchThumbOn : ""
                    }`}
                  />
                </button>
              </div>

              {brandCompareEnabled && (
                <div className={styles.subControlsDivider}>
                  <div className={styles.subRowHeader}>
                    <span className={styles.subRowLabel}>
                      Brands shoppers can pick
                    </span>
                    <span className={styles.subRowMeta}>
                      {selectedBrands.length} selected · {brands.length} brands · drag to reorder
                    </span>
                  </div>

                  <div className={styles.brandSearchWrap}>
                    <span className={styles.brandSearchIcon}>
                      <SearchIcon />
                    </span>
                    <input
                      type="search"
                      className={styles.brandSearchInput}
                      placeholder={`Search ${brands.length}+ brands`}
                      aria-label={`Search ${brands.length}+ brands`}
                      value={brandSearch}
                      onChange={(event) => setBrandSearch(event.target.value)}
                    />
                  </div>

                  <div className={styles.brandGridBox}>
                    {filteredBrands.length === 0 ? (
                      <div className={styles.brandEmptyState}>
                        No brands match &quot;{brandSearch.trim()}&quot;.
                      </div>
                    ) : (
                      filteredBrands.map((brand) => {
                        const bSizes = getBrandSizesForGuide(brand, guide);
                        const rangeLabel =
                          bSizes.length >= 2
                            ? `${bSizes[0]}–${bSizes[bSizes.length - 1]}`
                            : bSizes.join(", ");
                        return (
                          <div
                            key={brand.id}
                            draggable
                            onDragStart={() => setDraggedBrandId(brand.id)}
                            onDragOver={(event) => event.preventDefault()}
                            onDrop={() => handleDropBrand(brand.id)}
                            className={styles.brandItem}
                          >
                            <span className={styles.dragDots} aria-hidden="true">
                              ⋮⋮
                            </span>
                            <label className={styles.checkboxLabel}>
                              <input
                                type="checkbox"
                                className={styles.checkboxInput}
                                checked={brand.selected}
                                onChange={() => handleToggleBrand(brand.id)}
                              />
                              <span>{brand.name}</span>
                            </label>
                            <span className={styles.brandMeta}>
                              {brand.fitNote || "True to size"} · {rangeLabel}
                            </span>
                          </div>
                        );
                      })
                    )}
                  </div>

                  <div className={styles.productTypeRow}>
                    <span>Product type</span>
                    <span className={styles.productTypeValue}>
                      {guide.title} (from your {guide.title} chart)
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* 4. Remember shopper's size */}
            <div className={styles.methodSection}>
              <div className={styles.methodHeaderRow}>
                <div>
                  <p className={styles.methodTitle}>
                    Remember shopper&apos;s size
                  </p>
                  <p className={styles.methodSubtitle}>
                    Shows &quot;Your size&quot; on every product after the first
                    time.
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={rememberEnabled}
                  aria-label="Remember shopper's size"
                  className={`${styles.switchButton} ${
                    rememberEnabled ? styles.switchButtonOn : ""
                  }`}
                  onClick={() => setRememberEnabled((prev) => !prev)}
                >
                  <span
                    className={`${styles.switchThumb} ${
                      rememberEnabled ? styles.switchThumbOn : ""
                    }`}
                  />
                </button>
              </div>

              {rememberEnabled && (
                <>
                  <div className={styles.rememberSubRow}>
                    <div>
                      <p className={styles.rememberLabel}>Remember for</p>
                      <p className={styles.rememberHint}>
                        After this, shoppers are asked again
                      </p>
                    </div>
                    <div
                      className={styles.segmentedControl}
                      role="group"
                      aria-label="Remember for duration"
                    >
                      {[30, 90, 365].map((days) => (
                        <button
                          key={days}
                          type="button"
                          className={`${styles.segmentedButton} ${
                            rememberDays === days
                              ? styles.segmentedButtonActive
                              : ""
                          }`}
                          onClick={() => setRememberDays(days)}
                        >
                          {days === 365 ? "1 year" : `${days} days`}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className={styles.rememberSubRow}>
                    <div>
                      <p className={styles.rememberLabel}>
                        Save to customer accounts
                      </p>
                      <p className={styles.rememberHint}>
                        Logged in shoppers see their size on any device. Guests
                        are saved on their device only.
                      </p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={saveToAccounts}
                      aria-label="Save to customer accounts"
                      className={`${styles.switchButton} ${
                        saveToAccounts ? styles.switchButtonOn : ""
                      }`}
                      onClick={() => setSaveToAccounts((prev) => !prev)}
                    >
                      <span
                        className={`${styles.switchThumb} ${
                          saveToAccounts ? styles.switchThumbOn : ""
                        }`}
                      />
                    </button>
                  </div>

                  <div className={styles.rememberSubRow}>
                    <div>
                      <p className={styles.rememberLabel}>
                        &quot;Save my size&quot; ticked by default
                      </p>
                      <p className={styles.rememberHint}>
                        Shoppers can always untick it
                      </p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={saveTickedByDefault}
                      aria-label='"Save my size" ticked by default'
                      className={`${styles.switchButton} ${
                        saveTickedByDefault ? styles.switchButtonOn : ""
                      }`}
                      onClick={() =>
                        setSaveTickedByDefault((prev) => {
                          const next = !prev;
                          setSaveMySizeChecked(next);
                          return next;
                        })
                      }
                    >
                      <span
                        className={`${styles.switchThumb} ${
                          saveTickedByDefault ? styles.switchThumbOn : ""
                        }`}
                      />
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Try it as a shopper would */}
          <div className={styles.tryItSection}>
            <h2 className={styles.tryItTitle}>Try it as a shopper would</h2>

            <div
              className={styles.tryTabs}
              role="tablist"
              aria-label="Recommendation simulator"
            >
              <button
                type="button"
                role="tab"
                aria-selected={tryTab === "measurements"}
                className={`${styles.tryTab} ${
                  tryTab === "measurements" ? styles.tryTabActive : ""
                }`}
                onClick={() => handleSwitchTryTab("measurements")}
              >
                Measurements
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tryTab === "quickFit"}
                className={`${styles.tryTab} ${
                  tryTab === "quickFit" ? styles.tryTabActive : ""
                }`}
                onClick={() => handleSwitchTryTab("quickFit")}
              >
                Quick fit
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tryTab === "brand"}
                className={`${styles.tryTab} ${
                  tryTab === "brand" ? styles.tryTabActive : ""
                }`}
                onClick={() => handleSwitchTryTab("brand")}
              >
                Brand
              </button>
            </div>

            {tryTab === "measurements" && (
              <div className={styles.tryInputsGrid}>
                {chartMeasurements.map((col, idx) => {
                  const isAsked = askMeasurements.includes(col);
                  return (
                    <div key={col}>
                      <label
                        htmlFor={`sim-${col}`}
                        className={styles.inputLabel}
                      >
                        <span>{col}</span>
                        {idx === 1 && (
                          <span className={styles.optionalTag}>optional</span>
                        )}
                      </label>
                      <div
                        className={`${styles.unitFieldWrap} ${
                          !isAsked ? styles.unitFieldWrapDisabled : ""
                        }`}
                      >
                        <input
                          id={`sim-${col}`}
                          type="text"
                          className={styles.unitInput}
                          disabled={!isAsked}
                          placeholder="Not asked"
                          value={isAsked ? simInputs[col] ?? "" : "Not asked"}
                          onChange={(event) =>
                            setSimInputs((prev) => ({
                              ...prev,
                              [col]: event.target.value,
                            }))
                          }
                        />
                        {isAsked && (
                          <span className={styles.unitSuffix}>
                            {unitSuffix}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {tryTab === "quickFit" && (
              <>
                <div className={styles.tryInputsGrid}>
                  <div>
                    <label htmlFor="sim-height" className={styles.inputLabel}>
                      Height
                    </label>
                    <div className={styles.unitFieldWrap}>
                      <input
                        id="sim-height"
                        type="text"
                        className={styles.unitInput}
                        value={heightInput}
                        onChange={(event) => setHeightInput(event.target.value)}
                      />
                      <span className={styles.unitSuffix}>cm</span>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="sim-weight" className={styles.inputLabel}>
                      Weight
                    </label>
                    <div className={styles.unitFieldWrap}>
                      <input
                        id="sim-weight"
                        type="text"
                        className={styles.unitInput}
                        value={weightInput}
                        onChange={(event) => setWeightInput(event.target.value)}
                      />
                      <span className={styles.unitSuffix}>kg</span>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="sim-age" className={styles.inputLabel}>
                      Age
                    </label>
                    <select
                      id="sim-age"
                      className={styles.selectInput}
                      disabled={!quickFitQuestions.includes("Age")}
                      value={ageInput}
                      onChange={(event) => setAgeInput(event.target.value)}
                    >
                      {AGE_RANGES.map((age) => (
                        <option key={age} value={age}>
                          {age}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className={styles.quickFitPillsRow}>
                  {quickFitQuestions.includes("Body shape") && (
                    <div>
                      <span className={styles.inputLabel}>Body shape</span>
                      <div className={styles.bodyShapePills}>
                        {["Slim", "Regular", "Broad"].map((shape) => (
                          <button
                            key={shape}
                            type="button"
                            className={`${styles.pillChoice} ${
                              bodyShapeInput === shape
                                ? styles.pillChoiceActive
                                : ""
                            }`}
                            onClick={() => setBodyShapeInput(shape)}
                          >
                            {shape}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {quickFitQuestions.includes("Fit preference") && (
                    <div>
                      <span className={styles.inputLabel}>
                        How do you like it to fit?
                      </span>
                      <div className={styles.segmentedControl}>
                        {["Snug", "Regular", "Loose"].map((fitOption) => (
                          <button
                            key={fitOption}
                            type="button"
                            className={`${styles.segmentedButton} ${
                              fitPreferenceInput === fitOption
                                ? styles.segmentedButtonActive
                                : ""
                            }`}
                            onClick={() => setFitPreferenceInput(fitOption)}
                          >
                            {fitOption}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}

            {tryTab === "brand" && (
              <div className={styles.tryInputsGrid}>
                <div>
                  <label htmlFor="sim-brand" className={styles.inputLabel}>
                    Brand
                  </label>
                  <select
                    id="sim-brand"
                    className={styles.selectInput}
                    value={selectedBrandName}
                    onChange={(event) =>
                      setSelectedBrandName(event.target.value)
                    }
                  >
                    {(selectedBrands.length > 0 ? selectedBrands : brands).map(
                      (brand) => (
                        <option key={brand.id} value={brand.name}>
                          {brand.name}
                        </option>
                      ),
                    )}
                  </select>
                </div>

                <div>
                  <label htmlFor="sim-brand-size" className={styles.inputLabel}>
                    Your usual size
                  </label>
                  <select
                    id="sim-brand-size"
                    className={styles.selectInput}
                    value={selectedBrandSize}
                    onChange={(event) =>
                      setSelectedBrandSize(event.target.value)
                    }
                  >
                    {activeBrandSizes.map((sizeOpt) => (
                      <option key={sizeOpt} value={sizeOpt}>
                        {sizeOpt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            <button
              type="button"
              className={styles.recommendFullButton}
              onClick={() => runSimulation(tryTab)}
            >
              Recommend my size
            </button>

            <div className={styles.resultCard}>
              <div className={styles.resultLeft}>
                <div className={styles.resultSizeBadge}>
                  {recommendation.size}
                </div>
                <div>
                  <div className={styles.resultTitleRow}>
                    <p className={styles.resultHeading}>
                      Recommended size: {recommendation.size}
                    </p>
                    <span className={styles.confidencePill}>
                      {recommendation.confidence}
                    </span>
                  </div>
                  <p className={styles.resultNote}>{recommendation.note}</p>
                  {rememberEnabled && saveTickedByDefault && (
                    <label className={styles.resultSaveCheck}>
                      <input
                        type="checkbox"
                        className={styles.checkboxInput}
                        checked={saveMySizeChecked}
                        onChange={(event) =>
                          setSaveMySizeChecked(event.target.checked)
                        }
                      />
                      <span>Save my size for other products</span>
                    </label>
                  )}
                </div>
              </div>

              <button
                type="button"
                className={styles.selectSizeButton}
                onClick={() =>
                  shopify?.toast?.show(`Selected size ${recommendation.size}`)
                }
              >
                Select size {recommendation.size}
              </button>
            </div>
          </div>

          <div className={styles.leftDivider} />

          <div className={styles.footerRow}>
            <button
              type="button"
              className={styles.backButton}
              onClick={() => navigate(`/app/display?guideId=${guide.id}`)}
            >
              Back
            </button>
            <div className={styles.footerRight}>
              <span className={styles.footerStepMeta}>Step 4 of 4</span>
              <button
                type="button"
                className={styles.publishButton}
                disabled={isPublishing}
                onClick={handlePublish}
              >
                {isPublishing ? "Publishing..." : "Publish size guide"}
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

          <div className={styles.returningToggleCard}>
            <div>
              <p className={styles.returningTitle}>
                Preview as a returning shopper
              </p>
              <p className={styles.returningSubtitle}>
                See what shoppers who saved their size see
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={previewReturningShopper}
              aria-label="Preview as a returning shopper"
              className={`${styles.switchButton} ${
                previewReturningShopper ? styles.switchButtonOn : ""
              }`}
              onClick={() => setPreviewReturningShopper((prev) => !prev)}
            >
              <span
                className={`${styles.switchThumb} ${
                  previewReturningShopper ? styles.switchThumbOn : ""
                }`}
              />
            </button>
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

            <div
              className={`${styles.productPreviewBody} ${
                previewDevice === "mobile" ? styles.productPreviewBodyMobile : ""
              }`}
            >
              <div
                className={`${styles.previewThumb} ${
                  previewDevice === "mobile" ? styles.previewThumbMobile : ""
                }`}
              >
                {loaderData.previewProduct.imageUrl ? (
                  <img
                    src={loaderData.previewProduct.imageUrl}
                    alt={loaderData.previewProduct.imageAlt}
                    className={styles.previewThumbImage}
                  />
                ) : (
                  <ShirtThumbIcon />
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

                <div className={styles.previewActionsStack}>
                  <button
                    type="button"
                    className={styles.sizeGuideOutlineButton}
                    onClick={() =>
                      setPreviewPopupTab((prev) =>
                        prev === "chart" ? null : "chart",
                      )
                    }
                  >
                    <SizeTagIcon />
                    <span>{guide.buttonLabel || "Size guide"}</span>
                  </button>

                  {isFitEnabled && (
                    <button
                      type="button"
                      className={styles.findMySizeButton}
                      onClick={() =>
                        setPreviewPopupTab((prev) =>
                          prev === "fit" ? null : "fit",
                        )
                      }
                    >
                      Find my size
                    </button>
                  )}

                  {isFitEnabled && previewReturningShopper && (
                    <span className={styles.returningBadge}>
                      Your size: {recommendation.size}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {previewPopupTab && (
              <div
                style={{
                  marginTop: 12,
                  border: "1px solid #e2e4e8",
                  borderRadius: 10,
                  padding: 12,
                  backgroundColor: "#ffffff",
                  fontFamily: guide.fontFamily || "inherit",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    marginBottom: 8,
                  }}
                >
                  <strong style={{ fontSize: 12, color: "#141414" }}>
                    {previewPopupTab === "chart"
                      ? guide.buttonLabel || "Size guide"
                      : "Find my size"}
                  </strong>
                  <button
                    type="button"
                    onClick={() => setPreviewPopupTab(null)}
                    aria-label="Close preview"
                    style={{
                      background: "none",
                      border: "none",
                      fontSize: 15,
                      color: "#6d7175",
                      cursor: "pointer",
                      padding: 0,
                      lineHeight: 1,
                    }}
                  >
                    ×
                  </button>
                </div>

                {previewPopupTab === "chart" ? (
                  <div style={{ overflowX: "auto" }}>
                    <table
                      style={{
                        width: "100%",
                        borderCollapse: "collapse",
                        fontSize: 11,
                      }}
                    >
                      <thead>
                        <tr>
                          <th
                            style={{
                              textAlign: "left",
                              padding: "4px 6px",
                              borderBottom: "1px solid #eceef1",
                              color: "#6d7175",
                            }}
                          >
                            Size
                          </th>
                          {chartMeasurements.slice(0, 3).map((col) => (
                            <th
                              key={col}
                              style={{
                                textAlign: "left",
                                padding: "4px 6px",
                                borderBottom: "1px solid #eceef1",
                                color: "#6d7175",
                              }}
                            >
                              {col} ({unitSuffix})
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {(guide.rows || []).slice(0, 5).map((row) => (
                          <tr key={row.id}>
                            <td
                              style={{
                                padding: "4px 6px",
                                borderBottom: "1px solid #f3f4f6",
                                fontWeight: 600,
                              }}
                            >
                              {row.size}
                            </td>
                            {chartMeasurements.slice(0, 3).map((col) => (
                              <td
                                key={col}
                                style={{
                                  padding: "4px 6px",
                                  borderBottom: "1px solid #f3f4f6",
                                }}
                              >
                                {row.values?.[col] ?? "-"}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div style={{ fontSize: 12, color: "#141414" }}>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                        padding: "8px 10px",
                        borderRadius: 8,
                        backgroundColor: "#f8f9fa",
                      }}
                    >
                      <span
                        style={{
                          minWidth: 28,
                          height: 28,
                          borderRadius: 6,
                          backgroundColor: guide.primaryColor || "#2563EB",
                          color: "#ffffff",
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontWeight: 700,
                        }}
                      >
                        {recommendation.size}
                      </span>
                      <div>
                        <div style={{ fontWeight: 600 }}>
                          Recommended size: {recommendation.size}
                        </div>
                        <div style={{ fontSize: 11, color: "#6d7175" }}>
                          {recommendation.note}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          <p className={styles.previewFootnote}>
            This is what shoppers see. Nothing publishes until you click
            Publish.
          </p>
        </aside>
      </main>
    </div>
  );
}

export const headers = (headersArgs) => {
  return boundary.headers(headersArgs);
};
