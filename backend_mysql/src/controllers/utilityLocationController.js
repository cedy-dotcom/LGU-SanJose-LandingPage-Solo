import { prisma } from "../config/db.js";
import fs from "fs";
import path from "path";

// Create utility location
export const createUtilityLocation = async (req, res) => {
  try {
    const {
      name,
      description,
      type,
      address,
      latitude,
      longitude,
      phone,
      email,
      website,
      barangay,
      featured,
    } = req.body;

    // Validation
    if (!name || !type || !address || latitude === undefined || longitude === undefined) {
      return res.status(400).json({
        success: false,
        message: "Name, type, address, latitude, and longitude are required",
      });
    }

    // Handle photo upload
    let photoPath = null;
    if (req.file) {
      photoPath = `/uploads/${req.file.filename}`;
    }

    const location = await prisma.utilitylocation.create({
      data: {
        name,
        description,
        type,
        address,
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude),
        phone,
        email,
        website,
        barangay,
        photo: photoPath,
        featured: featured === true || featured === "true",
      },
    });

    res.status(201).json({
      success: true,
      message: "Utility location created successfully",
      data: location,
    });
  } catch (error) {
    if (req.file) fs.unlinkSync(req.file.path);
    console.error("Error creating utility location:", error);
    res.status(500).json({
      success: false,
      message: "Failed to create utility location",
      error: error.message,
    });
  }
};

// Get all utility locations
export const getUtilityLocations = async (req, res) => {
  try {
    const locations = await prisma.utilitylocation.findMany();

    res.status(200).json({
      success: true,
      data: locations,
      total: locations.length,
    });
  } catch (error) {
    console.error("Error fetching utility locations:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch utility locations",
      error: error.message,
    });
  }
};

// Get single utility location
export const getUtilityLocation = async (req, res) => {
  try {
    const { id } = req.params;

    const location = await prisma.utilitylocation.findUnique({
      where: { id },
    });

    if (!location) {
      return res.status(404).json({
        success: false,
        message: "Utility location not found",
      });
    }

    res.status(200).json({
      success: true,
      data: location,
    });
  } catch (error) {
    console.error("Error fetching utility location:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch utility location",
      error: error.message,
    });
  }
};

// Update utility location
export const updateUtilityLocation = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      name,
      description,
      type,
      address,
      latitude,
      longitude,
      phone,
      email,
      website,
      barangay,
      featured,
    } = req.body;

    const existingLocation = await prisma.utilitylocation.findUnique({
      where: { id },
    });

    if (!existingLocation) {
      if (req.file) fs.unlinkSync(req.file.path);
      return res.status(404).json({
        success: false,
        message: "Utility location not found",
      });
    }

    // Delete old photo if new photo is uploaded
    let photoPath = undefined;
    if (req.file) {
      photoPath = `/uploads/${req.file.filename}`;
      if (existingLocation.photo) {
        const oldPhotoPath = path.join(process.cwd(), "src", existingLocation.photo);
        try {
          if (fs.existsSync(oldPhotoPath)) {
            fs.unlinkSync(oldPhotoPath);
            console.log("Old photo deleted:", existingLocation.photo);
          }
        } catch (err) {
          console.error("Error deleting old photo:", err);
        }
      }
    }

    const updateData = {
      ...(name && { name }),
      ...(description && { description }),
      ...(type && { type }),
      ...(address && { address }),
      ...(latitude !== undefined && { latitude: parseFloat(latitude) }),
      ...(longitude !== undefined && { longitude: parseFloat(longitude) }),
      ...(phone && { phone }),
      ...(email && { email }),
      ...(website && { website }),
      ...(barangay && { barangay }),
      ...(featured !== undefined && { featured: featured === true || featured === "true" }),
      ...(photoPath && { photo: photoPath }),
    };

    const location = await prisma.utilitylocation.update({
      where: { id },
      data: updateData,
    });

    res.status(200).json({
      success: true,
      message: "Utility location updated successfully",
      data: location,
    });
  } catch (error) {
    if (req.file) fs.unlinkSync(req.file.path);
    console.error("Error updating utility location:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update utility location",
      error: error.message,
    });
  }
};

// Delete utility location
export const deleteUtilityLocation = async (req, res) => {
  try {
    const { id } = req.params;

    const location = await prisma.utilitylocation.findUnique({
      where: { id },
    });

    if (!location) {
      return res.status(404).json({
        success: false,
        message: "Utility location not found",
      });
    }

    // Delete associated photo
    if (location.photo) {
      const photoPath = path.join(process.cwd(), "src", location.photo);
      try {
        if (fs.existsSync(photoPath)) {
          fs.unlinkSync(photoPath);
          console.log("Photo deleted:", location.photo);
        }
      } catch (err) {
        console.error("Error deleting photo:", err);
      }
    }

    await prisma.utilitylocation.delete({
      where: { id },
    });

    res.status(200).json({
      success: true,
      message: "Utility location deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting utility location:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete utility location",
      error: error.message,
    });
  }
};
