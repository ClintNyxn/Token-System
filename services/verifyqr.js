const crypto = require("crypto");
const prisma = require("../lib/prisma");

async function handleVerifyQr(req, res) {
  try {
    const { couponToken } = req.body;

    if (!couponToken) {
      return res.status(400).json({ message: "Coupon token is required" });
    }

    // Hash the scanned token
    const tokenHash = crypto .createHash("sha256") .update(couponToken) .digest("hex");

    // Find and redeem the coupon atomically
    const result = await prisma.coupons.updateMany({
      where: {
        token_hash: tokenHash,
        status: "unused",
        date: new Date( new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" }) + "T00:00:00.000Z")
      },
      data: {
        status: "used"
      }
    });

    if (result.count === 0) {
      return res.status(400).json({
        message: "Invalid, expired, or already used coupon"
      });
    }

    return res.status(200).json({
      message: "Coupon verified successfully"
    });

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Internal server error"
    });
  }
}

module.exports = handleVerifyQr