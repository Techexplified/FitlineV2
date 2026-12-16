import { formatMoney, PLAN_CONFIG } from "./fitline-constants";

function stripJsonComments(content) {
  if (!content) return "";
  return content
    .replace(/^\s*\/\*[\s\S]*?\*\//, "")
    .trim();
}

function checkSettingsDataForEmbed(settingsJsonString) {
  try {
    const cleaned = stripJsonComments(settingsJsonString);
    if (!cleaned) return false;
    const parsed = JSON.parse(cleaned);
    const blocks = parsed?.current?.blocks;
    if (!blocks || typeof blocks !== "object") return false;
    return Object.values(blocks).some((block) => {
      const type = String(block?.type || "").toLowerCase();
      const isFitlineBlock =
        type.includes("fitline") ||
        type.includes("size-guide") ||
        type.includes("size_guide");
      return isFitlineBlock && block?.disabled !== true;
    });
  } catch {
    return false;
  }
}

export async function getShopContext(admin, shop) {
  const apiKey = process.env.SHOPIFY_API_KEY || "";
  const storeSubdomain = shop.replace(".myshopify.com", "");
  const fallbackEditorUrl = `https://admin.shopify.com/store/${storeSubdomain}/themes/current/editor?context=apps${apiKey ? `&activateAppId=${apiKey}/size-guide` : ""}`;

  try {
    const response = await admin.graphql(
      `#graphql
      query FitlineShopContext {
        shop {
          name
          myshopifyDomain
          primaryDomain {
            url
          }
          currencyCode
          billingAddress {
            country
            countryCodeV2
          }
        }
        themes(roles: [MAIN], first: 1) {
          nodes {
            id
            name
            role
            files(filenames: ["config/settings_data.json"]) {
              nodes {
                filename
                body {
                  ... on OnlineStoreThemeFileBodyText {
                    content
                  }
                }
              }
            }
          }
        }
      }`,
    );

    const json = await response.json();
    const shopInfo = json?.data?.shop || {};
    const mainTheme = json?.data?.themes?.nodes?.[0] || null;
    const themeNumericId = mainTheme?.id ? mainTheme.id.split("/").pop() : "current";
    const settingsContent =
      mainTheme?.files?.nodes?.[0]?.body?.content || "";
    const themeEmbedEnabled = checkSettingsDataForEmbed(settingsContent);

    const themeEditorUrl = `https://admin.shopify.com/store/${storeSubdomain}/themes/${themeNumericId}/editor?context=apps${apiKey ? `&activateAppId=${apiKey}/size-guide` : ""}`;

    return {
      shopName: shopInfo.name || storeSubdomain,
      myshopifyDomain: shopInfo.myshopifyDomain || shop,
      storefrontUrl: shopInfo.primaryDomain?.url || `https://${shop}`,
      currencyCode: shopInfo.currencyCode || "USD",
      countryName: shopInfo.billingAddress?.country || "India",
      countryCode: shopInfo.billingAddress?.countryCodeV2 || "IN",
      mainThemeName: mainTheme?.name || "Current theme",
      themeEmbedEnabled,
      themeEditorUrl,
    };
  } catch (error) {
    if (error instanceof Response) throw error;
    return {
      shopName: storeSubdomain,
      myshopifyDomain: shop,
      storefrontUrl: `https://${shop}`,
      currencyCode: "USD",
      countryName: "India",
      countryCode: "IN",
      mainThemeName: "Current theme",
      themeEmbedEnabled: false,
      themeEditorUrl: fallbackEditorUrl,
    };
  }
}

export async function getStoreProducts(admin, limit = 100) {
  try {
    const products = [];
    let cursor = null;
    let totalCount = 0;
    let hasNext = true;

    while (hasNext && products.length < limit) {
      const batchSize = Math.min(50, limit - products.length);
      const response = await admin.graphql(
        `#graphql
        query FitlineStoreProducts($first: Int!, $after: String) {
          productsCount {
            count
          }
          products(first: $first, after: $after, sortKey: UPDATED_AT, reverse: true) {
            pageInfo {
              hasNextPage
              endCursor
            }
            nodes {
              id
              title
              handle
              productType
              status
              isGiftCard
              featuredImage {
                url
                altText
              }
              priceRangeV2 {
                minVariantPrice {
                  amount
                  currencyCode
                }
              }
            }
          }
        }`,
        {
          variables: {
            first: batchSize,
            after: cursor,
          },
        },
      );

      const json = await response.json();
      if (json?.data?.productsCount?.count != null) {
        totalCount = json.data.productsCount.count;
      }

      const connection = json?.data?.products;
      const nodes = connection?.nodes || [];
      for (const node of nodes) {
        const minPrice = node.priceRangeV2?.minVariantPrice;
        const category = node.isGiftCard
          ? "Gift cards"
          : node.productType?.trim() || "Uncategorized";

        products.push({
          id: node.id,
          title: node.title,
          handle: node.handle,
          category,
          status: node.status,
          imageUrl: node.featuredImage?.url || null,
          imageAlt: node.featuredImage?.altText || node.title,
          priceFormatted: formatMoney(
            minPrice?.amount || "0",
            minPrice?.currencyCode || "USD",
          ),
        });
      }

      hasNext = Boolean(connection?.pageInfo?.hasNextPage);
      cursor = connection?.pageInfo?.endCursor || null;
    }

    return {
      totalCount: totalCount || products.length,
      products,
    };
  } catch (error) {
    if (error instanceof Response) throw error;
    return {
      totalCount: 0,
      products: [],
    };
  }
}

export async function getStoreLocales(admin) {
  try {
    const response = await admin.graphql(
      `#graphql
      query FitlineShopLocales {
        shopLocales {
          locale
          name
          primary
          published
        }
      }`,
    );
    const json = await response.json();
    const locales = json?.data?.shopLocales || [];
    if (locales.length > 0) {
      return locales.map((loc) => ({
        locale: loc.locale,
        name: loc.name,
        primary: Boolean(loc.primary),
        published: Boolean(loc.published),
      }));
    }
  } catch (error) {
    if (error instanceof Response) throw error;
    // fallback handled below
  }
  return [{ locale: "en", name: "English", primary: true, published: true }];
}

export async function getActiveShopifySubscriptions(admin) {
  try {
    const response = await admin.graphql(
      `#graphql
      query FitlineActiveSubscriptions {
        currentAppInstallation {
          activeSubscriptions {
            id
            name
            status
            test
            lineItems {
              id
              plan {
                pricingDetails {
                  ... on AppRecurringPricing {
                    interval
                    price {
                      amount
                      currencyCode
                    }
                  }
                }
              }
            }
          }
        }
      }`,
    );
    const json = await response.json();
    return json?.data?.currentAppInstallation?.activeSubscriptions || [];
  } catch (error) {
    if (error instanceof Response) throw error;
    return [];
  }
}

export async function createShopifySubscription(
  admin,
  planId,
  billingCycle,
  returnUrl,
) {
  const plan = PLAN_CONFIG[planId];
  if (!plan || plan.id === "free") {
    throw new Error("Cannot create subscription for free plan");
  }

  const isAnnual = billingCycle === "yearly";
  const monthlyPrice = isAnnual ? plan.yearlyAmount : plan.monthlyAmount;
  const priceAmount = isAnnual
    ? Number((monthlyPrice * 12).toFixed(2))
    : monthlyPrice;

  let isPartnerDevStore = false;
  try {
    const shopPlanRes = await admin.graphql(
      `#graphql
      query FitlineShopBillingPlan {
        shop {
          plan {
            partnerDevelopment
          }
        }
      }`,
    );
    const shopPlanJson = await shopPlanRes.json();
    isPartnerDevStore = Boolean(
      shopPlanJson?.data?.shop?.plan?.partnerDevelopment,
    );
  } catch (error) {
    if (error instanceof Response) throw error;
    isPartnerDevStore = false;
  }

  const isTestBilling =
    isPartnerDevStore ||
    process.env.SHOPIFY_BILLING_TEST === "true" ||
    process.env.NODE_ENV !== "production";

  const response = await admin.graphql(
    `#graphql
    mutation FitlineCreateSubscription(
      $name: String!
      $returnUrl: URL!
      $trialDays: Int
      $test: Boolean
      $lineItems: [AppSubscriptionLineItemInput!]!
    ) {
      appSubscriptionCreate(
        name: $name
        returnUrl: $returnUrl
        trialDays: $trialDays
        test: $test
        lineItems: $lineItems
      ) {
        userErrors {
          field
          message
        }
        confirmationUrl
        appSubscription {
          id
          status
        }
      }
    }`,
    {
      variables: {
        name: `Fitline ${plan.name} (${isAnnual ? "Annual" : "Monthly"})`,
        returnUrl,
        trialDays: 14,
        test: isTestBilling,
        lineItems: [
          {
            plan: {
              appRecurringPricingDetails: {
                interval: isAnnual ? "ANNUAL" : "EVERY_30_DAYS",
                price: {
                  amount: priceAmount,
                  currencyCode: "USD",
                },
              },
            },
          },
        ],
      },
    },
  );

  const json = await response.json();
  const payload = json?.data?.appSubscriptionCreate;
  if (payload?.userErrors?.length > 0) {
    throw new Error(payload.userErrors.map((e) => e.message).join(", "));
  }
  return {
    confirmationUrl: payload?.confirmationUrl || null,
    subscription: payload?.appSubscription || null,
  };
}

export async function cancelShopifySubscription(admin, subscriptionId) {
  if (!subscriptionId) return { cancelled: true };
  try {
    const response = await admin.graphql(
      `#graphql
      mutation FitlineCancelSubscription($id: ID!) {
        appSubscriptionCancel(id: $id) {
          userErrors {
            field
            message
          }
          appSubscription {
            id
            status
          }
        }
      }`,
      {
        variables: { id: subscriptionId },
      },
    );
    const json = await response.json();
    const userErrors = json?.data?.appSubscriptionCancel?.userErrors || [];
    if (userErrors.length > 0) {
      return {
        cancelled: false,
        error: userErrors.map((e) => e.message).join(", "),
      };
    }
    const appSub = json?.data?.appSubscriptionCancel?.appSubscription;
    if (!appSub) {
      return { cancelled: false, error: "Could not cancel Shopify subscription." };
    }
    return { cancelled: true, appSubscription: appSub };
  } catch (error) {
    if (error instanceof Response) throw error;
    return {
      cancelled: false,
      error: error?.message || "Failed to cancel Shopify subscription.",
    };
  }
}

export async function getShopifyOrderAnalytics(admin, sinceDate) {
  const iso = sinceDate.toISOString().split("T")[0];
  const emptyResult = {
    fitlineOrdersCount: 0,
    fitlineSalesAmount: 0,
    currencyCode: "USD",
    fitlineReturnRate: 0,
    baselineReturnRate: 0,
  };

  try {
    let currencyCode = "USD";
    const orders = [];
    let afterCursor = null;
    const MAX_PAGES = 10;

    for (let page = 0; page < MAX_PAGES; page += 1) {
      const response = await admin.graphql(
        `#graphql
        query FitlineAnalyticsOrders($query: String!, $after: String) {
          shop {
            currencyCode
          }
          orders(first: 100, after: $after, query: $query, sortKey: CREATED_AT, reverse: true) {
            pageInfo {
              hasNextPage
              endCursor
            }
            nodes {
              id
              createdAt
              lineItems(first: 50) {
                nodes {
                  id
                  quantity
                  originalTotalSet {
                    shopMoney {
                      amount
                    }
                  }
                  customAttributes {
                    key
                    value
                  }
                }
              }
              refunds(first: 20) {
                refundLineItems(first: 50) {
                  nodes {
                    quantity
                    restockType
                    lineItem {
                      id
                    }
                  }
                }
              }
            }
          }
        }`,
        {
          variables: {
            query: `created_at:>=${iso}`,
            after: afterCursor,
          },
        },
      );

      const json = await response.json();
      if (page === 0) {
        currencyCode = json?.data?.shop?.currencyCode || "USD";
      }
      const orderPage = json?.data?.orders;
      const nodes = orderPage?.nodes || [];
      orders.push(...nodes);

      if (!orderPage?.pageInfo?.hasNextPage || !orderPage?.pageInfo?.endCursor) {
        break;
      }
      afterCursor = orderPage.pageInfo.endCursor;
    }

    let fitlineOrdersCount = 0;
    let fitlineSalesAmount = 0;
    let fitlineItemsSold = 0;
    let fitlineReturnedItems = 0;
    let baselineItemsSold = 0;
    let baselineReturnedItems = 0;

    for (const order of orders) {
      const refundedQtyByLineItem = new Map();
      for (const refund of order.refunds || []) {
        for (const rli of refund.refundLineItems?.nodes || []) {
          const lineId = rli.lineItem?.id;
          if (!lineId) continue;
          refundedQtyByLineItem.set(
            lineId,
            (refundedQtyByLineItem.get(lineId) || 0) + (rli.quantity || 0),
          );
        }
      }

      let orderHasFitline = false;
      for (const item of order.lineItems?.nodes || []) {
        const hasRecoAttr = (item.customAttributes || []).some(
          (attr) => attr.key === "_fitline_reco" && attr.value,
        );
        const qty = item.quantity || 0;
        const refundedQty = refundedQtyByLineItem.get(item.id) || 0;
        const amount = Number.parseFloat(
          item.originalTotalSet?.shopMoney?.amount || "0",
        );

        if (hasRecoAttr) {
          orderHasFitline = true;
          fitlineSalesAmount += Number.isNaN(amount) ? 0 : amount;
          fitlineItemsSold += qty;
          fitlineReturnedItems += refundedQty;
        } else {
          baselineItemsSold += qty;
          baselineReturnedItems += refundedQty;
        }
      }

      if (orderHasFitline) {
        fitlineOrdersCount += 1;
      }
    }

    const fitlineReturnRate =
      fitlineItemsSold > 0
        ? Number(((fitlineReturnedItems / fitlineItemsSold) * 100).toFixed(1))
        : 0;
    const baselineReturnRate =
      baselineItemsSold > 0
        ? Number(((baselineReturnedItems / baselineItemsSold) * 100).toFixed(1))
        : 0;

    return {
      fitlineOrdersCount,
      fitlineSalesAmount,
      currencyCode,
      fitlineReturnRate,
      baselineReturnRate,
    };
  } catch (error) {
    if (error instanceof Response) throw error;
    return emptyResult;
  }
}

export async function syncPublishedGuidesMetafield(admin, guides) {
  try {
    const appDataRes = await admin.graphql(
      `#graphql
      query FitlineCurrentAppInstallation {
        currentAppInstallation {
          id
        }
      }`,
    );
    const appDataJson = await appDataRes.json();
    const ownerId = appDataJson?.data?.currentAppInstallation?.id;
    if (!ownerId) return;

    const compactGuides = guides.map((g) => ({
      id: g.id,
      title: g.title,
      selectionMode: g.selectionMode,
      productIds: g.productIds,
      unit: g.unit,
      placement: g.placement,
      buttonLabel: g.buttonLabel,
    }));

    await admin.graphql(
      `#graphql
      mutation FitlineSetAppMetafield($metafields: [MetafieldsSetInput!]!) {
        metafieldsSet(metafields: $metafields) {
          userErrors {
            field
            message
          }
        }
      }`,
      {
        variables: {
          metafields: [
            {
              namespace: "fitline",
              key: "published_guides",
              type: "json",
              ownerId,
              value: JSON.stringify(compactGuides),
            },
          ],
        },
      },
    );
  } catch (error) {
    if (error instanceof Response) throw error;
    // Non-fatal sync
  }
}

export async function uploadImageToShopifyFiles(
  admin,
  { filename, mimeType, base64Data },
) {
  try {
    const buffer = Buffer.from(base64Data, "base64");
    const stagedRes = await admin.graphql(
      `#graphql
      mutation FitlineStagedUploadsCreate($input: [StagedUploadInput!]!) {
        stagedUploadsCreate(input: $input) {
          stagedTargets {
            url
            resourceUrl
            parameters {
              name
              value
            }
          }
          userErrors {
            field
            message
          }
        }
      }`,
      {
        variables: {
          input: [
            {
              filename: filename || "fitline-diagram.png",
              mimeType: mimeType || "image/png",
              httpMethod: "POST",
              resource: "FILE",
              fileSize: String(buffer.length),
            },
          ],
        },
      },
    );

    const stagedJson = await stagedRes.json();
    if (stagedJson?.data?.stagedUploadsCreate?.userErrors?.length > 0) {
      return null;
    }
    const target = stagedJson?.data?.stagedUploadsCreate?.stagedTargets?.[0];
    if (!target?.url || !target?.resourceUrl) {
      return null;
    }

    const formData = new FormData();
    for (const param of target.parameters || []) {
      formData.append(param.name, param.value);
    }
    formData.append(
      "file",
      new Blob([buffer], { type: mimeType || "image/png" }),
      filename || "fitline-diagram.png",
    );

    const uploadRes = await fetch(target.url, {
      method: "POST",
      body: formData,
    });
    if (!uploadRes.ok) {
      return null;
    }

    const fileRes = await admin.graphql(
      `#graphql
      mutation FitlineFileCreate($files: [FileCreateInput!]!) {
        fileCreate(files: $files) {
          files {
            id
            ... on MediaImage {
              image {
                url
              }
            }
          }
          userErrors {
            field
            message
          }
        }
      }`,
      {
        variables: {
          files: [
            {
              alt: "Fitline measurement diagram",
              contentType: "IMAGE",
              originalSource: target.resourceUrl,
            },
          ],
        },
      },
    );

    const fileJson = await fileRes.json();
    if (fileJson?.data?.fileCreate?.userErrors?.length > 0) {
      return null;
    }
    const createdFile = fileJson?.data?.fileCreate?.files?.[0];
    if (createdFile?.image?.url) {
      return createdFile.image.url;
    }

    const fileId = createdFile?.id;
    if (!fileId) return null;

    for (let attempt = 0; attempt < 6; attempt += 1) {
      await new Promise((resolve) => setTimeout(resolve, 700));
      const pollRes = await admin.graphql(
        `#graphql
        query FitlinePollFile($id: ID!) {
          node(id: $id) {
            ... on MediaImage {
              fileStatus
              image {
                url
              }
            }
          }
        }`,
        { variables: { id: fileId } },
      );
      const pollJson = await pollRes.json();
      const cdnUrl = pollJson?.data?.node?.image?.url;
      if (cdnUrl) return cdnUrl;
      if (pollJson?.data?.node?.fileStatus === "FAILED") return null;
    }

    return null;
  } catch (error) {
    if (error instanceof Response) throw error;
    return null;
  }
}
