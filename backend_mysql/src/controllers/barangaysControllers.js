import { prisma } from "../config/db.js";
import fs from "fs";
import path from "path";

const getBarangays = async (req, res) => {
    try {
        const barangay = await prisma.barangay.findMany();

        res.json({
            message: "success barangay",
            data: barangay
        });

    } catch (error) {
        console.error("Error in getBarangays", error);
        res.status(500).json({message: "Internal Server Error"})
    }
}

const getNorthSector = async (req, res) => {
    try {
        const sector = await prisma.barangay.findMany({
            where: {
                sector: "NORTH"
            }
        });

        res.json({
            message: "success",
            data: sector
        });

    } catch (error) {
        console.error("Error in getSector", error);
        res.status(500).json({message: "Internal Server Error"})
    }
}

const getGulfSector = async (req, res) => {
try {
        const sector = await prisma.barangay.findMany({
            where: {
                sector: "GULF"
            }
        });

        res.json({
            message: "success",
            data: sector
        });

    } catch (error) {
        console.error("Error in getSector", error);
        res.status(500).json({message: "Internal Server Error"})
    }
}

const getRangasSector = async (req, res) => {
 try {
        const sector = await prisma.barangay.findMany({
            where: {
                sector: "RANGAS"
            }
        });

        res.json({
            message: "success",
            data: sector
        });

    } catch (error) {
        console.error("Error in getSector", error);
        res.status(500).json({message: "Internal Server Error"})
    }
}

const getCentralSector = async (req, res) => {
try {
        const sector = await prisma.barangay.findMany({
            where: {
                sector: "CENTRAL"
            }
        });

        res.json({
            message: "success",
            data: sector
        });

    } catch (error) {
        console.error("Error in getSector", error);
        res.status(500).json({message: "Internal Server Error"})
    }
}

const addBarangays = async (req, res) => {
  const {
    name,
    address,
    sector,
    latitude,
    longitude,
    googleMapsLink,
    description,
    population,
    households,
    landArea,
    density,
    email,
    facebookPage,
    featured,
  } = req.body;

  try {
        const missingFields = [];

        if (!name) missingFields.push("name");
        if (!address) missingFields.push("address");
        if (!sector) missingFields.push("sector");

        if (missingFields.length > 0) {
      if (req.file) fs.unlinkSync(req.file.path);
            return res.status(400).json({
                message: "Missing required fields",
                errors: missingFields.map((field) => ({
                    field,
                    message: `${field} is required`,
                })),
                errorCount: missingFields.length,
            });
    }

    const photoPath = req.file ? `/uploads/${req.file.filename}` : null;

    const barangay = await prisma.barangay.create({
      data: {
        name,
        photo: photoPath,
        address,
        sector,
        latitude: Number(latitude),
        longitude: Number(longitude),
        googleMapsLink,
        description,
        population: Number(population),
        households: Number(households),
        landArea: Number(landArea),
        density: Number(density),
        email,
        facebookPage,
        featured: featured === "true" || featured === true,
      },
    });

    res.json({
      message: "success",
      data: barangay,
    });
  } catch (error) {
    if (req.file) fs.unlinkSync(req.file.path);
    console.error("Error in addBarangays:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

const deleteBarangays = async (req, res) => {
    const { id } = req.params;
    
        if (!id) return res.status(400).json({ message: "ID not found" });
    
        try {
            const existingBarangays = await prisma.barangay.findUnique({
                where: { id }
            });
    
            if (!existingBarangays) return res.status(404).json({ message: "Barangays not found" });
    
            // delete photo from uploads if it exists
                if (existingBarangays.photo) {
                  const photoPath = path.join(process.cwd(), "src", existingBarangays.photo);
                  try {
                    if (fs.existsSync(photoPath)) {
                      fs.unlinkSync(photoPath);
                      console.log("Photo deleted:", existingBarangays.photo);
                    } else {
                      console.log("Photo not found:", photoPath);
                    }
                  } catch (err) {
                    console.error("Error deleting photo:", err);
                  }
                }
            
            await prisma.barangay.delete({
                where: { id }
            });
    
            res.status(200).json({ message: "Successfully Deleted" });
    
        } catch (error) {
            console.error("Error in deleteBarangay", error);
            res.status(500).json({message: "Internal Server Error"})
        }
    }

const updateBarangays = async (req, res) => {
    const { id } = req.params;
    
        if (!id) return res.status(400).json({ message: "ID not found" });
    
        try {
            const barangay = await prisma.barangay.findUnique({
                where: { id}
            });
    
            if (!barangay) return res.status(404).json({ message: "Barangays not found" });
    
            // remove id from body
            const { id: _, ...safeData } = req.body;
    
            let updateData = { ...safeData };

            // Convert featured from string to boolean
            if (updateData.featured !== undefined) {
                updateData.featured = updateData.featured === "true" || updateData.featured === true;
            }

            // Convert numeric fields from strings to numbers
            if (updateData.latitude) updateData.latitude = Number(updateData.latitude);
            if (updateData.longitude) updateData.longitude = Number(updateData.longitude);
            if (updateData.population) updateData.population = Number(updateData.population);
            if (updateData.households) updateData.households = Number(updateData.households);
            if (updateData.landArea) updateData.landArea = Number(updateData.landArea);
            if (updateData.density) updateData.density = Number(updateData.density);
    
            if (req.file) {
                const newPhoto = `/uploads/${req.file.filename}`;
              
            
                updateData.photo = newPhoto;
            
                // delete old photo if it exists
                if (barangay?.photo) {
                  const oldPath = path.join(
                    process.cwd(),
                    "src",
                    barangay.photo
                  );
            
                  try {
                    if (fs.existsSync(oldPath)) {
                      fs.unlinkSync(oldPath);
                      console.log("Old photo deleted:", barangay.photo);
                    } else {
                      console.log("Old photo not found:", oldPath);
                    }
                  } catch (err) {
                    console.error("Error deleting old photo:", err);
                  }
                }
            };
    
            await prisma.barangay.update({
                where: { id },
                data: updateData,
            });
    
                res.status(200).json({ message: "Successfully Updated" });
    
    
        } catch (error) {
            console.error("Error in updateBarangays", error);
            res.status(500).json({message: "Internal Server Error"})
        }
    }

export { getBarangays, getNorthSector, getGulfSector, getRangasSector, getCentralSector , addBarangays, deleteBarangays, updateBarangays }