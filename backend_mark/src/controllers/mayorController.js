import { NEWDATE } from "mysql/lib/protocol/constants/types.js";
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

const addmayor = async (req, res) => {
    const { name, status, term } = req.body;

    try {
        if (!name || !status || !term) {
            return res.status(400).json({ message: "Missing required fields" });
        }

        const mayor = await prisma.mayor.create({
            data: {
                name,
                status,
                term,
                createdAt: new Date()

            }
        });

        res.status(201).json({
            message: "Mayor created successfully",
            data: mayor
        });

    } catch (error) {
        console.error("Error in addMayor:", error);
        res.status(500).json({ message: "Internal server error" });
    }
};

export { getmayor, addmayor };