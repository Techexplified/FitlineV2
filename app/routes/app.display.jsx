import { useMemo, useState } from "react";
import { redirect, useFetcher, useLoaderData, useNavigate } from "react-router";
import { boundary } from "@shopify/shopify-app-react-router/server";
import prisma from "../db.server";
import { authenticate } from "../shopify.server";
import {
  FONT_OPTIONS,
  getDefaultDiagramUrl,
  getGoogleFontStylesheet,
  PLAN_CONFIG,
  recommendRowByMeasurements,
} from "../lib/fitline-constants";
import {
  getShopContext,
  getStoreLocales,
  getStoreProducts,
} from "../lib/shopify-data.server";
import {
  getGuideByIdOrDraft,
  getOrCreateShopSettings,
} from "../lib/guide-repository.server";
import styles from "../styles/display.module.css";

const WIZARD_STEPS = [
  { number: 1, label: "Products" },
  { number: 2, label: "Chart" },
  { number: 3, label: "Display" },
  { number: 4, label: "Fit" },
];

const PLACEMENT_OPTIONS = [
  {
    id: "popup",
    title: "Popup dialog",
    description:
      "A button opens the chart in a centered panel. The dependable default.",
  },
  {
    id: "inline",
    title: "Inline block",
    description: "The chart sits under the product details. Nothing to click.",
  },
  {
    id: "floating",
    title: "Floating tab",
    description:
      "A tab pinned to the page edge, reachable while scrolling.",
  },
];

export const loader = async ({ request }) => {
  const { admin, session } = await authenticate.admin(request);
  const url = new URL(request.url);
  const guideIdParam = url.searchParams.get("guideId");

  const [shopContext, storeLocales, catalog] = await Promise.all([
    getShopContext(admin, session.shop),
    getStoreLocales(admin),
    getStoreProducts(admin, 50),
  ]);

  const settings = await getOrCreateShopSettings(session.shop, shopContext);
  const guide = await getGuideByIdOrDraft(session.shop, guideIdParam, settings);
  const planLimits = PLAN_CONFIG[settings.plan] || PLAN_CONFIG.free;

  const matchedProduct =
    (guide.selectionMode === "specific" &&
      catalog.products.find((p) => guide.productIds.includes(p.id))) ||
    catalog.products[0] ||
    null;

  return {
    guide,
    planLimits,
    storeLocales,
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
  const { session } = await authenticate.admin(request);
  const formData = await request.formData();
  const guideId = String(formData.get("guideId") || "");

  if (guideId) {
    const rawPrimary = String(formData.get("primaryColor") || "#2563EB");
    const rawText = String(formData.get("textColor") || "#1E3A5F");
    await prisma.sizeGuide.updateMany({
      where: { id: guideId, shop: session.shop },
      data: {
        placement: String(formData.get("placement") || "popup"),
        buttonLabel: String(formData.get("buttonLabel") || "Size guide"),
        primaryColor: isValidHexColor(rawPrimary) ? rawPrimary : "#2563EB",
        textColor: isValidHexColor(rawText) ? rawText : "#1E3A5F",
        fontFamily: String(formData.get("fontFamily") || "inherit"),
        tableStyle: String(formData.get("tableStyle") || "plain"),
        corners: String(formData.get("corners") || "soft"),
        removeBranding: formData.get("removeBranding") === "true",
        customCss: String(formData.get("customCss") || ""),
        autoCountryUnits: formData.get("autoCountryUnits") === "true",
        autoTranslate: formData.get("autoTranslate") === "true",
      },
    });
  }

  return redirect(`/app/fit?guideId=${guideId}`);
};

function isValidHexColor(value) {
  return /^#[0-9a-fA-F]{6}$/.test(value);
}

function scopeCustomCss(rawCss, scopeSelector) {
  if (!rawCss.trim()) return "";
  return rawCss.replace(/([^{}@]+)\{/g, (match, selectorGroup) => {
    const scopedSelectors = selectorGroup
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean)
      .map((part) => `${scopeSelector} ${part}`)
      .join(", ");
    return scopedSelectors ? `${scopedSelectors} {` : match;
  });
}

function convertNumericString(raw, toUnit) {
  const factor = toUnit === "in" ? 1 / 2.54 : 2.54;
  return String(raw || "").replace(/\d+(\.\d+)?/g, (match) => {
    const num = Number.parseFloat(match);
    if (Number.isNaN(num)) return match;
    const converted = num * factor;
    return toUnit === "in"
      ? converted.toFixed(1).replace(/\.0$/, "")
      : String(Math.round(converted));
  });
}

function renderPlacementIcon(id) {
  switch (id) {
    case "popup":
      return (
        <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <rect
            x="2.5"
            y="3.5"
            width="15"
            height="13"
            rx="2"
            stroke="currentColor"
            strokeWidth="1.4"
          />
          <rect
            x="5.5"
            y="6.5"
            width="9"
            height="7"
            rx="1.2"
            fill="currentColor"
            fillOpacity="0.14"
            stroke="currentColor"
            strokeWidth="1.2"
          />
        </svg>
      );
    case "inline":
      return (
        <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <rect
            x="2.5"
            y="3.5"
            width="15"
            height="13"
            rx="2"
            stroke="currentColor"
            strokeWidth="1.4"
          />
          <path
            d="M5.5 7.5H14.5M5.5 10.5H14.5M5.5 13H10.5"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </svg>
      );
    case "floating":
      return (
        <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <rect
            x="2.5"
            y="3.5"
            width="15"
            height="13"
            rx="2"
            stroke="currentColor"
            strokeWidth="1.4"
          />
          <rect x="14.5" y="7" width="3" height="6" rx="1" fill="currentColor" />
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

function ChevronDownIcon() {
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

function ChevronRightIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M6.25 4.5L9.75 8L6.25 11.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ShirtThumbIcon() {
  return (
    <svg width="36" height="36" viewBox="0 0 48 48" fill="none" aria-hidden="true">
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

export default function DisplayPage() {
  const loaderData = useLoaderData();
  const navigate = useNavigate();
  const fetcher = useFetcher();

  const guide = loaderData.guide;

  const [placement, setPlacement] = useState(guide.placement || "popup");
  const [buttonLabel, setButtonLabel] = useState(
    guide.buttonLabel || "Size guide",
  );

  const [isStyleOpen, setIsStyleOpen] = useState(true);
  const [primaryColor, setPrimaryColor] = useState(
    guide.primaryColor || "#2563EB",
  );
  const [textColor, setTextColor] = useState(guide.textColor || "#1E3A5F");
  const [fontFamily, setFontFamily] = useState(guide.fontFamily || "inherit");
  const [tableStyle, setTableStyle] = useState(guide.tableStyle || "plain");
  const [corners, setCorners] = useState(guide.corners || "soft");
  const [removeBranding, setRemoveBranding] = useState(
    Boolean(guide.removeBranding),
  );
  const [isCustomCssOpen, setIsCustomCssOpen] = useState(
    Boolean(guide.customCss),
  );
  const [customCss, setCustomCss] = useState(guide.customCss || "");

  const [isLangOpen, setIsLangOpen] = useState(true);
  const [autoCountryUnits, setAutoCountryUnits] = useState(
    Boolean(guide.autoCountryUnits),
  );
  const [autoTranslate, setAutoTranslate] = useState(
    Boolean(guide.autoTranslate),
  );

  const [previewDevice, setPreviewDevice] = useState("desktop");
  const [previewTab, setPreviewTab] = useState("chart");
  const baseUnit = guide.unit === "inches" ? "in" : "cm";
  const [previewUnit, setPreviewUnit] = useState(baseUnit);
  const previewCols = useMemo(
    () => (guide.measurements || ["Chest", "Waist"]).slice(0, 2),
    [guide.measurements],
  );
  const [previewMeasureInputs, setPreviewMeasureInputs] = useState(() => {
    const initial = {};
    (guide.measurements || ["Chest", "Waist"]).slice(0, 2).forEach((col) => {
      initial[col] = "";
    });
    return initial;
  });
  const [previewRecoSize, setPreviewRecoSize] = useState("");

  const resolvedPrimaryColor = isValidHexColor(primaryColor)
    ? primaryColor
    : "#2563EB";
  const resolvedTextColor = isValidHexColor(textColor)
    ? textColor
    : "#1E3A5F";

  const buttonRadius =
    corners === "sharp" ? "2px" : corners === "round" ? "9999px" : "7px";
  const panelRadius =
    corners === "sharp" ? "2px" : corners === "round" ? "16px" : "10px";

  const scopedPreviewCss = useMemo(
    () => scopeCustomCss(customCss, "#fitline-widget-preview"),
    [customCss],
  );
  const googleFontHref = useMemo(
    () => getGoogleFontStylesheet(fontFamily),
    [fontFamily],
  );

  const isSaving = fetcher.state !== "idle";

  const handleContinue = () => {
    fetcher.submit(
      {
        guideId: guide.id,
        placement,
        buttonLabel,
        primaryColor,
        textColor,
        fontFamily,
        tableStyle,
        corners,
        removeBranding: String(removeBranding),
        customCss,
        autoCountryUnits: String(autoCountryUnits),
        autoTranslate: String(autoTranslate),
      },
      { method: "POST" },
    );
  };

  return (
    <div className={styles.page}>
      <nav className={styles.stepperBar} aria-label="Setup steps">
        <ol className={styles.stepperList}>
          {WIZARD_STEPS.map((step) => {
            const isCompleted = step.number < 3;
            const isActive = step.number === 3;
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
        <section aria-labelledby="display-heading">
          <p className={styles.stepCounter}>Step 3 of 4</p>
          <h1 id="display-heading" className={styles.heading}>
            Choose how it shows
          </h1>
          <p className={styles.subheading}>
            Set where the guide appears on the product page. The preview updates
            as you choose.
          </p>

          <p className={styles.sectionOverline}>PLACEMENT</p>
          <div
            className={styles.placementList}
            role="radiogroup"
            aria-label="Size guide placement"
          >
            {PLACEMENT_OPTIONS.map((option) => {
              const isSelected = placement === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  className={`${styles.placementCard} ${
                    isSelected ? styles.placementCardSelected : ""
                  }`}
                  onClick={() => setPlacement(option.id)}
                >
                  <span className={styles.placementCardLeft}>
                    <span className={styles.placementIconBox}>
                      {renderPlacementIcon(option.id)}
                    </span>
                    <span>
                      <span
                        className={styles.placementTitle}
                        style={{ display: "block" }}
                      >
                        {option.title}
                      </span>
                      <span
                        className={styles.placementDescription}
                        style={{ display: "block" }}
                      >
                        {option.description}
                      </span>
                    </span>
                  </span>
                  {isSelected && (
                    <span className={styles.placementCheck}>
                      <CheckIcon />
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className={styles.fieldBlock}>
            <label htmlFor="button-label-input" className={styles.fieldLabel}>
              Button label
            </label>
            <input
              id="button-label-input"
              type="text"
              className={styles.textInput}
              value={buttonLabel}
              onChange={(event) => setButtonLabel(event.target.value)}
            />
            <p className={styles.fieldHelper}>
              On phones the chart opens as a full width sheet. Try the mobile
              toggle in the preview.
            </p>
          </div>

          {/* Style (optional) */}
          <div className={styles.accordionCard}>
            <button
              type="button"
              className={styles.accordionHeader}
              aria-expanded={isStyleOpen}
              onClick={() => setIsStyleOpen((prev) => !prev)}
            >
              <span className={styles.accordionTitleWrap}>
                <span className={styles.accordionTitle}>Style</span>
                <span className={styles.accordionOptional}>(optional)</span>
              </span>
              <ChevronDownIcon />
            </button>

            {isStyleOpen && (
              <div className={styles.accordionBody}>
                <div className={styles.styleGrid}>
                  <div>
                    <label
                      htmlFor="primary-color-hex"
                      className={styles.subFieldLabel}
                    >
                      Primary colour
                    </label>
                    <div className={styles.colorInputBox}>
                      <input
                        type="color"
                        aria-label="Pick primary colour"
                        className={styles.colorPickerNative}
                        value={resolvedPrimaryColor}
                        onChange={(event) =>
                          setPrimaryColor(event.target.value.toUpperCase())
                        }
                      />
                      <input
                        id="primary-color-hex"
                        type="text"
                        className={styles.colorHexInput}
                        value={primaryColor}
                        onChange={(event) =>
                          setPrimaryColor(event.target.value)
                        }
                      />
                    </div>
                    <p className={styles.subFieldHint}>
                      Buttons, active tab and highlights
                    </p>
                  </div>

                  <div>
                    <label
                      htmlFor="text-color-hex"
                      className={styles.subFieldLabel}
                    >
                      Text colour
                    </label>
                    <div className={styles.colorInputBox}>
                      <input
                        type="color"
                        aria-label="Pick text colour"
                        className={styles.colorPickerNative}
                        value={resolvedTextColor}
                        onChange={(event) =>
                          setTextColor(event.target.value.toUpperCase())
                        }
                      />
                      <input
                        id="text-color-hex"
                        type="text"
                        className={styles.colorHexInput}
                        value={textColor}
                        onChange={(event) => setTextColor(event.target.value)}
                      />
                    </div>
                    <p className={styles.subFieldHint}>
                      Headings and chart text
                    </p>
                  </div>

                  <div>
                    <label
                      htmlFor="font-family-select"
                      className={styles.subFieldLabel}
                    >
                      Font
                    </label>
                    <select
                      id="font-family-select"
                      className={styles.selectInput}
                      value={fontFamily}
                      onChange={(event) => setFontFamily(event.target.value)}
                    >
                      {FONT_OPTIONS.map((font) => (
                        <option key={font.label} value={font.value}>
                          {font.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <span className={styles.subFieldLabel}>Table style</span>
                    <div
                      className={styles.segmentedControl}
                      role="group"
                      aria-label="Table style"
                    >
                      {["plain", "striped", "bordered"].map((styleKey) => (
                        <button
                          key={styleKey}
                          type="button"
                          className={`${styles.segmentedButton} ${
                            tableStyle === styleKey
                              ? styles.segmentedButtonActive
                              : ""
                          }`}
                          onClick={() => setTableStyle(styleKey)}
                        >
                          {styleKey.charAt(0).toUpperCase() + styleKey.slice(1)}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className={styles.subFieldLabel}>Corners</span>
                    <div
                      className={styles.segmentedControl}
                      role="group"
                      aria-label="Corners"
                    >
                      {["sharp", "soft", "round"].map((cornerKey) => (
                        <button
                          key={cornerKey}
                          type="button"
                          className={`${styles.segmentedButton} ${
                            corners === cornerKey
                              ? styles.segmentedButtonActive
                              : ""
                          }`}
                          onClick={() => setCorners(cornerKey)}
                        >
                          {cornerKey.charAt(0).toUpperCase() +
                            cornerKey.slice(1)}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className={styles.subFieldLabel}>Branding</span>
                    <label className={styles.brandingCheckLabel}>
                      <input
                        type="checkbox"
                        className={styles.brandingCheckbox}
                        checked={removeBranding}
                        onChange={(event) =>
                          setRemoveBranding(event.target.checked)
                        }
                      />
                      <span>Remove &quot;Powered by Fitline&quot;</span>
                    </label>
                  </div>
                </div>

                <div className={styles.customCssSection}>
                  <button
                    type="button"
                    className={styles.customCssToggle}
                    aria-expanded={isCustomCssOpen}
                    onClick={() => setIsCustomCssOpen((prev) => !prev)}
                  >
                    <span>Custom CSS</span>
                    {isCustomCssOpen ? <ChevronDownIcon /> : <ChevronRightIcon />}
                  </button>
                  {isCustomCssOpen && (
                    <textarea
                      aria-label="Custom CSS"
                      className={styles.customCssTextarea}
                      placeholder={
                        ".fitline-table th { background: #f2f2f2; font-size: 16px; }"
                      }
                      value={customCss}
                      onChange={(event) => setCustomCss(event.target.value)}
                    />
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Language and units (optional) */}
          <div className={styles.accordionCard}>
            <button
              type="button"
              className={styles.accordionHeader}
              aria-expanded={isLangOpen}
              onClick={() => setIsLangOpen((prev) => !prev)}
            >
              <span className={styles.accordionTitleWrap}>
                <span className={styles.accordionTitle}>
                  Language and units
                </span>
                <span className={styles.accordionOptional}>(optional)</span>
              </span>
              <ChevronDownIcon />
            </button>

            {isLangOpen && (
              <div className={styles.accordionBody}>
                <div className={styles.toggleRow}>
                  <div className={styles.toggleRowText}>
                    <p className={styles.toggleRowTitle}>
                      Show cm or inches based on the shopper&apos;s country
                    </p>
                    <p className={styles.toggleRowSubtitle}>
                      US shoppers see inches, everyone else sees cm. Shoppers
                      can still switch.
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={autoCountryUnits}
                    aria-label="Show cm or inches based on the shopper's country"
                    className={`${styles.switchButton} ${
                      autoCountryUnits ? styles.switchButtonOn : ""
                    }`}
                    onClick={() => setAutoCountryUnits((prev) => !prev)}
                  >
                    <span
                      className={`${styles.switchThumb} ${
                        autoCountryUnits ? styles.switchThumbOn : ""
                      }`}
                    />
                  </button>
                </div>

                <div className={styles.toggleRow}>
                  <div className={styles.toggleRowText}>
                    <p className={styles.toggleRowTitle}>
                      Translate the guide into your store languages
                    </p>
                    <p className={styles.toggleRowSubtitle}>
                      Fitline uses the languages already set up in your Shopify
                      store. Translations update on their own when you edit the
                      chart.
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={autoTranslate}
                    aria-label="Translate the guide into your store languages"
                    className={`${styles.switchButton} ${
                      autoTranslate ? styles.switchButtonOn : ""
                    }`}
                    onClick={() => setAutoTranslate((prev) => !prev)}
                  >
                    <span
                      className={`${styles.switchThumb} ${
                        autoTranslate ? styles.switchThumbOn : ""
                      }`}
                    />
                  </button>
                </div>

                {autoTranslate && (
                  <div className={styles.languageListBox}>
                    {loaderData.storeLocales.map((loc) => (
                      <div key={loc.locale} className={styles.languageRow}>
                        <div className={styles.languageLeft}>
                          <span className={styles.languageName}>{loc.name}</span>
                          {loc.primary && (
                            <span className={styles.languageNote}>
                              Your store&apos;s main language
                            </span>
                          )}
                        </div>
                        <span className={styles.languageStatusPill}>
                          {loc.primary
                            ? "Main language"
                            : loc.published
                              ? "✓ Translated"
                              : "Draft locale"}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className={styles.leftDivider} />

          <div className={styles.footerRow}>
            <button
              type="button"
              className={styles.backButton}
              onClick={() => navigate(`/app/build-chart?guideId=${guide.id}`)}
            >
              Back
            </button>
            <div className={styles.footerRight}>
              <span className={styles.footerStepMeta}>Step 3 of 4</span>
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
            style={{ fontFamily }}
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
                {placement === "popup" && (
                  <button
                    type="button"
                    className={styles.triggerButton}
                    style={{
                      backgroundColor: resolvedPrimaryColor,
                      borderRadius: buttonRadius,
                    }}
                    onClick={() => setPreviewTab("chart")}
                  >
                    <SizeTagIcon />
                    <span>{buttonLabel || "Size guide"}</span>
                  </button>
                )}
              </div>
            </div>

            {placement === "floating" && (
              <div
                className={styles.floatingEdgeTab}
                style={{ backgroundColor: resolvedPrimaryColor }}
              >
                {buttonLabel || "Size guide"}
              </div>
            )}

            <div
              id="fitline-widget-preview"
              className={`fitline-widget fitline-guide ${styles.previewGuidePanel}`}
              style={{
                borderRadius: panelRadius,
                color: resolvedTextColor,
                fontFamily: fontFamily || "inherit",
              }}
            >
              {googleFontHref && (
                <link rel="stylesheet" href={googleFontHref} />
              )}
              {scopedPreviewCss && <style>{scopedPreviewCss}</style>}
              <div className={styles.previewPopupHeader}>
                <p
                  className={styles.previewPopupTitle}
                  style={{ color: resolvedTextColor }}
                >
                  {buttonLabel || "Size guide"}
                </p>
                {placement !== "inline" && (
                  <span aria-hidden="true" style={{ color: "#6d7175" }}>
                    ×
                  </span>
                )}
              </div>

              <div className={styles.previewTabs}>
                {[
                  { id: "chart", label: "Size chart" },
                  { id: "measure", label: "How to measure" },
                  { id: "fit", label: "Find my size" },
                ].map((tab) => {
                  const isActive = previewTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      className={styles.previewTab}
                      style={{
                        color: isActive ? resolvedPrimaryColor : "#6d7175",
                        fontWeight: isActive ? 600 : 500,
                        borderBottomColor: isActive
                          ? resolvedPrimaryColor
                          : "transparent",
                      }}
                      onClick={() => setPreviewTab(tab.id)}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {previewTab === "chart" && (
                <>
                  {guide.imagePlacement === "Above size chart" && (
                    <div className={styles.previewHowToBox} style={{ marginBottom: 10 }}>
                      <img
                        src={guide.imageUrl || getDefaultDiagramUrl(guide.templateId)}
                        alt="How to measure"
                        style={{ maxWidth: "100%", maxHeight: 110, borderRadius: 6 }}
                      />
                    </div>
                  )}
                  <div className={styles.previewControlsRow}>
                    <div className={styles.previewUnitToggle}>
                      {["cm", "in"].map((unitOption) => {
                        const isActive = previewUnit === unitOption;
                        return (
                          <button
                            key={unitOption}
                            type="button"
                            className={styles.previewUnitButton}
                            style={{
                              backgroundColor: isActive
                                ? resolvedPrimaryColor
                                : "transparent",
                              color: isActive ? "#ffffff" : "#6d7175",
                            }}
                            onClick={() => setPreviewUnit(unitOption)}
                          >
                            {unitOption}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className={styles.previewTableWrap}>
                    <table
                      className={`fitline-table ${styles.previewTable} ${
                        tableStyle === "striped"
                          ? styles.previewTableStriped
                          : ""
                      } ${
                        tableStyle === "bordered"
                          ? styles.previewTableBordered
                          : ""
                      }`}
                    >
                      <thead>
                        <tr>
                          <th style={{ color: resolvedTextColor }}>Size</th>
                          {guide.measurements.map((col) => (
                            <th key={col} style={{ color: resolvedTextColor }}>
                              {col}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {guide.rows.map((row) => (
                          <tr key={row.id}>
                            <td style={{ color: resolvedTextColor }}>
                              {row.size}
                            </td>
                            {guide.measurements.map((col) => {
                              const rawVal = row.values[col] ?? "-";
                              const val =
                                previewUnit === baseUnit
                                  ? rawVal
                                  : convertNumericString(rawVal, previewUnit);
                              return (
                                <td
                                  key={col}
                                  style={{ color: resolvedTextColor }}
                                >
                                  {val}
                                </td>
                              );
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {guide.imagePlacement === "Below size chart" && (
                    <div className={styles.previewHowToBox} style={{ marginTop: 10 }}>
                      <img
                        src={guide.imageUrl || getDefaultDiagramUrl(guide.templateId)}
                        alt="How to measure"
                        style={{ maxWidth: "100%", maxHeight: 110, borderRadius: 6 }}
                      />
                    </div>
                  )}
                </>
              )}

              {previewTab === "measure" && (
                <div className={styles.previewHowToBox}>
                  <img
                    src={guide.imageUrl || getDefaultDiagramUrl(guide.templateId)}
                    alt="How to measure"
                    style={{
                      maxWidth: "100%",
                      maxHeight: 120,
                      borderRadius: 6,
                      marginBottom: 8,
                    }}
                  />
                  <div>{guide.imageCaption || "How to measure guide preview"}</div>
                </div>
              )}

              {previewTab === "fit" && (
                <div style={{ padding: "8px 0 4px", textAlign: "left" }}>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns:
                        previewCols.length > 1 ? "1fr 1fr" : "1fr",
                      gap: 8,
                    }}
                  >
                    {previewCols.map((col) => (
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
                          {col} ({previewUnit})
                        </span>
                        <input
                          type="text"
                          placeholder="e.g. 96"
                          value={previewMeasureInputs[col] ?? ""}
                          onChange={(event) => {
                            const nextVal = event.target.value;
                            setPreviewMeasureInputs((prev) => ({
                              ...prev,
                              [col]: nextVal,
                            }));
                            setPreviewRecoSize("");
                          }}
                          style={{
                            border: "1px solid #d4d7dc",
                            borderRadius: 6,
                            padding: "6px 8px",
                            fontSize: 12,
                            color: resolvedTextColor,
                            backgroundColor: "#ffffff",
                          }}
                        />
                      </label>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      const matched = recommendRowByMeasurements(
                        guide.rows,
                        previewCols,
                        previewMeasureInputs,
                        (raw) =>
                          previewUnit === baseUnit
                            ? raw
                            : convertNumericString(raw, previewUnit),
                      );
                      setPreviewRecoSize(
                        matched ||
                          guide.rows?.[Math.floor((guide.rows?.length || 1) / 2)]
                            ?.size ||
                          "M",
                      );
                    }}
                    style={{
                      marginTop: 10,
                      width: "100%",
                      border: "none",
                      borderRadius: buttonRadius,
                      backgroundColor: resolvedPrimaryColor,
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

                  {previewRecoSize && (
                    <div
                      style={{
                        marginTop: 10,
                        padding: "8px 10px",
                        borderRadius: 8,
                        border: "1px solid #e2e4e8",
                        backgroundColor: "#f8f9fa",
                        fontSize: 12,
                        color: resolvedTextColor,
                      }}
                    >
                      Recommended size: <strong>{previewRecoSize}</strong>
                    </div>
                  )}
                </div>
              )}

              {!removeBranding && (
                <p className={styles.poweredBy}>Powered by Fitline</p>
              )}
            </div>
          </div>

          <p className={styles.previewFootnote}>
            This is what shoppers see. Nothing publishes until the final step.
          </p>
        </aside>
      </main>
    </div>
  );
}

export const headers = (headersArgs) => {
  return boundary.headers(headersArgs);
};
