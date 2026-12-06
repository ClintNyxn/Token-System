const getMeal = require("./utils/getMeal");
const crypto = require("crypto");
const prisma = require("../lib/prisma");

async function handleGenerate(req, res) {
  try {
    const { currentMeal, nextMeal } = getMeal();
    const date = new Date(
      new Date().toLocaleDateString("en-CA", {
        timeZone: "Asia/Kolkata",
      }) + "T00:00:00.000Z",
    );

    if (!currentMeal) {
      return res.status(400).json({ message: "Not meal time yet", nextMeal });
    }

    const urn = req.user.urn;

    const existingCoupon = await prisma.coupons.findUnique({
      where: {
        urn_meal_date: { urn, meal: currentMeal.name, date },
      },
    });

    if (existingCoupon?.status === "used") {
      return res.status(400).json({ message: "Coupon already redeemed" });
    }

    const couponToken = crypto.randomBytes(32).toString("hex");
    const tokenHash = crypto
      .createHash("sha256")
      .update(couponToken)
      .digest("hex");

    if (existingCoupon) {
      await prisma.coupons.update({
        where: { id: existingCoupon.id },
        data: { token_hash: tokenHash },
      });
    } else {
      await prisma.coupons.create({
        data: { urn, meal: currentMeal.name, date, token_hash: tokenHash },
      });
    }

    return res.status(200).json({
      message: "QR generated",
      couponToken,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
}

module.exports = handleGenerate;
