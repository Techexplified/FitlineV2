import { useEffect, useState } from "react";
import { useFetcher, useLoaderData } from "react-router";
import { useAppBridge } from "@shopify/app-bridge-react";
import { boundary } from "@shopify/shopify-app-react-router/server";
import { authenticate } from "../shopify.server";
import {
  cancelShopifySubscription,
  createShopifySubscription,
  getActiveShopifySubscriptions,
} from "../lib/shopify-data.server";
import {
  getOrCreateShopSettings,
  updateShopSettings,
} from "../lib/guide-repository.server";
import styles from "../styles/plans.module.css";

const PLANS = [
  {
    id: "free",
    name: "Free",
    monthlyPrice: "$0",
    yearlyPrice: "$0",
    featured: false,
    features: [
      "3 size guides",
      "50 AI recommendations a month",
      "Measurements size finder",
      "Basic colours",
      "Library images",
      "2 AI image imports",
    ],
  },
  {
    id: "starter",
    name: "Starter",
    monthlyPrice: "$5.99",
    yearlyPrice: "$4.79",
    featured: false,
    features: [
      "15 size guides",
      "1,000 AI recommendations",
      "Quick fit, no tape measure",
      "CSV import",
      "Upload your own images",
      "Full style, no Fitline branding",
      "International sizes",
      "1 extra language",
    ],
  },
  {
    id: "growth",
    name: "Growth",
    monthlyPrice: "$11.99",
    yearlyPrice: "$9.59",
    featured: true,
    badge: "Most popular",
    features: [
      "Unlimited size guides",
      "3,000 AI recommendations",
      "Everything in Starter",
      "Remember shopper's size",
      "Compare with a brand (10 brands)",
      "All store languages",
      "Conversion and size return analytics",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    monthlyPrice: "$22.99",
    yearlyPrice: "$18.39",
    featured: false,
    features: [
      "8,000 AI recommendations",
      "Everything in Growth",
      "Full brand library",
      "Products with fit problems",
      "CSV export",
      "Custom CSS",
      "Priority support",
    ],
  },
];

function inferPlanFromSubscriptionName(name) {
  const lower = String(name || "").toLowerCase();
  if (lower.includes("pro")) return "pro";
  if (lower.includes("growth")) return "growth";
  if (lower.includes("starter")) return "starter";
  return "free";
}

export const loader = async ({ request }) => {
  const { admin, session } = await authenticate.admin(request);
  const [settings, activeSubs] = await Promise.all([
    getOrCreateShopSettings(session.shop),
    getActiveShopifySubscriptions(admin),
  ]);

  let currentPlan = settings.plan || "free";
  let currentBillingCycle = settings.billingCycle || "monthly";
  if (activeSubs.length > 0) {
    const active = activeSubs[0];
    const detectedPlan = inferPlanFromSubscriptionName(active.name);
    const interval =
      active.lineItems?.[0]?.plan?.pricingDetails?.interval || "";
    const detectedCycle = interval === "ANNUAL" ? "yearly" : "monthly";
    if (
      detectedPlan !== settings.plan ||
      active.id !== settings.subscriptionId ||
      detectedCycle !== settings.billingCycle
    ) {
      await updateShopSettings(session.shop, {
        plan: detectedPlan,
        billingCycle: detectedCycle,
        subscriptionId: active.id,
      });
      currentPlan = detectedPlan;
      currentBillingCycle = detectedCycle;
    }
  } else if (settings.subscriptionId) {
    await updateShopSettings(session.shop, {
      plan: "free",
      subscriptionId: null,
    });
    currentPlan = "free";
  }

  return {
    currentPlan,
    billingCycle: currentBillingCycle,
  };
};

export const action = async ({ request }) => {
  const { admin, session } = await authenticate.admin(request);
  const formData = await request.formData();
  const planId = String(formData.get("planId") || "free");
  const billingCycle =
    String(formData.get("billingCycle") || "monthly") === "yearly"
      ? "yearly"
      : "monthly";

  const settings = await getOrCreateShopSettings(session.shop);

  if (planId === "free") {
    if (settings.subscriptionId) {
      const cancelRes = await cancelShopifySubscription(
        admin,
        settings.subscriptionId,
      );
      if (!cancelRes?.cancelled) {
        return {
          ok: false,
          error:
            cancelRes?.error ||
            "Could not cancel your active Shopify subscription.",
        };
      }
    }
    await updateShopSettings(session.shop, {
      plan: "free",
      billingCycle,
      subscriptionId: null,
    });
    return { ok: true, planId: "free", message: "Switched to Free plan" };
  }

  const appBaseUrl =
    // eslint-disable-next-line no-undef
    process.env.SHOPIFY_APP_URL ||
    // eslint-disable-next-line no-undef
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? // eslint-disable-next-line no-undef
        `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : new URL(request.url).origin);
  const returnUrl = `${appBaseUrl}/app/plans`;

  try {
    const { confirmationUrl, subscription } = await createShopifySubscription(
      admin,
      planId,
      billingCycle,
      returnUrl,
    );

    if (confirmationUrl) {
      return {
        ok: true,
        confirmationUrl,
        subscriptionId: subscription?.id || null,
      };
    }

    await updateShopSettings(session.shop, {
      plan: planId,
      billingCycle,
      subscriptionId: subscription?.id || null,
    });
    return {
      ok: true,
      planId,
      message: `Activated ${planId} plan`,
    };
  } catch (err) {
    return {
      ok: false,
      error: err?.message || "Could not start Shopify subscription",
    };
  }
};

function CheckMarkIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path
        d="M3 7.2L5.8 10L11 4.4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function PlansPage() {
  const loaderData = useLoaderData();
  const fetcher = useFetcher();
  const shopify = useAppBridge();

  const [billingCycle, setBillingCycle] = useState(
    loaderData.billingCycle || "monthly",
  );
  const currentPlanId = loaderData.currentPlan || "free";

  useEffect(() => {
    if (fetcher.data?.confirmationUrl) {
      window.open(fetcher.data.confirmationUrl, "_top");
      return;
    }
    if (fetcher.data?.error) {
      shopify?.toast?.show(fetcher.data.error);
    } else if (fetcher.data?.message) {
      shopify?.toast?.show(fetcher.data.message);
    }
  }, [fetcher.data, shopify]);

  const isSubmitting = fetcher.state !== "idle";

  const handleSelectPlan = (plan) => {
    const isSamePlanAndCycle =
      plan.id === currentPlanId &&
      (plan.id === "free" || billingCycle === loaderData.billingCycle);
    if (isSamePlanAndCycle || isSubmitting) return;
    fetcher.submit(
      { planId: plan.id, billingCycle },
      { method: "POST" },
    );
  };

  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <header className={styles.headerRow}>
          <div>
            <h1 className={styles.title}>Plans</h1>
            <p className={styles.subtitle}>
              Start free. Upgrade when you need more. Cancel any time.
            </p>
          </div>

          <div
            className={styles.billingToggle}
            role="group"
            aria-label="Billing cycle"
          >
            <button
              type="button"
              className={`${styles.billingButton} ${
                billingCycle === "monthly" ? styles.billingButtonActive : ""
              }`}
              onClick={() => setBillingCycle("monthly")}
            >
              Monthly
            </button>
            <button
              type="button"
              className={`${styles.billingButton} ${
                billingCycle === "yearly" ? styles.billingButtonActive : ""
              }`}
              onClick={() => setBillingCycle("yearly")}
            >
              Yearly · save 20%
            </button>
          </div>
        </header>

        {fetcher.data?.error && (
          <div
            role="alert"
            style={{
              marginTop: 16,
              padding: "10px 14px",
              borderRadius: 8,
              border: "1px solid #fecaca",
              backgroundColor: "#fef2f2",
              color: "#b91c1c",
              fontSize: 13,
            }}
          >
            {fetcher.data.error}
          </div>
        )}

        <section className={styles.plansGrid} aria-label="Subscription plans">
          {PLANS.map((plan) => {
            const isCurrent =
              plan.id === currentPlanId &&
              (plan.id === "free" || billingCycle === loaderData.billingCycle);
            const displayPrice =
              billingCycle === "yearly" ? plan.yearlyPrice : plan.monthlyPrice;

            return (
              <div
                key={plan.id}
                className={`${styles.planCard} ${
                  plan.featured ? styles.planCardFeatured : ""
                }`}
              >
                <div className={styles.planHeaderRow}>
                  <h2 className={styles.planName}>{plan.name}</h2>
                  {plan.badge && (
                    <span className={styles.popularBadge}>{plan.badge}</span>
                  )}
                </div>

                <div className={styles.priceRow}>
                  <span className={styles.priceAmount}>{displayPrice}</span>
                  <span className={styles.pricePeriod}>/ month</span>
                </div>

                <button
                  type="button"
                  disabled={isCurrent || isSubmitting}
                  className={`${styles.planButton} ${
                    isCurrent
                      ? styles.planButtonCurrent
                      : plan.featured
                        ? styles.planButtonPrimary
                        : styles.planButtonOutline
                  }`}
                  onClick={() => handleSelectPlan(plan)}
                >
                  {isCurrent
                    ? "Current plan"
                    : plan.id === "free"
                      ? "Downgrade to Free"
                      : "Start 14 day free trial"}
                </button>

                <ul className={styles.featuresList}>
                  {plan.features.map((feature) => (
                    <li key={feature} className={styles.featureItem}>
                      <span className={styles.featureCheck}>
                        <CheckMarkIcon />
                      </span>
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </section>

        <p className={styles.footnote}>
          14 day free trial on paid plans. Billed through Shopify. Your published
          guides always stay live, even if you change plans.
        </p>
      </div>
    </main>
  );
}

export const headers = (headersArgs) => {
  return boundary.headers(headersArgs);
};
