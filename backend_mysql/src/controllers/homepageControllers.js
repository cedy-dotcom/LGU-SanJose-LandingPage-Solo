import { prisma } from "../config/db.js";
import fs from "fs";
import path from "path";

const getHomepage = async (req, res) => {
    try {
        const homepage = await prisma.homepage.findMany();

        res.json({
            message: "success",
            data: homepage
        });

    } catch (error) {
        console.error("Error in getHomepage", error);
        res.status(500).json({message: "Internal Server Error"})
    }
}

const addHomepage = async (req, res) => {
    const { title, description } = req.body;

    try {
        if(!title || !description) {
            // Delete file if exists
            if (req.file) fs.unlinkSync(req.file.path);
            return res.status(400).json({ message: "Missing required fields" });
        }

        const photoPath = req.file ? `/uploads/${req.file.filename}` : null;

        const homepage = await prisma.homepage.create({
            data: {
                title,
                description,
                photo: photoPath
            }
        });

        res.status(201).json({
            message: "Homepage successfully created",
            data: homepage
        })

    } catch (error) {
        // Delete file if something went wrong
        if (req.file) fs.unlinkSync(req.file.path);
        console.error("Error in addHomepage:", error);
        res.status(500).json({ message: "Internal server error" });
    }
}

const deleteHomepage = async (req, res) => {
    const { id } = req.params;

    if (!id) return res.status(400).json({ message: "ID not found" });

    try {
        const homepage = await prisma.homepage.findUnique({
            where: { id }
        });

        if (!homepage) {
            return res.status(404).json({message: "Homepage not found"});
        }

        // 🖼️ delete photo from uploads if it exists
        if (homepage.photo) {
            const photoPath = path.join(process.cwd(), "src", homepage.photo);
            try {
                if (fs.existsSync(photoPath)) {
                  fs.unlinkSync(photoPath);
                  console.log("Photo deleted:", homepage.photo);
                } else {
                  console.log("Photo not found:", photoPath);
                }
              } catch (err) {
                console.error("Error deleting photo:", err);
              }
        }

        await prisma.homepage.delete({
            where: { id }
        });

        res.status(200).json({message: "Successfully deleted"});
        
    } catch (error) {
        console.error("Error in deleteHomepage:", error);
        res.status(500).json({ message: "Internal server error" });
    }
}

const updateHomepage = async (req, res) => {
    const { id } = req.params;

    if(!id) {
        return res.status(400).json({message: "ID is Required"});
    }

    try {
        const existingHomepage = await prisma.homepage.findUnique({
            where: { id }
        });

        if(!existingHomepage) {
            return res.status(404).json({message: "Homepage not found"});
        }

        const { id: _, ...safeData } = req.body;
        let updateData = { ...safeData };

        if (req.file) {
            const newPhoto = `/uploads/${req.file.filename}`;
            updateData.photo = newPhoto;

            // ✅ delete old photo if it exists
            if (existingHomepage?.photo) {
              const oldPath = path.join(
                process.cwd(),
                "src",
                existingHomepage.photo
              );
        
              try {
                if (fs.existsSync(oldPath)) {
                  fs.unlinkSync(oldPath);
                  console.log("Old photo deleted:", existingHomepage.photo);
                } else {
                  console.log("Old photo not found:", oldPath);
                }
              } catch (err) {
                console.error("Error deleting old photo:", err);
              }
            }
        }

        await prisma.homepage.update({
            where: { id },
            data: updateData
        });

        res.status(200).json({message: "Successfully Updated"});

    } catch (error) {
        console.error("Error in updateHomepage:", error);
        res.status(500).json({ message: "Internal server error" });
    }
}


export {  getHomepage, addHomepage, deleteHomepage, updateHomepage };