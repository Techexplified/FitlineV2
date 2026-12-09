import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { useAppBridge } from "@shopify/app-bridge-react";
import { boundary } from "@shopify/shopify-app-react-router/server";
import { authenticate } from "../shopify.server";
import styles from "../styles/dashboard.module.css";

const INITIAL_GUIDES = [
  {
    id: "apparel-guide",
    name: "Apparel",
    icon: "apparel",
    productCount: 1,
    sizesCount: 4,
    measurementsCount: 3,
    updatedText: "Updated just now",
  },
  {
    id: "footwear-guide",
    name: "Footwear",
    icon: "footwear",
    productCount: 6,
    sizesCount: 7,
    measurementsCount: 2,
    updatedText: "Updated 2 days ago",
  },
];

const GUIDE_LIMIT = 3;
const AI_RECOMMENDATIONS_USED = 41;
const AI_RECOMMENDATIONS_LIMIT = 50;

export const loader = async ({ request }) => {
  await authenticate.admin(request);
  return null;
};

function renderGuideIcon(iconType) {
  if (iconType === "footwear") {
    return (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M4 10V16.5C4 17.3 4.7 18 5.5 18H18.5C19.3 18 20 17.3 20 16.5V15C20 13.8 19.2 12.8 18 12.5L13 11.2L10.5 7.5H6C4.9 7.5 4 8.4 4 9.5V10Z"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M8 5L4 8L6 12L8.5 10.5V19H15.5V10.5L18 12L20 8L16 5C15 6.5 13.6 7.3 12 7.3C10.4 7.3 9 6.5 8 5Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function DotsIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="4" cy="8" r="1.2" fill="currentColor" />
      <circle cx="8" cy="8" r="1.2" fill="currentColor" />
      <circle cx="12" cy="8" r="1.2" fill="currentColor" />
    </svg>
  );
}

export default function DashboardPage() {
  const navigate = useNavigate();
  const shopify = useAppBridge();

  const [guides, setGuides] = useState(INITIAL_GUIDES);
  const [openMenuId, setOpenMenuId] = useState(null);
  const [showReviewCard, setShowReviewCard] = useState(true);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setOpenMenuId(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const guideProgressPercent = Math.min(
    100,
    Math.round((guides.length / GUIDE_LIMIT) * 100),
  );
  const aiProgressPercent = Math.round(
    (AI_RECOMMENDATIONS_USED / AI_RECOMMENDATIONS_LIMIT) * 100,
  );

  const handleEditGuide = () => {
    setOpenMenuId(null);
    navigate("/app/build-chart");
  };

  const handleDuplicateGuide = (guide) => {
    setOpenMenuId(null);
    if (guides.length >= GUIDE_LIMIT) {
      shopify?.toast?.show("Guide limit reached (3 of 3). Upgrade on Plans.");
      return;
    }
    setGuides((prev) => [
      ...prev,
      {
        ...guide,
        id: `${guide.id}-copy-${Date.now()}`,
        name: `${guide.name} (Copy)`,
        updatedText: "Updated just now",
      },
    ]);
    shopify?.toast?.show(`Duplicated ${guide.name}`);
  };

  const handleDeleteGuide = (guide) => {
    setOpenMenuId(null);
    setGuides((prev) => prev.filter((item) => item.id !== guide.id));
    shopify?.toast?.show(`Deleted ${guide.name}`);
  };

  return (
    <main className={styles.page}>
      <div className={styles.container}>
        {/* Top paywall / plan usage bar */}
        <section className={styles.usageBar} aria-label="Plan usage">
          <div className={styles.usageMetrics}>
            <div className={styles.usageItem}>
              <span>Guides</span>
              <span className={styles.usageCount}>
                {guides.length} of {GUIDE_LIMIT}
              </span>
              <div className={styles.progressTrack} aria-hidden="true">
                <div
                  className={styles.progressFill}
                  style={{ width: `${guideProgressPercent}%` }}
                />
              </div>
            </div>

            <div className={styles.usageItem}>
              <span>AI recommendations</span>
              <span className={styles.usageCount}>
                {AI_RECOMMENDATIONS_USED} of {AI_RECOMMENDATIONS_LIMIT}
              </span>
              <div className={styles.progressTrack} aria-hidden="true">
                <div
                  className={styles.progressFill}
                  style={{ width: `${aiProgressPercent}%` }}
                />
              </div>
            </div>

            <span className={styles.usageReset}>Resets Dec 1</span>
          </div>

          <button
            type="button"
            className={styles.plansLink}
            onClick={() => shopify?.toast?.show("Plans page")}
          >
            Plans
          </button>
        </section>

        <header className={styles.header}>
          <div className={styles.titleRow}>
            <h1 className={styles.title}>Your size guides</h1>
            <span className={styles.countPill}>
              {guides.length} guide{guides.length === 1 ? "" : "s"}
            </span>
          </div>
          <p className={styles.subtitle}>
            Every size guide you&apos;ve published, in one place.
          </p>
        </header>

        <section className={styles.guidesList} aria-label="Published guides">
          {guides.length > 0 ? (
            guides.map((guide) => {
              const isMenuOpen = openMenuId === guide.id;
              return (
                <div key={guide.id} className={styles.guideCard}>
                  <div className={styles.guideLeft}>
                    <div className={styles.guideIconBox}>
                      {renderGuideIcon(guide.icon)}
                    </div>
                    <div>
                      <div className={styles.guideNameRow}>
                        <h2 className={styles.guideName}>{guide.name}</h2>
                        <span className={styles.productCountPill}>
                          {guide.productCount} products
                        </span>
                      </div>
                      <p className={styles.guideMeta}>
                        {guide.sizesCount} sizes · {guide.measurementsCount}{" "}
                        measurements · {guide.updatedText}
                      </p>
                    </div>
                  </div>

                  <div className={styles.menuWrapper}>
                    <button
                      type="button"
                      className={`${styles.moreButton} ${
                        isMenuOpen ? styles.moreButtonOpen : ""
                      }`}
                      aria-haspopup="menu"
                      aria-expanded={isMenuOpen}
                      aria-label={`Actions for ${guide.name}`}
                      onClick={() =>
                        setOpenMenuId(isMenuOpen ? null : guide.id)
                      }
                    >
                      <DotsIcon />
                    </button>

                    {isMenuOpen && (
                      <div className={styles.dropdownMenu} role="menu">
                        <button
                          type="button"
                          role="menuitem"
                          className={styles.dropdownItem}
                          onClick={handleEditGuide}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          className={styles.dropdownItem}
                          onClick={() => handleDuplicateGuide(guide)}
                        >
                          Duplicate
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          className={`${styles.dropdownItem} ${styles.dropdownItemDanger}`}
                          onClick={() => handleDeleteGuide(guide)}
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          ) : (
            <div className={styles.emptyState}>
              No size guides yet. Start the setup wizard below to create one.
            </div>
          )}
        </section>

        <p className={styles.wizardHint}>
          • Need a new one?{" "}
          <button
            type="button"
            className={styles.wizardLink}
            onClick={() => navigate("/app/choose-products")}
          >
            Start the setup wizard to add another size guide
          </button>
          .
        </p>

        {showReviewCard && (
          <section className={styles.reviewCard} aria-label="App feedback">
            <p className={styles.reviewText}>
              Enjoying Fitline? Your guide helped 1,284 shoppers this month.
            </p>
            <div className={styles.reviewActions}>
              <button
                type="button"
                className={styles.notNowButton}
                onClick={() => setShowReviewCard(false)}
              >
                Not now
              </button>
              <button
                type="button"
                className={styles.leaveReviewButton}
                onClick={() =>
                  shopify?.toast?.show("Thank you for reviewing Fitline!")
                }
              >
                Leave a review
              </button>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}

export const headers = (headersArgs) => {
  return boundary.headers(headersArgs);
};
