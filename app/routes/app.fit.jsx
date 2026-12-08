import { useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { useAppBridge } from "@shopify/app-bridge-react";
import { boundary } from "@shopify/shopify-app-react-router/server";
import { authenticate } from "../shopify.server";
import styles from "../styles/fit.module.css";

const WIZARD_STEPS = [
  { number: 1, label: "Products" },
  { number: 2, label: "Chart" },
  { number: 3, label: "Display" },
  { number: 4, label: "Fit" },
];

const INITIAL_BRANDS = [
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

const AGE_RANGES = ["18 to 24", "25 to 34", "35 to 44", "45 to 54", "55+"];

export const loader = async ({ request }) => {
  await authenticate.admin(request);
  return null;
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

function computeMeasurementRecommendation(chestRaw) {
  const chest = Number.parseFloat(chestRaw);
  if (Number.isNaN(chest) || chest <= 91) {
    return {
      size: "XS",
      confidence: "High confidence",
      note: "Fits XS (86 to 91 cm chest).",
    };
  }
  if (chest <= 96) {
    return {
      size: "S",
      confidence: "High confidence",
      note: "Fits S (91 to 96 cm chest). Choose M for a relaxed fit.",
    };
  }
  if (chest <= 101) {
    return {
      size: "M",
      confidence: "High confidence",
      note: "Between M and L. Choose L for a relaxed fit.",
    };
  }
  if (chest <= 106) {
    return {
      size: "L",
      confidence: "High confidence",
      note: "Fits L (101 to 106 cm chest). Choose XL for a relaxed fit.",
    };
  }
  return {
    size: "XL",
    confidence: "High confidence",
    note: "Fits XL (106 to 112 cm chest).",
  };
}

function computeQuickFitRecommendation(heightRaw, weightRaw, bodyShape, fitPref) {
  const height = Number.parseFloat(heightRaw) || 165;
  const weight = Number.parseFloat(weightRaw) || 62;
  let score = (weight - 50) / 10 + (height - 160) / 18;
  if (bodyShape === "Broad") score += 0.6;
  if (bodyShape === "Slim") score -= 0.5;
  if (fitPref === "Loose") score += 0.5;
  if (fitPref === "Snug") score -= 0.5;

  let size = "M";
  if (score < 0.7) size = "XS";
  else if (score < 1.3) size = "S";
  else if (score < 2.2) size = "M";
  else if (score < 3.0) size = "L";
  else size = "XL";

  return {
    size,
    confidence: "Medium confidence",
    note: "Based on your height, weight and body shape. Between M and L.",
  };
}

export default function FitPage() {
  const navigate = useNavigate();
  const shopify = useAppBridge();

  const [isFitEnabled, setIsFitEnabled] = useState(true);

  // Measurements method
  const [measurementsEnabled, setMeasurementsEnabled] = useState(true);
  const [askChest, setAskChest] = useState(true);
  const [askWaist, setAskWaist] = useState(true);
  const [askLength, setAskLength] = useState(false);

  // Quick fit method
  const [quickFitEnabled, setQuickFitEnabled] = useState(true);
  const [showAge, setShowAge] = useState(true);
  const [showBodyShape, setShowBodyShape] = useState(true);
  const [showFitPref, setShowFitPref] = useState(true);

  // Compare with a brand
  const [brandCompareEnabled, setBrandCompareEnabled] = useState(true);
  const [brandSearch, setBrandSearch] = useState("");
  const [brands, setBrands] = useState(INITIAL_BRANDS);
  const [draggedBrandId, setDraggedBrandId] = useState(null);

  // Remember shopper's size
  const [rememberEnabled, setRememberEnabled] = useState(true);
  const [rememberDuration, setRememberDuration] = useState("90 days");
  const [saveToAccounts, setSaveToAccounts] = useState(true);
  const [saveTickedByDefault, setSaveTickedByDefault] = useState(false);

  // "Try it as a shopper would" interactive state
  const [tryTab, setTryTab] = useState("measurements");
  const [chestInput, setChestInput] = useState("98");
  const [waistInput, setWaistInput] = useState("84");
  const [lengthInput, setLengthInput] = useState("");

  const [heightInput, setHeightInput] = useState("165");
  const [weightInput, setWeightInput] = useState("62");
  const [ageInput, setAgeInput] = useState("25 to 34");
  const [bodyShapeInput, setBodyShapeInput] = useState("Regular");
  const [fitPreferenceInput, setFitPreferenceInput] = useState("Regular");

  const [selectedBrandName, setSelectedBrandName] = useState("Zara");
  const [selectedBrandSize, setSelectedBrandSize] = useState("M");

  const [saveMySizeChecked, setSaveMySizeChecked] = useState(true);
  const [recommendation, setRecommendation] = useState({
    size: "M",
    confidence: "High confidence",
    note: "Between M and L. Choose L for a relaxed fit.",
  });

  // Live preview controls
  const [previewDevice, setPreviewDevice] = useState("desktop");
  const [previewReturningShopper, setPreviewReturningShopper] = useState(false);

  const selectedBrands = useMemo(
    () => brands.filter((brand) => brand.selected),
    [brands],
  );

  const filteredBrands = useMemo(() => {
    const query = brandSearch.trim().toLowerCase();
    if (!query) return brands;
    return brands.filter((brand) => brand.name.toLowerCase().includes(query));
  }, [brands, brandSearch]);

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

  const handleSwitchTryTab = (nextTab) => {
    setTryTab(nextTab);
    if (nextTab === "measurements") {
      setRecommendation(computeMeasurementRecommendation(chestInput));
    } else if (nextTab === "quickFit") {
      setRecommendation(
        computeQuickFitRecommendation(
          heightInput,
          weightInput,
          bodyShapeInput,
          fitPreferenceInput,
        ),
      );
    } else {
      setRecommendation({
        size: selectedBrandSize,
        confidence: "High confidence",
        note: `Matched from ${selectedBrandName} size ${selectedBrandSize} on Tops.`,
      });
    }
  };

  const handleRecommendClick = () => {
    if (tryTab === "measurements") {
      setRecommendation(computeMeasurementRecommendation(chestInput));
    } else if (tryTab === "quickFit") {
      setRecommendation(
        computeQuickFitRecommendation(
          heightInput,
          weightInput,
          bodyShapeInput,
          fitPreferenceInput,
        ),
      );
    } else {
      setRecommendation({
        size: selectedBrandSize,
        confidence: "High confidence",
        note: `Matched from ${selectedBrandName} size ${selectedBrandSize} on Tops.`,
      });
    }
  };

  const handlePublish = () => {
    shopify?.toast?.show("Size guide published");
  };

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
                    <label className={styles.checkboxLabel}>
                      <input
                        type="checkbox"
                        className={styles.checkboxInput}
                        checked={askChest}
                        onChange={(event) => setAskChest(event.target.checked)}
                      />
                      <span>Chest</span>
                    </label>
                    <label className={styles.checkboxLabel}>
                      <input
                        type="checkbox"
                        className={styles.checkboxInput}
                        checked={askWaist}
                        onChange={(event) => setAskWaist(event.target.checked)}
                      />
                      <span>Waist</span>
                      <span className={styles.optionalTag}>optional</span>
                    </label>
                    <label className={styles.checkboxLabel}>
                      <input
                        type="checkbox"
                        className={styles.checkboxInput}
                        checked={askLength}
                        onChange={(event) => setAskLength(event.target.checked)}
                      />
                      <span>Length</span>
                    </label>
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
                    <label className={styles.checkboxLabel}>
                      <input
                        type="checkbox"
                        className={styles.checkboxInput}
                        checked={showAge}
                        onChange={(event) => setShowAge(event.target.checked)}
                      />
                      <span>Age</span>
                    </label>
                    <label className={styles.checkboxLabel}>
                      <input
                        type="checkbox"
                        className={styles.checkboxInput}
                        checked={showBodyShape}
                        onChange={(event) =>
                          setShowBodyShape(event.target.checked)
                        }
                      />
                      <span>Body shape</span>
                    </label>
                    <label className={styles.checkboxLabel}>
                      <input
                        type="checkbox"
                        className={styles.checkboxInput}
                        checked={showFitPref}
                        onChange={(event) =>
                          setShowFitPref(event.target.checked)
                        }
                      />
                      <span>Fit preference</span>
                    </label>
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
                      {selectedBrands.length} selected · drag to reorder
                    </span>
                  </div>

                  <div className={styles.brandSearchWrap}>
                    <span className={styles.brandSearchIcon}>
                      <SearchIcon />
                    </span>
                    <input
                      type="search"
                      className={styles.brandSearchInput}
                      placeholder="Search 120+ brands"
                      aria-label="Search 120+ brands"
                      value={brandSearch}
                      onChange={(event) => setBrandSearch(event.target.value)}
                    />
                  </div>

                  <div className={styles.brandGridBox}>
                    {filteredBrands.map((brand) => (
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
                      </div>
                    ))}
                  </div>

                  <div className={styles.productTypeRow}>
                    <span>Product type</span>
                    <span className={styles.productTypeValue}>
                      Tops (from your Apparel chart)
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
                      {["30 days", "90 days", "1 year"].map((dur) => (
                        <button
                          key={dur}
                          type="button"
                          className={`${styles.segmentedButton} ${
                            rememberDuration === dur
                              ? styles.segmentedButtonActive
                              : ""
                          }`}
                          onClick={() => setRememberDuration(dur)}
                        >
                          {dur}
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
                      onClick={() => setSaveTickedByDefault((prev) => !prev)}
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

          <div className={styles.usageRow}>
            <span>AI recommendations this month: 41 of 8,000</span>
            <button
              type="button"
              className={styles.seePlansLink}
              onClick={() => shopify?.toast?.show("Plans preview")}
            >
              See plans
            </button>
          </div>

          {/* Try it as a shopper would */}
          <div className={styles.tryItSection}>
            <h2 className={styles.tryItTitle}>Try it as a shopper would</h2>

            <div className={styles.tryTabs} role="tablist" aria-label="Recommendation simulator">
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
                <div>
                  <label htmlFor="sim-chest" className={styles.inputLabel}>
                    Chest
                  </label>
                  <div
                    className={`${styles.unitFieldWrap} ${
                      !askChest ? styles.unitFieldWrapDisabled : ""
                    }`}
                  >
                    <input
                      id="sim-chest"
                      type="text"
                      className={styles.unitInput}
                      disabled={!askChest}
                      placeholder={askChest ? "" : "Not asked"}
                      value={askChest ? chestInput : "Not asked"}
                      onChange={(event) => setChestInput(event.target.value)}
                    />
                    {askChest && <span className={styles.unitSuffix}>cm</span>}
                  </div>
                </div>

                <div>
                  <label htmlFor="sim-waist" className={styles.inputLabel}>
                    <span>Waist</span>
                    <span className={styles.optionalTag}>optional</span>
                  </label>
                  <div
                    className={`${styles.unitFieldWrap} ${
                      !askWaist ? styles.unitFieldWrapDisabled : ""
                    }`}
                  >
                    <input
                      id="sim-waist"
                      type="text"
                      className={styles.unitInput}
                      disabled={!askWaist}
                      value={askWaist ? waistInput : "Not asked"}
                      onChange={(event) => setWaistInput(event.target.value)}
                    />
                    {askWaist && <span className={styles.unitSuffix}>cm</span>}
                  </div>
                </div>

                <div>
                  <label htmlFor="sim-length" className={styles.inputLabel}>
                    Length
                  </label>
                  <div
                    className={`${styles.unitFieldWrap} ${
                      !askLength ? styles.unitFieldWrapDisabled : ""
                    }`}
                  >
                    <input
                      id="sim-length"
                      type="text"
                      className={styles.unitInput}
                      disabled={!askLength}
                      placeholder="Not asked"
                      value={askLength ? lengthInput : "Not asked"}
                      onChange={(event) => setLengthInput(event.target.value)}
                    />
                    {askLength && <span className={styles.unitSuffix}>cm</span>}
                  </div>
                </div>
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
                      disabled={!showAge}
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
                  {showBodyShape && (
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

                  {showFitPref && (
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
                    {["XS", "S", "M", "L", "XL"].map((size) => (
                      <option key={size} value={size}>
                        {size}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            <button
              type="button"
              className={styles.recommendFullButton}
              onClick={handleRecommendClick}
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
              onClick={() => navigate("/app/display")}
            >
              Back
            </button>
            <div className={styles.footerRight}>
              <span className={styles.footerStepMeta}>Step 4 of 4</span>
              <button
                type="button"
                className={styles.publishButton}
                onClick={handlePublish}
              >
                Publish size guide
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
                yourstore.com/products/heavy-boxy-tee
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
                <ShirtThumbIcon />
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

                <div className={styles.previewActionsStack}>
                  <button
                    type="button"
                    className={styles.sizeGuideOutlineButton}
                  >
                    <SizeTagIcon />
                    <span>Size guide</span>
                  </button>

                  {isFitEnabled && (
                    <button type="button" className={styles.findMySizeButton}>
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
