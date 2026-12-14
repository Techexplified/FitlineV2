import prisma from "../db.server";
import {
  COUNTRY_DEFAULTS,
  INITIAL_BRANDS,
  PLAN_CONFIG,
  safeJsonParse,
  TEMPLATES,
} from "./fitline-constants";

export async function getOrCreateShopSettings(shop, shopContext = null) {
  let settings = await prisma.shopSettings.findUnique({ where: { shop } });

  if (!settings) {
    const matchedCountry =
      COUNTRY_DEFAULTS.find(
        (c) =>
          c.name.toLowerCase() ===
          (shopContext?.countryName || "").toLowerCase(),
      ) || COUNTRY_DEFAULTS[0];

    settings = await prisma.shopSettings.create({
      data: {
        shop,
        storeCountry: shopContext?.countryName || matchedCountry.name,
        defaultUnit: matchedCountry.unit,
        defaultSizeStandard: matchedCountry.sizeStandard,
        themeEmbedEnabled: Boolean(shopContext?.themeEmbedEnabled),
      },
    });
  } else if (
    shopContext &&
    typeof shopContext.themeEmbedEnabled === "boolean" &&
    settings.themeEmbedEnabled !== shopContext.themeEmbedEnabled
  ) {
    settings = await prisma.shopSettings.update({
      where: { shop },
      data: { themeEmbedEnabled: shopContext.themeEmbedEnabled },
    });
  }

  return settings;
}

export async function updateShopSettings(shop, data) {
  await getOrCreateShopSettings(shop);
  return prisma.shopSettings.update({
    where: { shop },
    data,
  });
}

export function serializeGuide(guide) {
  const defaultTemplate =
    TEMPLATES.find((t) => t.id === guide.templateId) || TEMPLATES[0];

  return {
    id: guide.id,
    shop: guide.shop,
    title: guide.title,
    templateId: guide.templateId,
    status: guide.status,
    selectionMode: guide.selectionMode,
    productIds: safeJsonParse(guide.productIdsJson, []),
    unit: guide.unit,
    measurements: safeJsonParse(
      guide.measurementsJson,
      defaultTemplate.measurements,
    ),
    intlSystems: safeJsonParse(guide.intlSystemsJson, ["US", "UK"]),
    rows: safeJsonParse(guide.rowsJson, defaultTemplate.rows),
    imageUrl: guide.imageUrl || null,
    imagePlacement: guide.imagePlacement,
    imageCaption: guide.imageCaption,
    placement: guide.placement,
    buttonLabel: guide.buttonLabel,
    primaryColor: guide.primaryColor,
    textColor: guide.textColor,
    fontFamily: guide.fontFamily,
    tableStyle: guide.tableStyle,
    corners: guide.corners,
    removeBranding: guide.removeBranding,
    customCss: guide.customCss,
    autoCountryUnits: guide.autoCountryUnits,
    autoTranslate: guide.autoTranslate,
    fitEnabled: guide.fitEnabled,
    measurementsEnabled: guide.measurementsEnabled,
    askMeasurements: safeJsonParse(guide.askMeasurementsJson, [
      "Chest",
      "Waist",
    ]),
    quickFitEnabled: guide.quickFitEnabled,
    quickFitQuestions: safeJsonParse(guide.quickFitQuestionsJson, [
      "Age",
      "Body shape",
      "Fit preference",
    ]),
    brandCompareEnabled: guide.brandCompareEnabled,
    brands: safeJsonParse(guide.brandsJson, INITIAL_BRANDS),
    rememberEnabled: guide.rememberEnabled,
    rememberDays: guide.rememberDays,
    saveToAccount: guide.saveToAccount,
    saveTickedDefault: guide.saveTickedDefault,
    createdAt: guide.createdAt,
    updatedAt: guide.updatedAt,
  };
}

export async function createDraftGuide(shop, settings) {
  const defaultTemplate = TEMPLATES[0];
  const defaultIntl = ["US", "UK"];
  if (
    settings?.defaultSizeStandard &&
    !defaultIntl.includes(settings.defaultSizeStandard)
  ) {
    defaultIntl[1] = settings.defaultSizeStandard;
  }

  const guide = await prisma.sizeGuide.create({
    data: {
      shop,
      title: defaultTemplate.title,
      templateId: defaultTemplate.id,
      status: "draft",
      selectionMode: "all",
      productIdsJson: "[]",
      unit: settings?.defaultUnit === "inches" ? "inches" : "cm",
      measurementsJson: JSON.stringify(defaultTemplate.measurements),
      intlSystemsJson: JSON.stringify(defaultIntl),
      rowsJson: JSON.stringify(defaultTemplate.rows),
      brandsJson: JSON.stringify(INITIAL_BRANDS),
    },
  });

  return serializeGuide(guide);
}

export async function getGuideByIdOrDraft(shop, guideId, settings) {
  if (guideId) {
    const found = await prisma.sizeGuide.findFirst({
      where: { id: guideId, shop },
    });
    if (found) return serializeGuide(found);
  }

  const latestDraft = await prisma.sizeGuide.findFirst({
    where: { shop, status: "draft" },
    orderBy: { updatedAt: "desc" },
  });
  if (latestDraft) return serializeGuide(latestDraft);

  return createDraftGuide(shop, settings);
}

export async function listPublishedGuides(shop) {
  const guides = await prisma.sizeGuide.findMany({
    where: { shop, status: "published" },
    orderBy: { updatedAt: "desc" },
  });
  return guides.map(serializeGuide);
}

export async function findMatchingGuideForProduct(shop, productGid) {
  const guides = await listPublishedGuides(shop);
  if (guides.length === 0) return null;

  if (productGid) {
    const specificMatch = guides.find(
      (guide) =>
        guide.selectionMode === "specific" &&
        guide.productIds.includes(productGid),
    );
    if (specificMatch) return specificMatch;
  }

  return guides.find((guide) => guide.selectionMode === "all") || guides[0];
}

export async function duplicateGuide(shop, guideId, planId) {
  const plan = PLAN_CONFIG[planId] || PLAN_CONFIG.free;
  const published = await listPublishedGuides(shop);
  if (published.length >= plan.maxGuides) {
    return {
      error: `Guide limit reached (${published.length} of ${plan.maxGuides}). Upgrade your plan to add more.`,
    };
  }

  const source = await prisma.sizeGuide.findFirst({
    where: { id: guideId, shop },
  });
  if (!source) {
    return { error: "Size guide not found." };
  }

  const clone = { ...source };
  delete clone.id;
  delete clone.createdAt;
  delete clone.updatedAt;
  const created = await prisma.sizeGuide.create({
    data: {
      ...clone,
      title: `${source.title} (Copy)`,
      status: "published",
    },
  });
  return { guide: serializeGuide(created) };
}

export async function deleteGuide(shop, guideId) {
  await prisma.sizeGuide.deleteMany({
    where: { id: guideId, shop },
  });
}

export async function recordAnalyticsEvent({
  shop,
  guideId,
  productId,
  visitorId,
  eventType,
  method,
  recommendedSize,
}) {
  await prisma.analyticsEvent.create({
    data: {
      shop,
      guideId: guideId || null,
      productId: productId || null,
      visitorId: visitorId || "anonymous",
      eventType,
      method: method || null,
      recommendedSize: recommendedSize || null,
    },
  });

  if (eventType === "recommendation_shown") {
    await prisma.shopSettings.updateMany({
      where: { shop },
      data: {
        aiRecosUsed: { increment: 1 },
      },
    });
  }
}

export async function getFunnelAndMethodMetrics(shop, sinceDate) {
  const events = await prisma.analyticsEvent.findMany({
    where: {
      shop,
      createdAt: { gte: sinceDate },
    },
    select: {
      eventType: true,
      visitorId: true,
      productId: true,
      method: true,
    },
  });

  const visitorsByEvent = {
    guide_opened: new Set(),
    find_size_started: new Set(),
    recommendation_shown: new Set(),
    add_to_cart: new Set(),
  };

  const methodCounts = {
    quick_fit: 0,
    measurements: 0,
    brand: 0,
  };

  for (const evt of events) {
    const key = `${evt.visitorId}:${evt.productId || "global"}`;
    if (visitorsByEvent[evt.eventType]) {
      visitorsByEvent[evt.eventType].add(key);
    }
    if (
      evt.eventType === "recommendation_shown" &&
      evt.method &&
      Object.prototype.hasOwnProperty.call(methodCounts, evt.method)
    ) {
      methodCounts[evt.method] += 1;
    }
  }

  return {
    opened: visitorsByEvent.guide_opened.size,
    started: visitorsByEvent.find_size_started.size,
    recommended: visitorsByEvent.recommendation_shown.size,
    addedToCart: visitorsByEvent.add_to_cart.size,
    methodCounts,
  };
}
