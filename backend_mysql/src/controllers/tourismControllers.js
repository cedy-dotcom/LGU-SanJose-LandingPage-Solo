import { prisma } from "../config/db.js";
import fs from "fs";
import path from "path";

const getTourism = async (req, res) => {
    try {
        const tourism = await prisma.tourism.findMany({
            select: {
              id: true,
              title: true,
              photo: true,
              synopsis: true,
              description: true,
              type: true,
              featured: true,
              latitude: true,
              longitude: true,
            }
        });

        res.json({
            message: "success",
            data: tourism
        })

    } catch (error) {
        console.error("Error Tourisms not found ", error);
        res.status(500).json({message: "Internal Server error"});
    }
};

const getTouristSpot = async (req, res) => {
    try {
        const tourist_spot = await prisma.tourism.findMany({
            where: {
                type: "TOURIST_SPOT"
            },
            select: {
              id: true,
              title: true,
              photo: true,
              synopsis: true,
              description: true,
              type: true,
              featured: true,
              latitude: true,
              longitude: true,
            }
        });

        if (tourist_spot.length === 0){
            return res.status(404).json({message: "No tourist Spot found"});
        }

        res.json({
            message: "success",
            data: tourist_spot
        })
    } catch (error) {
        console.error("Error tourist spot not found", error);
        res.status(500).json({message: "Internal Server Error"});
    }
}

const getFestival = async (req, res) => {
    try {
        const festival = await prisma.tourism.findMany({
            where: {
                type: "FESTIVAL"
            },
            select: {
              id: true,
              title: true,
              photo: true,
              synopsis: true,
              description: true,
              type: true,
              featured: true,
              latitude: true,
              longitude: true,
            }
        })

        if(festival.length === 0){
            return res.status(404).json({message: "No Festival Found"});
        }

        res.json({
            message: "success",
            data: festival
        })
    } catch (error) {
        console.error("Error festival not found", error);
        res.status(500).json({message: "Internal Server Error"});
    }
}

const addTourism = async (req, res) => {
    const { title, synopsis, description, type, featured, latitude, longitude } = req.body;

    try {
        if(!title || !synopsis || !description){
            // Delete file if exists
            if (req.file) fs.unlinkSync(req.file.path);
                return res.status(400).json({ message: "Missing required fields" });
        }

        const photoPath = req.file ? `/uploads/${req.file.filename}` : null;

        const tourism = await prisma.tourism.create({
            data: {
                title,
                photo: photoPath,
                synopsis,
                description,
                type,
                featured: featured === "true" || featured === true,
                latitude: latitude ? parseFloat(latitude) : null,
                longitude: longitude ? parseFloat(longitude) : null
            }
        });

        res.status(201).json({
            message: "tourism successfully created",
            data: tourism
        })
    } catch (error) {
        // Delete file if something went wrong
        if (req.file) fs.unlinkSync(req.file.path);
            console.error("Error in addTourism:", error);
            res.status(500).json({ message: "Internal server error" });
    }
}

const deleteTourism = async (req, res) => {
    const { id } = req.params;

    if (!id) return res.status(400).json({ message: "ID not found" });

    try {
        const tourism = await prisma.tourism.findUnique({
            where: { id }
        });

        // 🖼️ delete photo from uploads if it exists
        if (tourism.photo) {
            const photoPath = path.join(process.cwd(), "src", tourism.photo);
            try {
                if (fs.existsSync(photoPath)) {
                  fs.unlinkSync(photoPath);
                  console.log("Photo deleted:", tourism.photo);
                } else {
                  console.log("Photo not found:", photoPath);
                }
              } catch (err) {
                console.error("Error deleting photo:", err);
              }
            }

        await prisma.tourism.delete({
            where: { id }
        });

        res.status(200).json({message: "Successfullly deleted"});
        
    } catch (error) {
        console.error("Error in deleteTourism:", error);
        res.status(500).json({ message: "Internal server error" });
    }
}
const updateTourism = async (req, res) => {
    const { id } = req.params;

    if(!id){
        return res.status(400).json({message: "ID is Required"});
    }
    try {
        const existingTourism = await prisma.tourism.findUnique({
            where: { id }
        })

        if(!id){
            return res.status(404).json({message: "No tourism found"});
        }

        const { id: _, ...safeData } =req.body;
    
        let updateData = { ...safeData };

        // Convert featured from string to boolean
        if (updateData.featured !== undefined) {
            updateData.featured = updateData.featured === "true" || updateData.featured === true;
        }

        // Convert latitude and longitude to floats
        if (updateData.latitude) {
            updateData.latitude = parseFloat(updateData.latitude);
        }
        if (updateData.longitude) {
            updateData.longitude = parseFloat(updateData.longitude);
        }

        if (updateData.startedAt) {
            updateData.startedAt = new Date(updateData.startedAt); // ✅ convert to Date
        }

        if (req.file) {
        const newPhoto = `/uploads/${req.file.filename}`;
    
        updateData.photo = newPhoto;

        // ✅ delete old photo if it exists
            if (existingTourism?.photo) {
              const oldPath = path.join(
                process.cwd(),
                "src",
                existingTourism.photo
              );
        
              try {
                if (fs.existsSync(oldPath)) {
                  fs.unlinkSync(oldPath);
                  console.log("Old photo deleted:", existingTourism.photo);
                } else {
                  console.log("Old photo not found:", oldPath);
                }
              } catch (err) {
                console.error("Error deleting old photo:", err);
              }
            }
          }

        await prisma.tourism.update({
            where: { id },
            data: updateData
        });

        res.status(200).json({message: "Successfully Updated"});
    } catch (error) {
        console.error("Error in updateTourism:", error);
        res.status(500).json({ message: "Internal server error" });
    }
}

export { getTourism, getTouristSpot, getFestival, addTourism, deleteTourism, updateTourism };