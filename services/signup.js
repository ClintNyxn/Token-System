const { z } = require("zod");
const bcrypt = require("bcrypt");
const prisma = require('../lib/prisma')

const signUpUser = z.object({
  urn: z .string() .trim() .length(10) .transform((val) => val.toUpperCase()),
  username: z.string().trim(),
  password: z.string().min(8),
});

async function handleSignup(req, res) {
  try {
    const result = signUpUser.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json(result.error);
    }
    
    const urnEligible = await prisma.students.findUnique({
      where:{urn:result.data.urn}
    })
    
    if (!urnEligible){
      return res.status(400).send("This URN doesn't exist")
    }

    const urnExists = await prisma.users.findUnique({
      where: { urn: result.data.urn },
    });

    if (urnExists) {
      return res.json({ message: "This URN is already registered , try to login" });
    }

    const hash = await bcrypt.hash(result.data.password, 10);
    await prisma.users.create({
      data: {
        urn: result.data.urn,
        password: hash,
      },
    });

    res .status(201) .json({ message: "New user has been added to database" });

  } catch (err) {
    console.log(err)
    res.status(500).send("Internal Server Error");
  }
}

module.exports = handleSignup;
