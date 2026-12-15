import { useEffect, useMemo, useState } from "react";
import { redirect, useFetcher, useLoaderData, useNavigate } from "react-router";
import { boundary } from "@shopify/shopify-app-react-router/server";
import prisma from "../db.server";
import { authenticate } from "../shopify.server";
import { safeJsonParse } from "../lib/fitline-constants";
import { getShopContext, getStoreProducts } from "../lib/shopify-data.server";
import {
  getGuideByIdOrDraft,
  getOrCreateShopSettings,
} from "../lib/guide-repository.server";
import styles from "../styles/choose-products.module.css";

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
    getStoreProducts(admin, 150),
  ]);
  const settings = await getOrCreateShopSettings(session.shop, shopContext);
  const guide = await getGuideByIdOrDraft(session.shop, guideIdParam, settings);

  return {
    guideId: guide.id,
    selectionMode: guide.selectionMode,
    selectedProductIds: guide.productIds,
    products: catalog.products,
    totalCount: catalog.totalCount,
    storefrontHost: shopContext.storefrontUrl.replace(/^https?:\/\//, ""),
  };
};

export const action = async ({ request }) => {
  const { session } = await authenticate.admin(request);
  const formData = await request.formData();
  const guideId = String(formData.get("guideId") || "");
  const selectionMode = String(formData.get("selectionMode") || "all");
  const productIds = safeJsonParse(
    String(formData.get("productIds") || "[]"),
    [],
  );

  if (guideId) {
    await prisma.sizeGuide.updateMany({
      where: { id: guideId, shop: session.shop },
      data: {
        selectionMode: selectionMode === "specific" ? "specific" : "all",
        productIdsJson: JSON.stringify(
          Array.isArray(productIds) ? productIds : [],
        ),
      },
    });
  }

  return redirect(`/app/build-chart?guideId=${guideId}`);
};

function renderFallbackProductIcon(category, size) {
  const normalized = (category || "").toLowerCase();
  if (normalized.includes("shoe") || normalized.includes("foot")) {
    return (
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <path
          d="M11 20V31C11 32.1 11.9 33 13 33H36C37.1 33 38 32.1 38 31V28.5C38 26.8 36.8 25.4 35.1 25L26 23L22 17H14C12.3 17 11 18.3 11 20Z"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (normalized.includes("ring") || normalized.includes("jewel")) {
    return (
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <circle cx="24" cy="24" r="12" stroke="currentColor" strokeWidth="2.4" />
        <circle cx="24" cy="24" r="6.5" stroke="currentColor" strokeWidth="2.2" />
      </svg>
    );
  }
  if (
    normalized.includes("bottom") ||
    normalized.includes("pant") ||
    normalized.includes("jean")
  ) {
    return (
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <rect
          x="13"
          y="14"
          width="22"
          height="20"
          rx="1.5"
          stroke="currentColor"
          strokeWidth="2.4"
        />
        <path
          d="M13 21H35M21.5 14V18.5M26.5 14V18.5"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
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
    <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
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

function CloseIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M4 4L12 12M12 4L4 12"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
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

export default function ChooseProductsPage() {
  const loaderData = useLoaderData();
  const navigate = useNavigate();
  const fetcher = useFetcher();

  const products = loaderData.products;
  const categories = useMemo(() => {
    const distinct = Array.from(
      new Set(products.map((product) => product.category)),
    );
    return ["All", ...distinct];
  }, [products]);

  const [selectionMode, setSelectionMode] = useState(
    loaderData.selectionMode || "all",
  );
  const [selectedProductIds, setSelectedProductIds] = useState(
    loaderData.selectedProductIds || [],
  );
  const [draftSelectedIds, setDraftSelectedIds] = useState(
    loaderData.selectedProductIds || [],
  );
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [previewDevice, setPreviewDevice] = useState("desktop");
  const [previewProductIndex, setPreviewProductIndex] = useState(0);

  useEffect(() => {
    if (!isModalOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsModalOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isModalOpen]);

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return products.filter((product) => {
      const matchesCategory =
        activeCategory === "All" || product.category === activeCategory;
      const matchesQuery =
        !query ||
        product.title.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query);
      return matchesCategory && matchesQuery;
    });
  }, [products, activeCategory, searchQuery]);

  const allFilteredSelected =
    filteredProducts.length > 0 &&
    filteredProducts.every((product) => draftSelectedIds.includes(product.id));

  const selectedProducts = useMemo(
    () =>
      products.filter((product) => selectedProductIds.includes(product.id)),
    [products, selectedProductIds],
  );

  const previewPool =
    selectionMode === "specific" && selectedProducts.length > 0
      ? selectedProducts
      : products;

  const fallbackPreview = {
    id: "placeholder",
    title: "Your store product",
    handle: "sample-product",
    category: "Tops",
    priceFormatted: "$0.00",
    imageUrl: null,
    imageAlt: "Product",
  };

  const activePreviewProduct =
    previewPool.length > 0
      ? previewPool[previewProductIndex % previewPool.length]
      : fallbackPreview;

  const openProductModal = () => {
    setDraftSelectedIds(selectedProductIds);
    setSearchQuery("");
    setActiveCategory("All");
    setIsModalOpen(true);
  };

  const handleSelectMode = (mode) => {
    if (mode === "specific") {
      openProductModal();
      if (selectedProductIds.length > 0) {
        setSelectionMode("specific");
      }
      return;
    }
    setSelectionMode(mode);
  };

  const handleToggleProduct = (productId) => {
    setDraftSelectedIds((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId],
    );
  };

  const handleToggleSelectAll = () => {
    const filteredIds = filteredProducts.map((product) => product.id);
    if (allFilteredSelected) {
      setDraftSelectedIds((prev) =>
        prev.filter((id) => !filteredIds.includes(id)),
      );
    } else {
      setDraftSelectedIds((prev) =>
        Array.from(new Set([...prev, ...filteredIds])),
      );
    }
  };

  const handleConfirmProducts = () => {
    setSelectedProductIds(draftSelectedIds);
    setSelectionMode("specific");
    setPreviewProductIndex(0);
    setIsModalOpen(false);
  };

  const handleSwitchPreviewProduct = () => {
    if (previewPool.length <= 1) return;
    setPreviewProductIndex((prev) => (prev + 1) % previewPool.length);
  };

  const handleContinue = () => {
    fetcher.submit(
      {
        guideId: loaderData.guideId,
        selectionMode,
        productIds: JSON.stringify(selectedProductIds),
      },
      { method: "POST" },
    );
  };

  const isSaving = fetcher.state !== "idle";
  const selectedCount = draftSelectedIds.length;
  const draftMiniPreviewProducts = products
    .filter((product) => draftSelectedIds.includes(product.id))
    .slice(0, 4);

  return (
    <div className={styles.page}>
      <nav className={styles.stepperBar} aria-label="Setup steps">
        <ol className={styles.stepperList}>
          {WIZARD_STEPS.map((step) => {
            const isActive = step.number === 1;
            return (
              <li key={step.number} className={styles.stepperItem}>
                <span
                  className={`${styles.stepCircle} ${
                    isActive
                      ? styles.stepCircleActive
                      : styles.stepCircleInactive
                  }`}
                >
                  {step.number}
                </span>
                <span
                  className={`${styles.stepLabel} ${
                    isActive ? styles.stepLabelActive : styles.stepLabelInactive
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
        <section aria-labelledby="choose-products-heading">
          <p className={styles.stepCounter}>Step 1 of 4</p>
          <h1 id="choose-products-heading" className={styles.heading}>
            Choose products
          </h1>
          <p className={styles.subheading}>
            Decide where this size guide appears. Apply it to your whole
            catalog, or pick specific products.
          </p>

          <div
            className={styles.modeGrid}
            role="radiogroup"
            aria-label="Product visibility scope"
          >
            <button
              type="button"
              role="radio"
              aria-checked={selectionMode === "all"}
              className={`${styles.modeCard} ${
                selectionMode === "all" ? styles.modeCardSelected : ""
              }`}
              onClick={() => handleSelectMode("all")}
            >
              <span
                className={`${styles.radioOuter} ${
                  selectionMode === "all" ? styles.radioOuterSelected : ""
                }`}
              />
              <span className={styles.modeText}>
                <span className={styles.modeTitle} style={{ display: "block" }}>
                  All products
                </span>
                <span
                  className={styles.modeDescription}
                  style={{ display: "block" }}
                >
                  Show the guide on every product in your catalog (
                  {loaderData.totalCount} total).
                </span>
              </span>
            </button>

            <button
              type="button"
              role="radio"
              aria-checked={selectionMode === "specific"}
              className={`${styles.modeCard} ${
                selectionMode === "specific" ? styles.modeCardSelected : ""
              }`}
              onClick={() => handleSelectMode("specific")}
            >
              <span
                className={`${styles.radioOuter} ${
                  selectionMode === "specific" ? styles.radioOuterSelected : ""
                }`}
              />
              <span className={styles.modeText}>
                <span className={styles.modeTitle} style={{ display: "block" }}>
                  Specific products
                </span>
                <span
                  className={styles.modeDescription}
                  style={{ display: "block" }}
                >
                  Pick products from a visual grid.
                </span>
              </span>
            </button>
          </div>

          {selectionMode === "specific" && (
            <div className={styles.selectedSummaryBar}>
              <span className={styles.selectedSummaryText}>
                <strong>
                  {selectedProductIds.length} product
                  {selectedProductIds.length === 1 ? "" : "s"}
                </strong>{" "}
                selected
              </span>
              <button
                type="button"
                className={styles.editSelectionLink}
                onClick={openProductModal}
              >
                Edit selection
              </button>
            </div>
          )}

          <div className={styles.leftDivider} />

          <div className={styles.footerRow}>
            <button
              type="button"
              className={styles.backButton}
              onClick={() => navigate("/app")}
            >
              Back
            </button>
            <div className={styles.footerRight}>
              <span className={styles.footerStepMeta}>Step 1 of 4</span>
              <button
                type="button"
                className={styles.continueButton}
                disabled={
                  isSaving ||
                  (selectionMode === "specific" &&
                    selectedProductIds.length === 0)
                }
                onClick={handleContinue}
              >
                {isSaving ? "Saving..." : "Continue"}
              </button>
            </div>
          </div>
        </section>

        <aside aria-label="Live preview">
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
                {activePreviewProduct.handle}
              </div>
            </div>

            <div
              className={`${styles.productPreviewBody} ${
                previewDevice === "mobile" ? styles.productPreviewBodyMobile : ""
              }`}
            >
              <div
                className={`${styles.previewThumbnail} ${
                  previewDevice === "mobile" ? styles.previewThumbnailMobile : ""
                }`}
              >
                {activePreviewProduct.imageUrl ? (
                  <img
                    src={activePreviewProduct.imageUrl}
                    alt={activePreviewProduct.imageAlt}
                    className={styles.previewThumbImage}
                  />
                ) : (
                  renderFallbackProductIcon(activePreviewProduct.category, 42)
                )}
              </div>

              <div className={styles.previewDetails}>
                <p className={styles.previewProductName}>
                  {activePreviewProduct.title}
                </p>
                <p className={styles.previewProductPrice}>
                  {activePreviewProduct.priceFormatted}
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

                <button type="button" className={styles.sizeGuideButton}>
                  <SizeTagIcon />
                  <span>Size guide</span>
                </button>
              </div>
            </div>

            <div className={styles.previewScopeBox}>
              {selectionMode === "all" ? (
                <span>
                  Shown on all {loaderData.totalCount} product
                  {loaderData.totalCount === 1 ? "" : "s"}
                </span>
              ) : (
                <>
                  <span>
                    {selectedProducts.length > 0
                      ? activePreviewProduct.title
                      : "No products selected"}
                  </span>
                  {selectedProducts.length > 1 && (
                    <button
                      type="button"
                      className={styles.switchProductButton}
                      onClick={handleSwitchPreviewProduct}
                    >
                      Switch product ⌄
                    </button>
                  )}
                </>
              )}
            </div>
          </div>

          <p className={styles.previewFootnote}>
            This is what shoppers see. Nothing publishes until the final step.
          </p>
        </aside>
      </main>

      {isModalOpen && (
        <div className={styles.modalBackdrop}>
          <div
            className={styles.modalDialog}
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-choose-products-title"
          >
            <div className={styles.modalHeader}>
              <div>
                <h2
                  id="modal-choose-products-title"
                  className={styles.modalTitle}
                >
                  Choose products
                </h2>
                <p className={styles.modalSubtitle}>
                  Tap a product to add it. The size guide shows only on the
                  products you pick.
                </p>
              </div>
              <button
                type="button"
                className={styles.modalCloseButton}
                aria-label="Close choose products modal"
                onClick={() => setIsModalOpen(false)}
              >
                <CloseIcon />
              </button>
            </div>

            <div className={styles.modalToolbar}>
              <div className={styles.searchWrapper}>
                <span className={styles.searchIcon}>
                  <SearchIcon />
                </span>
                <input
                  type="search"
                  className={styles.searchInput}
                  placeholder="Search products"
                  aria-label="Search products"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                />
              </div>

              <label className={styles.selectAllControl}>
                <input
                  type="checkbox"
                  className={styles.selectAllCheckbox}
                  checked={allFilteredSelected}
                  onChange={handleToggleSelectAll}
                />
                <span>Select all</span>
              </label>
            </div>

            <div
              className={styles.categoryRow}
              role="tablist"
              aria-label="Product categories"
            >
              {categories.map((category) => {
                const isActive = activeCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={`${styles.categoryPill} ${
                      isActive ? styles.categoryPillActive : ""
                    }`}
                    onClick={() => setActiveCategory(category)}
                  >
                    {category}
                  </button>
                );
              })}
            </div>

            {filteredProducts.length > 0 ? (
              <div className={styles.productGrid}>
                {filteredProducts.map((product) => {
                  const isSelected = draftSelectedIds.includes(product.id);
                  return (
                    <button
                      key={product.id}
                      type="button"
                      aria-pressed={isSelected}
                      className={styles.productCard}
                      onClick={() => handleToggleProduct(product.id)}
                    >
                      <div
                        className={`${styles.productThumb} ${
                          isSelected ? styles.productThumbSelected : ""
                        }`}
                      >
                        {product.imageUrl ? (
                          <img
                            src={product.imageUrl}
                            alt={product.imageAlt}
                            className={styles.productThumbImage}
                          />
                        ) : (
                          renderFallbackProductIcon(product.category, 44)
                        )}
                        <span
                          className={`${styles.productCheckBadge} ${
                            isSelected ? styles.productCheckBadgeSelected : ""
                          }`}
                        >
                          <CheckIcon />
                        </span>
                      </div>
                      <span className={styles.productName}>{product.title}</span>
                      <span className={styles.productMeta}>
                        {product.category} · {product.priceFormatted}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className={styles.emptyGrid}>
                {products.length === 0
                  ? "No products found in your Shopify store yet."
                  : "No products match your current filter."}
              </div>
            )}

            <div className={styles.modalFooter}>
              <div className={styles.modalFooterLeft}>
                {draftMiniPreviewProducts.length > 0 && (
                  <div className={styles.miniThumbRow} aria-hidden="true">
                    {draftMiniPreviewProducts.map((product) => (
                      <span key={product.id} className={styles.miniThumb}>
                        {product.imageUrl ? (
                          <img
                            src={product.imageUrl}
                            alt=""
                            style={{
                              width: "100%",
                              height: "100%",
                              objectFit: "cover",
                              borderRadius: "inherit",
                            }}
                          />
                        ) : (
                          renderFallbackProductIcon(product.category, 14)
                        )}
                      </span>
                    ))}
                  </div>
                )}
                <span className={styles.selectedCountText}>
                  {selectedCount} product{selectedCount === 1 ? "" : "s"}{" "}
                  selected
                </span>
                {selectedCount > 0 && (
                  <button
                    type="button"
                    className={styles.clearButton}
                    onClick={() => setDraftSelectedIds([])}
                  >
                    Clear
                  </button>
                )}
              </div>

              <div className={styles.modalFooterActions}>
                <button
                  type="button"
                  className={styles.cancelButton}
                  onClick={() => setIsModalOpen(false)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className={styles.addProductsButton}
                  disabled={selectedCount === 0}
                  onClick={handleConfirmProducts}
                >
                  Add {selectedCount} product{selectedCount === 1 ? "" : "s"}
                </button>
              </div>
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
