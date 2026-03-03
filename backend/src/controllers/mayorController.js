import { prisma } from "../config/db.js";

const getmayor = async (req, res) => {
  try {
    const mayors = await prisma.mayor.findMany();

    res.json({
      message: "Success",
      data: mayors
    });

  } catch (error) {
    console.error("Error in getMayor:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export { getmayor };