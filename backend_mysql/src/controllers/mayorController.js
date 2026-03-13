import { prisma } from "../config/db.js";

const getMayors = async (req, res) => {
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

const getPastMayors = async (req, res) => {
    try {

        const mayors = await prisma.mayor.findMany({
            where: {
                status: "PAST"
            }
        });

        if (mayors.length === 0) {
            return res.status(404).json({ message: "No past mayors found" });
        }

        res.status(200).json({
            message: "Success",
            data: mayors
        });
        
    } catch (error) {
        console.error("Error in getPastMayors:", error);
        res.status(500).json({ message: "Internal server error" });
    }
}

const getCurrentMayor = async (req, res) => {
    try {
        
        const mayor = await prisma.mayor.findFirst({
            where: {
                status: "CURRENT"
            }
        });
        if (!mayor) {
            return res.status(404).json({ message: "No current mayor found" });
        }
        res.json({
            message: "Success",
            data: mayor
        });
    } catch (error) {
        console.error("Error in getCurrentMayor:", error);
        res.status(500).json({ message: "Internal server error" });
    }
}



const addMayor = async (req, res) => {
    const { fullname, startedAt, status, term } = req.body;

    try {
        if (!fullname || !status || !term) {
            return res.status(400).json({ message: "Missing required fields" });
        }

        if (status === "CURRENT") {
            const existing = await prisma.mayor.findFirst({ where: { status: "CURRENT" } });
            if (existing) {
                return res.status(409).json({ message: "A current mayor already exists. Set the existing mayor to PAST before adding a new one." });
            }
        }

        const mayor = await prisma.mayor.create({
            data: {
                fullname,
                photo: req.file ? req.file.buffer : null,
                startedAt: startedAt ? new Date(startedAt) : null,
                status,
                term,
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

export { getMayors, getCurrentMayor, addMayor, getPastMayors };