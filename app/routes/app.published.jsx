import { useLoaderData, useNavigate } from "react-router";
import { boundary } from "@shopify/shopify-app-react-router/server";
import { authenticate } from "../shopify.server";
import {
  getShopContext,
  getStoreLocales,
  getStoreProducts,
} from "../lib/shopify-data.server";
import {
  getGuideByIdOrDraft,
  getOrCreateShopSettings,
} from "../lib/guide-repository.server";
import styles from "../styles/published.module.css";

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

  const matchedProduct =
    (guide.selectionMode === "specific" &&
      catalog.products.find((p) => guide.productIds.includes(p.id))) ||
    catalog.products[0] ||
    null;

  const storeProductUrl = matchedProduct
    ? `${shopContext.storefrontUrl}/products/${matchedProduct.handle}`
    : shopContext.storefrontUrl;

  const productsPrimary =
    guide.selectionMode === "all" ? "All products" : "Specific products";
  const productsSecondary =
    guide.selectionMode === "all"
      ? `${catalog.totalCount} product${catalog.totalCount === 1 ? "" : "s"} in catalog`
      : `${guide.productIds.length} product${guide.productIds.length === 1 ? "" : "s"} selected`;

  const intlPart =
    guide.intlSystems?.length > 0
      ? ` · ${guide.intlSystems.join(", ")} sizes`
      : "";
  const chartSecondary = `${guide.rows.length} size${guide.rows.length === 1 ? "" : "s"} · ${guide.measurements.length} measurement${guide.measurements.length === 1 ? "" : "s"}${intlPart}`;

  const placementMap = {
    popup: "Popup dialog",
    inline: "Inline block",
    floating: "Floating tab",
  };

  const isDefaultStyle =
    guide.primaryColor === "#2563EB" &&
    guide.textColor === "#1E3A5F" &&
    guide.tableStyle === "plain" &&
    guide.corners === "soft" &&
    (guide.fontFamily || "inherit") === "inherit" &&
    !String(guide.customCss || "").trim();

  const activeMethods = [];
  if (guide.measurementsEnabled) activeMethods.push("Measurements");
  if (guide.quickFitEnabled) activeMethods.push("Quick fit");
  if (guide.brandCompareEnabled) activeMethods.push("Compare with a brand");

  const languageNames = guide.autoTranslate
    ? storeLocales.map((l) => l.name).join(", ")
    : storeLocales.find((l) => l.primary)?.name || "English";

  const summaryRows = [
    {
      label: "PRODUCTS",
      primary: productsPrimary,
      secondary: productsSecondary,
    },
    {
      label: "CHART",
      primary: guide.title,
      secondary: chartSecondary,
    },
    {
      label: "IMAGES",
      primary: guide.imageUrl ? "1 custom image" : "1 diagram",
      secondary: guide.imagePlacement || "How to measure tab",
    },
    {
      label: "DISPLAY",
      primary: placementMap[guide.placement] || "Popup dialog",
      secondary: `Button label: ${guide.buttonLabel || "Size guide"}`,
    },
    {
      label: "STYLE",
      primary: isDefaultStyle ? "Theme default" : "Custom styled",
      secondary: guide.removeBranding
        ? "Fitline branding hidden"
        : "Powered by Fitline shown",
    },
    {
      label: "LANGUAGES",
      primary: languageNames,
      secondary: `Units by shopper country: ${guide.autoCountryUnits ? "On" : "Off"}`,
    },
    {
      label: "SIZE FINDER",
      primary: guide.fitEnabled && activeMethods.length > 0 ? "On" : "Off",
      secondary:
        guide.fitEnabled && activeMethods.length > 0
          ? activeMethods.join(", ")
          : "Disabled on storefront",
    },
  ];

  return {
    summaryRows,
    storeProductUrl,
  };
};

function LargeCheckIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M5.5 12.5L9.8 16.8L18.5 7.5"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function PublishedPage() {
  const loaderData = useLoaderData();
  const navigate = useNavigate();

  const handleViewOnStore = () => {
    window.open(loaderData.storeProductUrl, "_blank", "noopener,noreferrer");
  };

  const handleGoToDashboard = () => {
    navigate("/app/dashboard");
  };

  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <div className={styles.checkCircle} aria-hidden="true">
          <LargeCheckIcon />
        </div>

        <p className={styles.overline}>PUBLISHED</p>
        <h1 className={styles.title}>Your size guide is live</h1>
        <p className={styles.subtitle}>
          Shoppers can open it on your selected products and find their size in
          seconds.
        </p>

        <section
          className={styles.summaryCard}
          aria-label="Published size guide summary"
        >
          {loaderData.summaryRows.map((row) => (
            <div key={row.label} className={styles.summaryRow}>
              <span className={styles.rowLabel}>{row.label}</span>
              <div>
                <p className={styles.rowValuePrimary}>{row.primary}</p>
                <p className={styles.rowValueSecondary}>{row.secondary}</p>
              </div>
            </div>
          ))}
        </section>

        <div className={styles.actionsRow}>
          <button
            type="button"
            className={styles.secondaryButton}
            onClick={handleViewOnStore}
          >
            View on store
          </button>
          <button
            type="button"
            className={styles.primaryButton}
            onClick={handleGoToDashboard}
          >
            Go to dashboard
          </button>
        </div>
      </div>
    </main>
  );
}

export const headers = (headersArgs) => {
  return boundary.headers(headersArgs);
};
