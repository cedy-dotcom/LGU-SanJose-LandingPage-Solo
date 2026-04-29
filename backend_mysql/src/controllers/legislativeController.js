import { prisma } from "../config/db.js";
import fs from "fs";
import path from "path";

const getLegislatives = async (req, res) => {
    try {
        const legislative = await prisma.legislative.findMany();

        res.json({
            message: "success",
            data: legislative
        });

    } catch (error) {
        console.error("Error legislative not found", error);
        res.status(500).json({message: "Internal Server Error"});
    }
}

const getCurrentLegislatives = async (req, res) => {
    try {
        const legislative = await prisma.legislative.findMany({
            where: {
                status: "CURRENT"
            }
        });

        if(legislative.length === 0){
            return res.status(404).json({message: "No Current Legislators Found"});
        };

        res.json({
            message: "success",
            data: legislative
        });

    } catch (error) {
        console.error("Error legislative not found", error);
        res.status(500).json({message: "Internal Server Error"});
    }
}

const getPastLegislatives = async (req, res) => {
    try {
        const legislative = await prisma.legislative.findMany({
            where: {
                status: "PAST"
            }
        });

        if(legislative.length === 0){
            return res.status(404).json({message: "No Past Legislators Found"});
        };

        res.json({
            message: "success",
            data: legislative
        });

    } catch (error) {
        console.error("Error legislative not found", error);
        res.status(500).json({message: "Internal Server Error"});
    }
}

const addLegislative = async (req, res) => {
    const { fullname, startedAt, position, term, status } = req.body;

    try {
        // ✅ Validate required fields
        if (!fullname || !position || !term || !status) {
            if (req.file) fs.unlinkSync(req.file.path);
            return res.status(400).json({ message: "Missing required fields" });
        };

        // ✅ Handle uploaded photo
        const photoPath = req.file ? `/uploads/${req.file.filename}` : null;

        // ✅ Create legislative
        const legislative = await prisma.legislative.create({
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
            data: legislative
        });

    } catch (error) {
        // Delete file if something went wrong
        if (req.file) fs.unlinkSync(req.file.path);
            console.error("Error in addLegislative:", error);
            res.status(500).json({ message: "Internal server error" });
    }
}

const deleteLegislative = async (req, res) => {
    const { id } = req.params;

    if (!id) return res.status(400).json({ message: "ID not found" });

    try {
        const existingLegislative = await prisma.legislative.findUnique({
            where: { id }
        });

        if (!existingLegislative) return res.status(404).json({ message: "Legislative not found" });

        // delete photo from uploads if it exists
            if (existingLegislative.photo) {
              const photoPath = path.join(process.cwd(), "src", existingLegislative.photo);
              try {
                if (fs.existsSync(photoPath)) {
                  fs.unlinkSync(photoPath);
                  console.log("Photo deleted:", existingLegislative.photo);
                } else {
                  console.log("Photo not found:", photoPath);
                }
              } catch (err) {
                console.error("Error deleting photo:", err);
              }
            }
        
        await prisma.legislative.delete({
            where: { id }
        });

        res.status(200).json({ message: "Successfully Deleted" });

    } catch (error) {
        console.error("Error in deleteLegislative:", error);
        res.status(500).json({ message: "Internal server error" });
    }
}

const updateLegislative = async (req, res) => {
    const { id } = req.params;

    if (!id) return res.status(400).json({ message: "ID not found" });

    try {
        const legislative = await prisma.legislative.findUnique({
            where: { id}
        });

        if (!legislative) return res.status(404).json({ message: "Legislative not found" });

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
            if (legislative?.photo) {
              const oldPath = path.join(
                process.cwd(),
                "src",
                legislative.photo
              );
        
              try {
                if (fs.existsSync(oldPath)) {
                  fs.unlinkSync(oldPath);
                  console.log("Old photo deleted:", legislative.photo);
                } else {
                  console.log("Old photo not found:", oldPath);
                }
              } catch (err) {
                console.error("Error deleting old photo:", err);
              }
            }
        };

        await prisma.legislative.update({
            where: { id },
            data: updateData,
        });

            res.status(200).json({ message: "Successfully Updated" });

    } catch (error) {
        console.error("Error in updateLegislative:", error);
        res.status(500).json({ message: "Internal server error" });
    }
}

export { getLegislatives, getCurrentLegislatives, getPastLegislatives, addLegislative, deleteLegislative, updateLegislative };
