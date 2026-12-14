import db from "../db.server";
import { authenticate } from "../shopify.server";

export const action = async ({ request }) => {
  const { shop, topic } = await authenticate.webhook(request);

  switch (topic) {
    case "CUSTOMERS_DATA_REQUEST":
      // Fitline stores shopper saved sizes only in browser localStorage and does not persist customer PII in its database.
      break;
    case "CUSTOMERS_REDACT":
      // No customer PII tables are stored by Fitline.
      break;
    case "SHOP_REDACT":
      await db.$transaction([
        db.analyticsEvent.deleteMany({ where: { shop } }),
        db.sizeGuide.deleteMany({ where: { shop } }),
        db.shopSettings.deleteMany({ where: { shop } }),
        db.session.deleteMany({ where: { shop } }),
      ]);
      break;
    default:
      break;
  }

  return new Response(null, { status: 200 });
};
