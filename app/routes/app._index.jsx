import { useState } from "react";
import { useNavigate } from "react-router";
import { useAppBridge } from "@shopify/app-bridge-react";
import { boundary } from "@shopify/shopify-app-react-router/server";
import { authenticate } from "../shopify.server";
import styles from "../styles/setup.module.css";

const COUNTRY_DEFAULTS = [
  { name: "India", unit: "cm", sizeStandard: "IN" },
  { name: "United States", unit: "in", sizeStandard: "US" },
  { name: "United Kingdom", unit: "cm", sizeStandard: "UK" },
  { name: "Canada", unit: "in", sizeStandard: "US" },
  { name: "Australia", unit: "cm", sizeStandard: "AU" },
  { name: "Germany", unit: "cm", sizeStandard: "EU" },
  { name: "France", unit: "cm", sizeStandard: "EU" },
  { name: "Japan", unit: "cm", sizeStandard: "JP" },
];

const HOW_IT_WORKS_STEPS = [
  {
    number: 1,
    title: "Choose products",
    subtitle: "Pick which products show the guide",
    Icon: CameraIcon,
  },
  {
    number: 2,
    title: "Build the chart",
    subtitle: "Start from a template, edit inline",
    Icon: ListIcon,
  },
  {
    number: 3,
    title: "Choose how it shows",
    subtitle: "Popup, inline, or floating tab",
    Icon: MonitorIcon,
  },
  {
    number: 4,
    title: "Recommend a size",
    subtitle: "Match a shopper's measurements",
    Icon: ExpandIcon,
  },
];

export const loader = async ({ request }) => {
  await authenticate.admin(request);
  return null;
};

function ThemeEmbedIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <rect
        x="2"
        y="2.5"
        width="12"
        height="11"
        rx="2"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <line
        x1="2"
        y1="6"
        x2="14"
        y2="6"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <line
        x1="5"
        y1="9"
        x2="11"
        y2="9"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
    </svg>
  );
}

function LocationPinIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M8 14s4.5-4.1 4.5-7.6A4.5 4.5 0 0 0 3.5 6.4C3.5 9.9 8 14 8 14Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <circle cx="8" cy="6.4" r="1.6" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

function ChevronDownIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M4.5 6.25L8 9.75L11.5 6.25"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CameraIcon() {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 18 18"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M3 6.2C3 5.54 3.54 5 4.2 5H5.8L6.8 3.6H11.2L12.2 5H13.8C14.46 5 15 5.54 15 6.2V13.2C15 13.86 14.46 14.4 13.8 14.4H4.2C3.54 14.4 3 13.86 3 13.2V6.2Z"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
      <circle cx="9" cy="9.5" r="2.4" stroke="currentColor" strokeWidth="1.35" />
    </svg>
  );
}

function ListIcon() {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 18 18"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="4.2" cy="5.2" r="0.9" fill="currentColor" />
      <circle cx="4.2" cy="9" r="0.9" fill="currentColor" />
      <circle cx="4.2" cy="12.8" r="0.9" fill="currentColor" />
      <path
        d="M7 5.2H14.2M7 9H14.2M7 12.8H14.2"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

function MonitorIcon() {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 18 18"
      fill="none"
      aria-hidden="true"
    >
      <rect
        x="2.5"
        y="3.5"
        width="13"
        height="9.2"
        rx="1.5"
        stroke="currentColor"
        strokeWidth="1.35"
      />
      <path
        d="M6.5 15H11.5M9 12.7V15"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ExpandIcon() {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 18 18"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M11.2 3.8H14.2V6.8M14 4L10.3 7.7M6.8 14.2H3.8V11.2M4 14L7.7 10.3"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function Index() {
  const navigate = useNavigate();
  const shopify = useAppBridge();
  const [isThemeEnabled, setIsThemeEnabled] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState("India");

  const activeCountry =
    COUNTRY_DEFAULTS.find((country) => country.name === selectedCountry) ||
    COUNTRY_DEFAULTS[0];

  const handleOpenThemeEditor = () => {
    shopify?.toast?.show("Opening theme editor...");
  };

  const handleCheckThemeStatus = () => {
    setIsThemeEnabled((prev) => {
      const next = !prev;
      shopify?.toast?.show(
        next
          ? "Fitline size guide detected in theme"
          : "Fitline size guide is not turned on yet",
      );
      return next;
    });
  };

  const handleGetStarted = () => {
    if (!isThemeEnabled) return;
    navigate("/app/choose-products");
  };

  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <header className={styles.header}>
          <p className={styles.overline}>SETUP</p>
          <h1 className={styles.title}>Set up your size guide</h1>
          <p className={styles.subtitle}>
            Add a size chart to your products and help shoppers find the right
            fit. Takes about two minutes.
          </p>
        </header>

        <section
          className={styles.card}
          aria-labelledby="before-you-start-heading"
        >
          <div className={styles.cardHeader}>
            <span
              id="before-you-start-heading"
              className={styles.cardHeaderTitle}
            >
              Before you start
            </span>
            <span className={styles.cardHeaderMeta}>
              {isThemeEnabled ? "0 required steps" : "1 required step"}
            </span>
          </div>

          <div className={styles.stepRow}>
            <div className={styles.iconCircle}>
              <ThemeEmbedIcon />
            </div>
            <div className={styles.stepBody}>
              <div className={styles.stepTopRow}>
                <h2 className={styles.stepTitle}>
                  Turn on Fitline in your theme
                </h2>
                <span
                  className={
                    isThemeEnabled ? styles.badgeDone : styles.badgeRequired
                  }
                >
                  {isThemeEnabled ? "Done" : "Required"}
                </span>
              </div>
              <p className={styles.stepDescription}>
                Open the theme editor, switch on{" "}
                <strong>Fitline size guide</strong> and click{" "}
                <strong>Save</strong>.
              </p>
              <div className={styles.actionsRow}>
                <button
                  type="button"
                  className={styles.primaryButton}
                  onClick={handleOpenThemeEditor}
                >
                  Open theme editor
                </button>
                <button
                  type="button"
                  className={styles.textLinkButton}
                  onClick={handleCheckThemeStatus}
                >
                  I&apos;ve turned it on, check again
                </button>
              </div>
            </div>
          </div>

          <div className={styles.divider} />

          <div className={styles.stepRow}>
            <div className={styles.iconCircle}>
              <LocationPinIcon />
            </div>
            <div className={styles.stepBody}>
              <div className={styles.stepTopRow}>
                <h2 className={styles.stepTitle}>Where is your store based?</h2>
                <span className={styles.badgeOptional}>Optional</span>
              </div>

              <div className={styles.selectRow}>
                <div className={styles.selectWrapper}>
                  <select
                    aria-label="Where is your store based?"
                    className={styles.select}
                    value={selectedCountry}
                    onChange={(event) => setSelectedCountry(event.target.value)}
                  >
                    {COUNTRY_DEFAULTS.map((country) => (
                      <option key={country.name} value={country.name}>
                        {country.name}
                      </option>
                    ))}
                  </select>
                  <span className={styles.selectChevron}>
                    <ChevronDownIcon />
                  </span>
                </div>
                <span className={styles.selectHelper}>
                  Filled in from your Shopify settings
                </span>
              </div>

              <p className={styles.caption}>
                New charts start in <strong>{activeCountry.unit}</strong> with{" "}
                <strong>{activeCountry.sizeStandard}</strong> sizes added. You
                can change this any time.
              </p>
            </div>
          </div>
        </section>

        <section
          className={styles.howItWorksSection}
          aria-labelledby="how-it-works-heading"
        >
          <p id="how-it-works-heading" className={styles.sectionLabel}>
            HOW IT WORKS
          </p>
          <ol className={styles.stepsList}>
            {HOW_IT_WORKS_STEPS.map(({ number, title, subtitle, Icon }) => (
              <li key={number} className={styles.stepsListItem}>
                <span className={styles.stepNumberBadge}>{number}</span>
                <div className={styles.stepsListText}>
                  <p className={styles.stepsListTitle}>{title}</p>
                  <p className={styles.stepsListSubtitle}>{subtitle}</p>
                </div>
                <span className={styles.stepsListIcon}>
                  <Icon />
                </span>
              </li>
            ))}
          </ol>
        </section>

        <div className={styles.ctaWrapper}>
          <button
            type="button"
            className={styles.ctaButton}
            disabled={!isThemeEnabled}
            onClick={handleGetStarted}
          >
            Get started
          </button>
          <p className={styles.ctaNote}>
            {isThemeEnabled
              ? "Fitline is turned on in your theme"
              : "Turn on Fitline in your theme to continue"}
          </p>
        </div>
      </div>
    </main>
  );
}

export const headers = (headersArgs) => {
  return boundary.headers(headersArgs);
};
