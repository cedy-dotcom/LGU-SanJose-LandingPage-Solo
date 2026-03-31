import { prisma } from "../config/db.js";
import fs from "fs";
import path from "path";

const getExecutives = async (req, res) => {
    try {
        const executive = await prisma.executives.findMany();

        res.json({
            message: "success",
            data: executive
        });

    } catch (error) {
        console.error("Error executives not found", error);
        res.status(500).json({message: "Internal Server Error"});
    }
}

const getViceMayor = async (req, res) => {
    try {
        const vice_mayor = await prisma.executives.findFirst({
            where: {
                status: "CURRENT",
                position: "VICE_MAYOR",
                
            }
        });

        if(!vice_mayor){
            return res.status(404).json({message: "No Current Vice Mayor Found"});
        };

        res.json({
            message: "success",
            data: vice_mayor
        });

    } catch (error) {
        console.error("Error executives not found", error);
        res.status(500).json({message: "Internal Server Error"});
    }
}

const getPastViceMayor = async (req, res) => {
    try {
        const vice_mayor = await prisma.executives.findMany({
            where: {
                status: "PAST",
                position: "VICE_MAYOR",
            }
        });

        if(vice_mayor.length === 0){
            return res.status(404).json({message: "No Past Vice Mayor Found"});
        };

        res.json({
            message: "success",
            data: vice_mayor
        });

    } catch (error) {
        console.error("Error executives not found", error);
        res.status(500).json({message: "Internal Server Error"});
    }
}

const getMunicipalCouncilor = async (req, res) => {
    try {
        const councilor = await prisma.executives.findMany({
            where: {
                position: "MUNICIPAL_COUNCILOR",
                status: "CURRENT"
            }
        });

        if(councilor.length === 0){
            return res.status(404).json({message: "No Current Municipal Councilor Found"});
        };

        res.json({
            message: "success",
            data: councilor
        });
    } catch (error) {
        console.error("Error Executive not found", error);
        res.status(500).json({message: "Internal Server Error"})
    }
}

const getPastMunicipalCouncilor = async (req, res) => {
    try {
        const councilor = await prisma.executives.findMany({
            where: {
                position: "MUNICIPAL_COUNCILOR",
                status: "PAST"
            }
        });

        if(councilor.length === 0){
            return res.status(404).json({message: "No Past Municipal Councilor Found"});
        };

        res.json({
            message: "success",
            data: councilor
        });
    } catch (error) {
        console.error("Error Executive not found", error);
        res.status(500).json({message: "Internal Server Error"})
    }
}

const addExecutives = async (req, res) => {
    const { fullname, startedAt, position, term, status } = req.body;

    try {
        // ✅ Validate required fields
        if (!fullname || !position || !term || !status) {
            if (req.file) fs.unlinkSync(req.file.path);
            return res.status(400).json({ message: "Missing required fields" });
        };

        // ✅ Enforce limits ONLY if status is CURRENT
        if (status === "CURRENT") {

            // 🔹 Limit: 1 Vice Mayor
            if (position === "VICE_MAYOR") {
                const viceMayorCount = await prisma.executives.count({
                    where: {
                        position: "VICE_MAYOR",
                        status: "CURRENT",
                    },
                });

                if (viceMayorCount >= 1) {
                    if (req.file) fs.unlinkSync(req.file.path);
                    return res.status(400).json({
                        message: "There is already a current Vice Mayor. Set them to past first.",
                    });
                }
            }

            // 🔹 Limit: 8 Municipal Councillors
            if (position === "MUNICIPAL_COUNCILOR") {
                const councillorCount = await prisma.executives.count({
                    where: {
                        position: "MUNICIPAL_COUNCILOR",
                        status: "CURRENT",
                    },
                });

                if (councillorCount >= 8) {
                    if (req.file) fs.unlinkSync(req.file.path);
                    return res.status(400).json({
                        message: "Maximum of 8 current Municipal Councilors reached.",
                    });
                }
            }
        };

        // ✅ Handle uploaded photo
        const photoPath = req.file ? `/uploads/${req.file.filename}` : null;

        // ✅ Create executive
        const executive = await prisma.executives.create({
            data: {
                fullname,
                position,
                term,
                status,
                startedAt: startedAt ? new Date(startedAt) : null,
                photo: photoPath,
            },
        });

        res.json({
            message: "success",
            data: executive
        });

    } catch (error) {
        // Delete file if something went wrong
        if (req.file) fs.unlinkSync(req.file.path);
            console.error("Error in addMayor:", error);
            res.status(500).json({ message: "Internal server error" });
    }
}

const deleteExecutives = async (req, res) => {
    const { id } = req.params;

    if (!id) return res.status(400).json({ message: "ID not found" });

    try {
        const existingExecutive = await prisma.executives.findUnique({
            where: { id }
        });

        if (!existingExecutive) return res.status(404).json({ message: "Executive not found" });

        // delete photo from uploads if it exists
            if (existingExecutive.photo) {
              const photoPath = path.join(process.cwd(), "src", existingExecutive.photo);
              try {
                if (fs.existsSync(photoPath)) {
                  fs.unlinkSync(photoPath);
                  console.log("Photo deleted:", existingExecutive.photo);
                } else {
                  console.log("Photo not found:", photoPath);
                }
              } catch (err) {
                console.error("Error deleting photo:", err);
              }
            }
        
        await prisma.executives.delete({
            where: { id }
        });

        res.status(200).json({ message: "Successfully Deleted" });

    } catch (error) {
        console.error("Error in deleteExecutives:", error);
        res.status(500).json({ message: "Internal server error" });
    }
}

const updateExecutives = async (req, res) => {
    const { id } = req.params;

    if (!id) return res.status(400).json({ message: "ID not found" });

    try {
        const executive = await prisma.executives.findUnique({
            where: { id}
        });

        if (!executive) return res.status(404).json({ message: "Executive not found" });

        // remove id from body
        const { id: _, ...safeData } = req.body;

        let updateData = { ...safeData };
        
        if (updateData.startedAt) {
            updateData.startedAt = new Date(updateData.startedAt); // convert to Date
        };

        if (req.file) {
            const newPhoto = `/uploads/${req.file.filename}`;
          
        
            updateData.photo = newPhoto;
        
            // delete old photo if it exists
            if (executive?.photo) {
              const oldPath = path.join(
                process.cwd(),
                "src",
                executive.photo
              );
        
              try {
                if (fs.existsSync(oldPath)) {
                  fs.unlinkSync(oldPath);
                  console.log("Old photo deleted:", executive.photo);
                } else {
                  console.log("Old photo not found:", oldPath);
                }
              } catch (err) {
                console.error("Error deleting old photo:", err);
              }
            }
        };

        await prisma.executives.update({
            where: { id },
            data: updateData,
        });

            res.status(200).json({ message: "Successfully Updated" });

    } catch (error) {
        console.error("Error in updateExecutives:", error);
        res.status(500).json({ message: "Internal server error" });
    }
}

export { getExecutives, getViceMayor, getPastViceMayor, getMunicipalCouncilor, getPastMunicipalCouncilor, addExecutives, deleteExecutives, updateExecutives };