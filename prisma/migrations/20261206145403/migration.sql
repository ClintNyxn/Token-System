-- CreateTable
CREATE TABLE "coupons" (
    "id" SERIAL NOT NULL,
    "date" DATE NOT NULL,
    "urn" TEXT NOT NULL,
    "meal" TEXT NOT NULL,
    "token_hash" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'unused',

    CONSTRAINT "coupons_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "coupons_token_hash_key" ON "coupons"("token_hash");

-- CreateIndex
CREATE UNIQUE INDEX "coupons_urn_meal_date_key" ON "coupons"("urn", "meal", "date");
