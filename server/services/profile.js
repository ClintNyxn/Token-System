const prisma = require("../lib/prisma");

async function handleProfile(req, res) {
  try {
    const student = await prisma.students.findUnique({
      where: {
        urn: req.user.urn,
      },
      select: {
        urn: true,
        username: true,
      },
    });

    if (!student) {
      return res.status(404).json({
        message: "Student not found",
      });
    }

    return res.status(200).json(student);
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
}

module.exports = handleProfile;