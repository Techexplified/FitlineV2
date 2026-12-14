import { authenticate } from "../shopify.server";
import {
  findMatchingGuideForProduct,
  getOrCreateShopSettings,
  recordAnalyticsEvent,
} from "../lib/guide-repository.server";

export const loader = async ({ request }) => {
  const { session } = await authenticate.public.appProxy(request);
  const url = new URL(request.url);
  const shop = session?.shop || url.searchParams.get("shop") || "";
  const rawProductId = url.searchParams.get("product_id") || "";
  const productGid = rawProductId.startsWith("gid://")
    ? rawProductId
    : rawProductId
      ? `gid://shopify/Product/${rawProductId}`
      : "";

  if (!shop) {
    return Response.json({ guide: null }, { status: 400 });
  }

  const [settings, guide] = await Promise.all([
    getOrCreateShopSettings(shop),
    findMatchingGuideForProduct(shop, productGid),
  ]);

  return Response.json({
    guide,
    plan: settings.plan,
    storeCountry: settings.storeCountry,
  });
};

export const action = async ({ request }) => {
  const { session } = await authenticate.public.appProxy(request);
  const url = new URL(request.url);
  const shop = session?.shop || url.searchParams.get("shop") || "";
  if (!shop) {
    return Response.json({ ok: false }, { status: 400 });
  }

  let body = {};
  try {
    body = await request.json();
  } catch {
    body = {};
  }

  const eventType = String(body.eventType || "");
  if (!eventType) {
    return Response.json({ ok: false }, { status: 400 });
  }

  await recordAnalyticsEvent({
    shop,
    guideId: body.guideId ? String(body.guideId) : null,
    productId: body.productId ? String(body.productId) : null,
    visitorId: body.visitorId ? String(body.visitorId) : "anonymous",
    eventType,
    method: body.method ? String(body.method) : null,
    recommendedSize: body.recommendedSize ? String(body.recommendedSize) : null,
  });

  return Response.json({ ok: true });
};
