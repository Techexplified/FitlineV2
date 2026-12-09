import { useNavigate } from "react-router";
import { useAppBridge } from "@shopify/app-bridge-react";
import { boundary } from "@shopify/shopify-app-react-router/server";
import { authenticate } from "../shopify.server";
import styles from "../styles/published.module.css";

const SUMMARY_ROWS = [
  {
    label: "PRODUCTS",
    primary: "Specific products",
    secondary: "1 product selected",
  },
  {
    label: "CHART",
    primary: "Apparel",
    secondary: "4 sizes · 3 measurements · US, UK sizes",
  },
  {
    label: "IMAGES",
    primary: "1 image",
    secondary: "How to measure tab",
  },
  {
    label: "DISPLAY",
    primary: "Popup dialog",
    secondary: "Button label: Size guide",
  },
  {
    label: "STYLE",
    primary: "Theme default",
    secondary: "Powered by Fitline shown",
  },
  {
    label: "LANGUAGES",
    primary: "English, Hindi",
    secondary: "Units by shopper country: On",
  },
  {
    label: "SIZE FINDER",
    primary: "On",
    secondary: "Measurements, Quick fit",
  },
];

export const loader = async ({ request }) => {
  await authenticate.admin(request);
  return null;
};

function LargeCheckIcon() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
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
  const navigate = useNavigate();
  const shopify = useAppBridge();

  const handleViewOnStore = () => {
    shopify?.toast?.show("Opening storefront preview...");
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
          {SUMMARY_ROWS.map((row) => (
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
