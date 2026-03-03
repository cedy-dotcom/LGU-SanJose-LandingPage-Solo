import { prisma } from "../config/db.js"; // make sure this points to your Prisma client

const getmayor = async (req, res) => {
  try {
    // Fetch all rows from the mayor table
    const users = await prisma.user.findMany();

    // Send the data as JSON
    res.json({
      message: "Success",
      data: users
    });
  } catch (error) {
    console.error("Error fetching mayors:", error);
    res.status(500).json({
      message: "Something went wrong",
      error: error.message
    });
  }
};

export { getmayor };