import { useEffect, useState } from "react";
import { redirect, useFetcher, useLoaderData, useNavigate } from "react-router";
import { useAppBridge } from "@shopify/app-bridge-react";
import { boundary } from "@shopify/shopify-app-react-router/server";
import { authenticate } from "../shopify.server";
import { PLAN_CONFIG } from "../lib/fitline-constants";
import {
  getShopContext,
  getStoreProducts,
  syncPublishedGuidesMetafield,
} from "../lib/shopify-data.server";
import {
  createDraftGuide,
  deleteGuide,
  duplicateGuide,
  getOrCreateShopSettings,
  listPublishedGuides,
  updateShopSettings,
} from "../lib/guide-repository.server";
import styles from "../styles/dashboard.module.css";

export const loader = async ({ request }) => {
  const { admin, session } = await authenticate.admin(request);
  const [shopContext, catalog, guides] = await Promise.all([
    getShopContext(admin, session.shop),
    getStoreProducts(admin, 10),
    listPublishedGuides(session.shop),
  ]);
  const settings = await getOrCreateShopSettings(session.shop, shopContext);
  const planLimits = PLAN_CONFIG[settings.plan] || PLAN_CONFIG.free;

  return {
    guides,
    planLimits,
    aiRecosUsed: settings.aiRecosUsed,
    reviewDismissed: settings.reviewDismissed,
    totalProductsCount: catalog.totalCount,
    shopDomain: session.shop,
  };
};

export const action = async ({ request }) => {
  const { admin, session } = await authenticate.admin(request);
  const formData = await request.formData();
  const intent = String(formData.get("intent") || "");
  const guideId = String(formData.get("guideId") || "");
  const settings = await getOrCreateShopSettings(session.shop);

  if (intent === "duplicate" && guideId) {
    const result = await duplicateGuide(session.shop, guideId, settings.plan);
    if (result.error) {
      return { ok: false, error: result.error };
    }
    const published = await listPublishedGuides(session.shop);
    await syncPublishedGuidesMetafield(admin, published);
    return { ok: true, message: "Size guide duplicated" };
  }

  if (intent === "delete" && guideId) {
    await deleteGuide(session.shop, guideId);
    const published = await listPublishedGuides(session.shop);
    await syncPublishedGuidesMetafield(admin, published);
    return { ok: true, message: "Size guide deleted" };
  }

  if (intent === "dismiss-review") {
    await updateShopSettings(session.shop, { reviewDismissed: true });
    return { ok: true };
  }

  if (intent === "submit-review") {
    const rating = Math.min(5, Math.max(1, Number(formData.get("rating")) || 5));
    await updateShopSettings(session.shop, { reviewDismissed: true });
    return {
      ok: true,
      message: `Thank you for your ${rating}-star review!`,
    };
  }

  if (intent === "new-guide") {
    const draft = await createDraftGuide(session.shop, settings);
    return redirect(`/app/choose-products?guideId=${draft.id}`);
  }

  return { ok: false };
};

function formatRelativeTime(isoOrDate) {
  const diffMs = Date.now() - new Date(isoOrDate).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 2) return "Updated just now";
  if (mins < 60) return `Updated ${mins} mins ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `Updated ${hours} hour${hours === 1 ? "" : "s"} ago`;
  const days = Math.floor(hours / 24);
  return `Updated ${days} day${days === 1 ? "" : "s"} ago`;
}

function renderGuideIcon(templateId) {
  if (templateId === "footwear") {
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
  }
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
}

function DotsIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <circle cx="4" cy="8" r="1.2" fill="currentColor" />
      <circle cx="8" cy="8" r="1.2" fill="currentColor" />
      <circle cx="12" cy="8" r="1.2" fill="currentColor" />
    </svg>
  );
}

export default function DashboardPage() {
  const loaderData = useLoaderData();
  const navigate = useNavigate();
  const fetcher = useFetcher();
  const shopify = useAppBridge();

  const [openMenuId, setOpenMenuId] = useState(null);
  const [showReviewCard, setShowReviewCard] = useState(
    !loaderData.reviewDismissed,
  );
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");

  useEffect(() => {
    if (fetcher.data?.error) {
      shopify?.toast?.show(fetcher.data.error);
    } else if (fetcher.data?.message) {
      shopify?.toast?.show(fetcher.data.message);
    }
  }, [fetcher.data, shopify]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setOpenMenuId(null);
        setReviewModalOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const guides = loaderData.guides;
  const planLimits = loaderData.planLimits;
  const maxGuidesLabel =
    planLimits.maxGuides > 50 ? "Unlimited" : planLimits.maxGuides;
  const guideProgressPercent =
    planLimits.maxGuides > 50
      ? Math.min(100, guides.length * 10)
      : Math.min(100, Math.round((guides.length / planLimits.maxGuides) * 100));
  const aiProgressPercent = Math.min(
    100,
    Math.round((loaderData.aiRecosUsed / planLimits.maxAiRecos) * 100),
  );

  const handleEditGuide = (guideId) => {
    setOpenMenuId(null);
    navigate(`/app/build-chart?guideId=${guideId}`);
  };

  const handleDuplicateGuide = (guideId) => {
    setOpenMenuId(null);
    fetcher.submit({ intent: "duplicate", guideId }, { method: "POST" });
  };

  const handleDeleteGuide = (guideId) => {
    setOpenMenuId(null);
    fetcher.submit({ intent: "delete", guideId }, { method: "POST" });
  };

  const handleStartWizard = () => {
    fetcher.submit({ intent: "new-guide" }, { method: "POST" });
  };

  const handleDismissReview = () => {
    setShowReviewCard(false);
    fetcher.submit({ intent: "dismiss-review" }, { method: "POST" });
  };

  const handleOpenReview = async () => {
    if (typeof shopify?.reviews?.request === "function") {
      try {
        const result = await Promise.race([
          shopify.reviews.request(),
          new Promise((resolve) => setTimeout(() => resolve(null), 1500)),
        ]);
        if (result?.success) {
          setShowReviewCard(false);
          fetcher.submit({ intent: "dismiss-review" }, { method: "POST" });
          return;
        }
      } catch {
        // Unlisted/dev apps fall back to the in-app review modal below.
      }
    }
    setReviewModalOpen(true);
  };

  const handleSubmitReview = (event) => {
    event.preventDefault();
    setReviewModalOpen(false);
    setShowReviewCard(false);
    fetcher.submit(
      {
        intent: "submit-review",
        rating: String(reviewRating),
        comment: reviewComment.trim(),
      },
      { method: "POST" },
    );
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
                {guides.length} of {maxGuidesLabel}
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
                {loaderData.aiRecosUsed} of{" "}
                {planLimits.maxAiRecos.toLocaleString()}
              </span>
              <div className={styles.progressTrack} aria-hidden="true">
                <div
                  className={styles.progressFill}
                  style={{ width: `${aiProgressPercent}%` }}
                />
              </div>
            </div>

            <span className={styles.usageReset}>Resets monthly</span>
          </div>

          <button
            type="button"
            className={styles.plansLink}
            onClick={() => navigate("/app/plans")}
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
              const productCount =
                guide.selectionMode === "all"
                  ? loaderData.totalProductsCount
                  : guide.productIds.length;
              return (
                <div key={guide.id} className={styles.guideCard}>
                  <div className={styles.guideLeft}>
                    <div className={styles.guideIconBox}>
                      {renderGuideIcon(guide.templateId)}
                    </div>
                    <div>
                      <div className={styles.guideNameRow}>
                        <h2 className={styles.guideName}>{guide.title}</h2>
                        <span className={styles.productCountPill}>
                          {productCount} product{productCount === 1 ? "" : "s"}
                        </span>
                      </div>
                      <p className={styles.guideMeta}>
                        {guide.rows.length} sizes · {guide.measurements.length}{" "}
                        measurements · {formatRelativeTime(guide.updatedAt)}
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
                      aria-label={`Actions for ${guide.title}`}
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
                          onClick={() => handleEditGuide(guide.id)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          className={styles.dropdownItem}
                          onClick={() => handleDuplicateGuide(guide.id)}
                        >
                          Duplicate
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          className={`${styles.dropdownItem} ${styles.dropdownItemDanger}`}
                          onClick={() => handleDeleteGuide(guide.id)}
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
              No size guides published yet. Start the setup wizard below to
              create your first guide.
            </div>
          )}
        </section>

        <p className={styles.wizardHint}>
          • Need a new one?{" "}
          <button
            type="button"
            className={styles.wizardLink}
            onClick={handleStartWizard}
          >
            Start the setup wizard to add another size guide
          </button>
          .
        </p>

        {showReviewCard && (
          <section className={styles.reviewCard} aria-label="App feedback">
            <p className={styles.reviewText}>
              Enjoying Fitline on {loaderData.shopDomain}? Share how it&apos;s
              helping your shoppers.
            </p>
            <div className={styles.reviewActions}>
              <button
                type="button"
                className={styles.notNowButton}
                onClick={handleDismissReview}
              >
                Not now
              </button>
              <button
                type="button"
                className={styles.leaveReviewButton}
                onClick={handleOpenReview}
              >
                Leave a review
              </button>
            </div>
          </section>
        )}
      </div>

      {reviewModalOpen && (
        <div
          className={styles.modalBackdrop}
          role="presentation"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setReviewModalOpen(false);
            }
          }}
        >
          <div
            className={styles.modalCard}
            role="dialog"
            aria-modal="true"
            aria-labelledby="fitline-review-title"
          >
            <div className={styles.modalHeader}>
              <h2 id="fitline-review-title" className={styles.modalTitle}>
                Review Fitline
              </h2>
              <button
                type="button"
                className={styles.modalClose}
                onClick={() => setReviewModalOpen(false)}
                aria-label="Close review modal"
              >
                ×
              </button>
            </div>
            <p className={styles.modalSubtitle}>
              How has Fitline worked on {loaderData.shopDomain}?
            </p>
            <form onSubmit={handleSubmitReview}>
              <div className={styles.starRow} role="radiogroup" aria-label="Rating">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    role="radio"
                    aria-checked={reviewRating === star}
                    aria-label={`${star} star${star === 1 ? "" : "s"}`}
                    className={`${styles.starButton} ${
                      star <= reviewRating ? styles.starButtonActive : ""
                    }`}
                    onClick={() => setReviewRating(star)}
                  >
                    ★
                  </button>
                ))}
              </div>
              <textarea
                className={styles.reviewTextarea}
                rows={4}
                placeholder="Share a quick note about your experience (optional)"
                value={reviewComment}
                onChange={(event) => setReviewComment(event.target.value)}
              />
              <div className={styles.modalFooter}>
                <button
                  type="button"
                  className={styles.modalCancelButton}
                  onClick={() => setReviewModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className={styles.leaveReviewButton}>
                  Submit review
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}

export const headers = (headersArgs) => {
  return boundary.headers(headersArgs);
};
