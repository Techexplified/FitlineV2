import { useLoaderData, useSearchParams } from "react-router";
import { boundary } from "@shopify/shopify-app-react-router/server";
import { authenticate } from "../shopify.server";
import { formatMoney } from "../lib/fitline-constants";
import { getShopifyOrderAnalytics } from "../lib/shopify-data.server";
import {
  getFunnelAndMethodMetrics,
  listPublishedGuides,
} from "../lib/guide-repository.server";
import styles from "../styles/analytics.module.css";

const PERIOD_DAYS = {
  "7d": 7,
  "30d": 30,
  "90d": 90,
};

export const loader = async ({ request }) => {
  const { admin, session } = await authenticate.admin(request);
  const url = new URL(request.url);
  const rawPeriod = url.searchParams.get("period") || "30d";
  const period = PERIOD_DAYS[rawPeriod] ? rawPeriod : "30d";
  const days = PERIOD_DAYS[period];
  const sinceDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

  const [funnelMetrics, orderMetrics, publishedGuides] = await Promise.all([
    getFunnelAndMethodMetrics(session.shop, sinceDate),
    getShopifyOrderAnalytics(admin, sinceDate),
    listPublishedGuides(session.shop),
  ]);

  const topCount = Math.max(
    funnelMetrics.opened,
    funnelMetrics.started,
    funnelMetrics.recommended,
    funnelMetrics.addedToCart,
    orderMetrics.fitlineOrdersCount,
  );
  const pct = (val) =>
    topCount > 0 ? Math.min(100, Math.round((val / topCount) * 100)) : 0;

  const funnel = [
    {
      label: "Opened the size guide",
      count: funnelMetrics.opened,
      percent: pct(funnelMetrics.opened),
      color: "#141414",
      topInset: 0,
      bottomInset: 6,
    },
    {
      label: "Started Find my size",
      count: funnelMetrics.started,
      percent: pct(funnelMetrics.started),
      color: "#323438",
      topInset: 6,
      bottomInset: 12,
    },
    {
      label: "Got a size recommendation",
      count: funnelMetrics.recommended,
      percent: pct(funnelMetrics.recommended),
      color: "#4b4e54",
      topInset: 12,
      bottomInset: 18,
    },
    {
      label: "Added to cart",
      count: funnelMetrics.addedToCart,
      percent: pct(funnelMetrics.addedToCart),
      color: "#65686f",
      topInset: 18,
      bottomInset: 24,
    },
    {
      label: "Placed an order",
      count: orderMetrics.fitlineOrdersCount,
      percent: pct(orderMetrics.fitlineOrdersCount),
      color: "#7d8087",
      topInset: 24,
      bottomInset: 29,
    },
  ];

  // Determine which size finder methods the merchant currently has enabled
  const hasQuickFit =
    publishedGuides.length === 0 ||
    publishedGuides.some((g) => g.quickFitEnabled);
  const hasMeasurements =
    publishedGuides.length === 0 ||
    publishedGuides.some((g) => g.measurementsEnabled);
  const hasBrand =
    publishedGuides.length === 0 ||
    publishedGuides.some((g) => g.brandCompareEnabled);

  const enabledMethods = [];
  if (hasQuickFit) {
    enabledMethods.push({
      id: "quick_fit",
      name: "Quick fit",
      count: funnelMetrics.methodCounts.quick_fit,
    });
  }
  if (hasMeasurements) {
    enabledMethods.push({
      id: "measurements",
      name: "Measurements",
      count: funnelMetrics.methodCounts.measurements,
    });
  }
  if (hasBrand) {
    enabledMethods.push({
      id: "brand",
      name: "Compare with a brand",
      count: funnelMetrics.methodCounts.brand,
    });
  }

  const totalMethodCount = enabledMethods.reduce((s, m) => s + m.count, 0);
  const methods = enabledMethods
    .sort((a, b) => b.count - a.count)
    .map((m) => ({
      ...m,
      percentage:
        totalMethodCount > 0 ? Math.round((m.count / totalMethodCount) * 100) : 0,
    }));

  return {
    period,
    shoppersHelped: funnelMetrics.recommended,
    sizeReturnsRate: `${orderMetrics.fitlineReturnRate}%`,
    baselineReturnsRate: `${orderMetrics.baselineReturnRate}%`,
    salesFormatted: formatMoney(
      orderMetrics.fitlineSalesAmount,
      orderMetrics.currencyCode,
    ),
    ordersCount: orderMetrics.fitlineOrdersCount,
    funnel,
    methods,
  };
};

export default function AnalyticsPage() {
  const loaderData = useLoaderData();
  const [, setSearchParams] = useSearchParams();

  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <header className={styles.headerRow}>
          <div>
            <h1 className={styles.title}>Analytics</h1>
            <p className={styles.subtitle}>
              How your size guides help shoppers and cut size returns.
            </p>
          </div>

          <div
            className={styles.periodToggle}
            role="group"
            aria-label="Date range"
          >
            {[
              { id: "7d", label: "7 days" },
              { id: "30d", label: "30 days" },
              { id: "90d", label: "90 days" },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                className={`${styles.periodButton} ${
                  loaderData.period === item.id ? styles.periodButtonActive : ""
                }`}
                onClick={() => setSearchParams({ period: item.id })}
              >
                {item.label}
              </button>
            ))}
          </div>
        </header>

        <section className={styles.kpiGrid} aria-label="Key metrics">
          <div className={styles.kpiCard}>
            <p className={styles.kpiLabel}>Shoppers helped</p>
            <p className={styles.kpiValue}>
              {loaderData.shoppersHelped.toLocaleString()}
            </p>
            <p className={styles.kpiSubtext}>Got a size recommendation</p>
          </div>

          <div className={styles.kpiCard}>
            <p className={styles.kpiLabel}>Size returns</p>
            <p className={styles.kpiValue}>{loaderData.sizeReturnsRate}</p>
            <p className={styles.kpiSubtext}>
              Baseline {loaderData.baselineReturnsRate} without Fitline
            </p>
          </div>

          <div className={styles.kpiCard}>
            <p className={styles.kpiLabel}>Sales from Fitline</p>
            <p className={styles.kpiValue}>{loaderData.salesFormatted}</p>
            <p className={styles.kpiSubtext}>
              From {loaderData.ordersCount} order
              {loaderData.ordersCount === 1 ? "" : "s"}
            </p>
          </div>
        </section>

        <section className={styles.sectionCard} aria-labelledby="funnel-heading">
          <h2 id="funnel-heading" className={styles.sectionTitle}>
            Shopper funnel
          </h2>
          <p className={styles.sectionSubtitle}>
            How shoppers move from the size guide to an order
          </p>

          <div className={styles.funnelStack}>
            {loaderData.funnel.map((stage) => (
              <div key={stage.label} className={styles.funnelRow}>
                <div className={styles.funnelStageWrap}>
                  <div
                    className={styles.funnelTrapezoid}
                    style={{
                      backgroundColor: stage.color,
                      clipPath: `polygon(${stage.topInset}% 0%, ${
                        100 - stage.topInset
                      }% 0%, ${100 - stage.bottomInset}% 100%, ${
                        stage.bottomInset
                      }% 100%)`,
                    }}
                  >
                    <span className={styles.funnelCount}>
                      {stage.count.toLocaleString()}
                    </span>
                    <span className={styles.funnelLabel}>{stage.label}</span>
                  </div>
                </div>

                <div className={styles.funnelRightMeta}>
                  <p className={styles.funnelPercent}>{stage.percent}%</p>
                  <p className={styles.funnelOfShoppers}>of shoppers</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section
          className={styles.sectionCard}
          aria-labelledby="methods-heading"
        >
          <h2 id="methods-heading" className={styles.sectionTitle}>
            How shoppers find their size
          </h2>
          <p className={styles.sectionSubtitle}>Which ways shoppers use most</p>

          <div className={styles.methodsList}>
            {loaderData.methods.map((method) => (
              <div key={method.id}>
                <div className={styles.methodHeader}>
                  <span className={styles.methodName}>{method.name}</span>
                  <span className={styles.methodStat}>
                    {method.count.toLocaleString()} shoppers{" "}
                    <span className={styles.methodPercent}>
                      · {method.percentage}%
                    </span>
                  </span>
                </div>
                <div className={styles.methodTrack} aria-hidden="true">
                  <div
                    className={styles.methodFill}
                    style={{ width: `${method.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <p className={styles.footnote}>
          Size returns use Shopify orders and refunds with{" "}
          <code>_fitline_reco</code> line item properties. Updated live.
        </p>
      </div>
    </main>
  );
}

export const headers = (headersArgs) => {
  return boundary.headers(headersArgs);
};
