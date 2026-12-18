require("dotenv").config();
const { z } = require("zod");
const bcrypt = require("bcrypt");
const prisma = require("../lib/prisma");
const jwt = require("jsonwebtoken");

const loginUser = z.object({
  urn: z
    .string()
    .trim()
    .transform((val) => val.toUpperCase()),
  password: z.string().min(8),
});

async function handleLogin(req, res) {
  try {
    const result = loginUser.safeParse(req.body);

    if (!result.success) {
      return res.json(result.error)
    }

    const user = await prisma.users.findUnique({
      where: { urn: result.data.urn },
    });

    if (!user || !(await bcrypt.compare(result.data.password, user.password))) {
      return res.status(400).json({"error":"invalid credentials"});
    }

    const token = jwt.sign(
      { sub: user.urn }, 
      process.env.JWT_SECRET, 
      {expiresIn: "1h"}
    );

    res.cookie("access_token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 1000,
      path: "/",
    });
    return res.status(200).json({ message: "Successful login" });

  } catch (err) {
    console.log(err);
    res.status(500).json({"error": "internal server error"});
  }
}

module.exports = handleLogin;
