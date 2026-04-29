import { prisma } from "../config/db.js";
import fs from "fs";
import path from "path";

// Get all map data (barangays, tourism, utility locations)
export const getMapData = async (req, res) => {
  try {
    const [barangays, tourism, events, utilityLocations] = await Promise.all([
      prisma.barangay.findMany({
        select: {
          id: true,
          name: true,
          latitude: true,
          longitude: true,
          address: true,
          photo: true,
          description: true,
          email: true,
          facebookPage: true,
          sector: true,
        },
      }),
      prisma.tourism.findMany({
        select: {
          id: true,
          title: true,
          photo: true,
          synopsis: true,
          type: true,
          latitude: true,
          longitude: true,
        },
      }),
      prisma.events.findMany({
        select: {
          id: true,
          title: true,
          date: true,
          venue: true,
          photo: true,
          eventStatus: true,
          latitude: true,
          longitude: true,
        },
      }),
      prisma.utilitylocation.findMany({
        select: {
          id: true,
          name: true,
          latitude: true,
          longitude: true,
          type: true,
          address: true,
          photo: true,
          description: true,
        },
      }),
    ]);

    res.status(200).json({
      success: true,
      data: {
        barangays,
        tourism,
        events,
        utilityLocations,
      },
    });
  } catch (error) {
    console.error("Error fetching map data:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch map data",
      error: error.message,
    });
  }
};

// Get specific location details
export const getLocationDetails = async (req, res) => {
  try {
    const { type, id } = req.params;

    let location;

    switch (type.toLowerCase()) {
      case "barangay":
        location = await prisma.barangay.findUnique({
          where: { id },
          include: {
            baranggayofficial: {
              where: { status: "CURRENT" },
              select: {
                fullname: true,
                position: true,
                photo: true,
              },
            },
          },
        });
        break;
      case "tourism":
        location = await prisma.tourism.findUnique({
          where: { id },
        });
        break;
      case "utility":
        location = await prisma.utilitylocation.findUnique({
          where: { id },
        });
        break;
      default:
        return res
          .status(400)
          .json({ success: false, message: "Invalid location type" });
    }

    if (!location) {
      return res
        .status(404)
        .json({ success: false, message: "Location not found" });
    }

    res.status(200).json({
      success: true,
      data: location,
    });
  } catch (error) {
    console.error("Error fetching location details:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch location details",
      error: error.message,
    });
  }
};

// Search locations by name/address
export const searchLocations = async (req, res) => {
  try {
    const { query } = req.query;

    if (!query || query.trim() === "") {
      return res.status(400).json({
        success: false,
        message: "Search query is required",
      });
    }

    const searchTerm = `%${query}%`;

    const [barangays, tourism, utilityLocations] = await Promise.all([
      prisma.barangay.findMany({
        where: {
          OR: [
            { name: { contains: query, mode: "insensitive" } },
            { address: { contains: query, mode: "insensitive" } },
          ],
        },
        select: {
          id: true,
          name: true,
          latitude: true,
          longitude: true,
          address: true,
          photo: true,
          type: { default: "barangay" },
        },
      }),
      prisma.tourism.findMany({
        where: {
          OR: [
            { title: { contains: query, mode: "insensitive" } },
            { synopsis: { contains: query, mode: "insensitive" } },
          ],
        },
        select: {
          id: true,
          title: true,
          photo: true,
          type: { default: "tourism" },
        },
      }),
      prisma.utilitylocation.findMany({
        where: {
          OR: [
            { name: { contains: query, mode: "insensitive" } },
            { address: { contains: query, mode: "insensitive" } },
          ],
        },
        select: {
          id: true,
          name: true,
          latitude: true,
          longitude: true,
          type: true,
          address: true,
          photo: true,
        },
      }),
    ]);

    const results = [
      ...barangays.map((b) => ({ ...b, locationType: "barangay" })),
      ...tourism.map((t) => ({ ...t, locationType: "tourism" })),
      ...utilityLocations.map((u) => ({ ...u, locationType: "utility" })),
    ];

    res.status(200).json({
      success: true,
      results,
      total: results.length,
    });
  } catch (error) {
    console.error("Error searching locations:", error);
    res.status(500).json({
      success: false,
      message: "Failed to search locations",
      error: error.message,
    });
  }
};

// Get boundary data (could be a GeoJSON file in uploads)
export const getMunicipalityBoundary = async (req, res) => {
  try {
    // This endpoint assumes you have a GeoJSON file in the uploads folder
    // You can modify this to fetch from database if needed
    res.status(200).json({
      success: true,
      message:
        "Place your municipality.geojson file in uploads folder and reference it in the frontend",
    });
  } catch (error) {
    console.error("Error fetching boundary:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch boundary data",
    });
  }
};
