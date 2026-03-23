import { prisma } from "../config/db.js";


//Mayor 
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

//Executives

export { getCurrentMayor, getPastMayors};