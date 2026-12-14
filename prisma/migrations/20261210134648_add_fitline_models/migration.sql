-- CreateTable
CREATE TABLE "ShopSettings" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "shop" TEXT NOT NULL,
    "storeCountry" TEXT NOT NULL DEFAULT 'India',
    "defaultUnit" TEXT NOT NULL DEFAULT 'cm',
    "defaultSizeStandard" TEXT NOT NULL DEFAULT 'IN',
    "plan" TEXT NOT NULL DEFAULT 'free',
    "billingCycle" TEXT NOT NULL DEFAULT 'monthly',
    "subscriptionId" TEXT,
    "aiImportsUsed" INTEGER NOT NULL DEFAULT 0,
    "aiRecosUsed" INTEGER NOT NULL DEFAULT 0,
    "aiRecosResetAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "themeEmbedEnabled" BOOLEAN NOT NULL DEFAULT false,
    "reviewDismissed" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "SizeGuide" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "shop" TEXT NOT NULL,
    "title" TEXT NOT NULL DEFAULT 'Apparel',
    "templateId" TEXT NOT NULL DEFAULT 'apparel',
    "status" TEXT NOT NULL DEFAULT 'draft',
    "selectionMode" TEXT NOT NULL DEFAULT 'all',
    "productIdsJson" TEXT NOT NULL DEFAULT '[]',
    "unit" TEXT NOT NULL DEFAULT 'cm',
    "measurementsJson" TEXT NOT NULL DEFAULT '["Chest","Waist","Length"]',
    "intlSystemsJson" TEXT NOT NULL DEFAULT '["US","UK"]',
    "rowsJson" TEXT NOT NULL DEFAULT '[]',
    "imageUrl" TEXT,
    "imagePlacement" TEXT NOT NULL DEFAULT 'How to measure tab',
    "imageCaption" TEXT NOT NULL DEFAULT '',
    "placement" TEXT NOT NULL DEFAULT 'popup',
    "buttonLabel" TEXT NOT NULL DEFAULT 'Size guide',
    "primaryColor" TEXT NOT NULL DEFAULT '#2563EB',
    "textColor" TEXT NOT NULL DEFAULT '#1E3A5F',
    "fontFamily" TEXT NOT NULL DEFAULT 'inherit',
    "tableStyle" TEXT NOT NULL DEFAULT 'plain',
    "corners" TEXT NOT NULL DEFAULT 'soft',
    "removeBranding" BOOLEAN NOT NULL DEFAULT false,
    "customCss" TEXT NOT NULL DEFAULT '',
    "autoCountryUnits" BOOLEAN NOT NULL DEFAULT true,
    "autoTranslate" BOOLEAN NOT NULL DEFAULT true,
    "fitEnabled" BOOLEAN NOT NULL DEFAULT true,
    "measurementsEnabled" BOOLEAN NOT NULL DEFAULT true,
    "askMeasurementsJson" TEXT NOT NULL DEFAULT '["Chest","Waist"]',
    "quickFitEnabled" BOOLEAN NOT NULL DEFAULT true,
    "quickFitQuestionsJson" TEXT NOT NULL DEFAULT '["Age","Body shape","Fit preference"]',
    "brandCompareEnabled" BOOLEAN NOT NULL DEFAULT true,
    "brandsJson" TEXT NOT NULL DEFAULT '[]',
    "rememberEnabled" BOOLEAN NOT NULL DEFAULT true,
    "rememberDays" INTEGER NOT NULL DEFAULT 90,
    "saveToAccount" BOOLEAN NOT NULL DEFAULT true,
    "saveTickedDefault" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "AnalyticsEvent" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "shop" TEXT NOT NULL,
    "guideId" TEXT,
    "productId" TEXT,
    "visitorId" TEXT NOT NULL,
    "eventType" TEXT NOT NULL,
    "method" TEXT,
    "recommendedSize" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateIndex
CREATE UNIQUE INDEX "ShopSettings_shop_key" ON "ShopSettings"("shop");

-- CreateIndex
CREATE INDEX "SizeGuide_shop_idx" ON "SizeGuide"("shop");

-- CreateIndex
CREATE INDEX "SizeGuide_shop_status_idx" ON "SizeGuide"("shop", "status");

-- CreateIndex
CREATE INDEX "AnalyticsEvent_shop_createdAt_idx" ON "AnalyticsEvent"("shop", "createdAt");

-- CreateIndex
CREATE INDEX "AnalyticsEvent_shop_eventType_createdAt_idx" ON "AnalyticsEvent"("shop", "eventType", "createdAt");
