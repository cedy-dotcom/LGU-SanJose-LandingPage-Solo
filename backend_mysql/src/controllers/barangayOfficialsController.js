import { prisma } from "../config/db.js";
import fs from "fs";
import path from "path";

const getOfficials = async (req, res) => {
    try {
        const official = await prisma.barangayofficial.findMany();

        res.json({
            message: "success official",
            data: official
        });

    } catch (error) {
        console.error("Error in getOfficials", error);
        res.status(500).json({message: "Internal Server Error"})
    }
}

const getOfficialsByBarangay = async (req, res) => {
    const { barangayId } = req.params;

    if (!barangayId) {
        return res.status(400).json({ message: "Barangay ID is required" });
    }

    try {
        const officials = await prisma.barangayofficial.findMany({
            where: { barangayId },
            orderBy: [
                { status: "asc" }, // CURRENT first, then PAST
                { position: "asc" }
            ]
        });

        res.json({
            message: "success",
            data: officials
        });

    } catch (error) {
        console.error("Error in getOfficialsByBarangay:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
}

const getCaptain = async (req, res) => {
    try {
        const captain = await prisma.barangayofficial.findFirst({
            where: {
                status: "CURRENT",
                position: "CAPTAIN"
            }
        })

        if(!captain){
                res.status(404).json({message: "No Barangay Captain Found"})
            };

        res.json({
            message: "success",
            data: "captain"
        })

    } catch (error) {
        console.error("Error in getCaptain", error);
        res.status(500).json({message: "Internal Server Error"})
    }
}

const getCouncilors = async (req, res) => {
    try {
        const councilor = await prisma.barangayofficial.findMany({
            where: {
                position: "COUNCILOR",
                status: "CURRENT"
            }
        });

        if(councilor.length === 0){
            return res.status(404).json({message: "No Current Councilor Found"});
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

const getSecretary = async (req, res) => {
    try {
        const secretary = await prisma.barangayofficial.findFirst({
            where: {
                status: "CURRENT",
                position: "SECRETARY"
            }
        })

        if(!secretary){
                res.status(404).json({message: "No Barangay secretary Found"})
            };

        res.json({
            message: "success",
            data: "secretary"
        })

    } catch (error) {
        console.error("Error in getsecretary", error);
        res.status(500).json({message: "Internal Server Error"})
    }
}

const getTreasurer = async (req, res) => {
    try {
        const treasurer = await prisma.barangayofficial.findFirst({
            where: {
                status: "CURRENT",
                position: "TREASURER"
            }
        })

        if(!treasurer){
                res.status(404).json({message: "No Barangay treasurer Found"})
            };

        res.json({
            message: "success",
            data: "treasurer"
        })

    } catch (error) {
        console.error("Error in gettreasurer", error);
        res.status(500).json({message: "Internal Server Error"})
    }
}

const getSKChairman = async (req, res) => {
    try {
        const sk_chairman = await prisma.barangayofficial.findFirst({
            where: {
                status: "CURRENT",
                position: "SK_CHAIRMAN"
            }
        })

        if(!sk_chairman){
                res.status(404).json({message: "No Barangay sk chairman Found"})
            };

        res.json({
            message: "success",
            data: "sk_chairman"
        })
        
    } catch (error) {
        console.error("Error in getsk_chairman", error);
        res.status(500).json({message: "Internal Server Error"})
    }
}

const addOfficials = async (req, res) => {
    const { fullname, position, photo, term, status, startedAt, barangayId } = req.body;

    try {
        // ✅ Validate required fields
        if (!fullname || !position || !term || !status || !barangayId) {
            if (req.file) fs.unlinkSync(req.file.path);
            return res.status(400).json({ message: "Missing required fields" });
        };

        // ✅ Enforce limits ONLY if status is CURRENT
        if (status === "CURRENT") {

            // 🔹 Limit: 1 Vice Mayor
            if (position === "CAPTAIN") {
                const captainCount = await prisma.barangayofficial.count({
                    where: {
                        position: "CAPTAIN",
                        status: "CURRENT",
                    },
                });

                if (captainCount >= 1) {
                    if (req.file) fs.unlinkSync(req.file.path);
                    return res.status(400).json({
                        message: "There is already a current Barangay Captain. Set them to past first.",
                    });
                }
            }

            // 🔹 Limit: 7 Municipal Councillors
            if (position === "COUNCILOR") {
                const councillorCount = await prisma.barangayofficial.count({
                    where: {
                        position: "COUNCILOR",
                        status: "CURRENT",
                    },
                });

                if (councillorCount >= 7) {
                    if (req.file) fs.unlinkSync(req.file.path);
                    return res.status(400).json({
                        message: "Maximum of 7 current Barangay Councilors reached.",
                    });
                }
            }

            if (position === "SECRETARY") {
                const secretaryCount = await prisma.barangayofficial.count({
                    where: {
                        position: "SECRETARY",
                        status: "CURRENT",
                    },
                });

                if (secretaryCount >= 1) {
                    if (req.file) fs.unlinkSync(req.file.path);
                    return res.status(400).json({
                        message: "There is already a current Barangay Secretary. Set them to past first.",
                    });
                }
            }

            if (position === "TREASURER") {
                const treasurerCount = await prisma.barangayofficial.count({
                    where: {
                        position: "TREASURER",
                        status: "CURRENT",
                    },
                });

                if (treasurerCount >= 1) {
                    if (req.file) fs.unlinkSync(req.file.path);
                    return res.status(400).json({
                        message: "There is already a current Barangay Treasurer. Set them to past first.",
                    });
                }
            }

            if (position === "SK_CHAIRMAN") {
                const skchairmanCount = await prisma.barangayofficial.count({
                    where: {
                        position: "SK_CHAIRMAN",
                        status: "CURRENT",
                    },
                });

                if (skchairmanCount >= 1) {
                    if (req.file) fs.unlinkSync(req.file.path);
                    return res.status(400).json({
                        message: "There is already a current Barangay SK Chairman. Set them to past first.",
                    });
                }
            }
        };

        // ✅ Handle uploaded photo
        const photoPath = req.file ? `/uploads/${req.file.filename}` : null;

        // ✅ Create Barangay Officials
        const official = await prisma.barangayofficial.create({
            data: {
                fullname,
                position,
                term,
                status,
                barangayId,
                startedAt: startedAt ? new Date(startedAt) : null,
                photo: photoPath,
            },
        });

        res.json({
            message: "success",
            data: official
        });

    } catch (error) {
        // Delete file if something went wrong
        if (req.file) fs.unlinkSync(req.file.path);
            console.error("Error in addMayor:", error);
            res.status(500).json({ message: "Internal server error" });
    }
}

const deleteOfficials = async (req, res) => {
    const { id } = req.params;

    if (!id) return res.status(400).json({ message: "ID not found" });

    try {
        const existingOfficial = await prisma.barangayofficial.findUnique({
            where: { id }
        });

        if (!existingOfficial) return res.status(404).json({ message: "Official not found" });

        // delete photo from uploads if it exists
            if (existingOfficial.photo) {
              const photoPath = path.join(process.cwd(), "src", existingOfficial.photo);
              try {
                if (fs.existsSync(photoPath)) {
                  fs.unlinkSync(photoPath);
                  console.log("Photo deleted:", existingOfficial.photo);
                } else {
                  console.log("Photo not found:", photoPath);
                }
              } catch (err) {
                console.error("Error deleting photo:", err);
              }
            }
        
        await prisma.barangayofficial.delete({
            where: { id }
        });

        res.status(200).json({ message: "Successfully Deleted" });

    } catch (error) {
        console.error("Error in deleteOfficials", error);
        res.status(500).json({message: "Internal Server Error"})
    }
}

const updateOfficials = async (req, res) => {
     const { id } = req.params;

    if (!id) return res.status(400).json({ message: "ID not found" });

    try {
        const official = await prisma.barangayofficial.findUnique({
            where: { id}
        });

        if (!official) return res.status(404).json({ message: "Officials not found" });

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
            if (official?.photo) {
              const oldPath = path.join(
                process.cwd(),
                "src",
                official.photo
              );
        
              try {
                if (fs.existsSync(oldPath)) {
                  fs.unlinkSync(oldPath);
                  console.log("Old photo deleted:", official.photo);
                } else {
                  console.log("Old photo not found:", oldPath);
                }
              } catch (err) {
                console.error("Error deleting old photo:", err);
              }
            }
        };

        await prisma.barangayofficial.update({
            where: { id },
            data: updateData,
        });

            res.status(200).json({ message: "Successfully Updated" });


    } catch (error) {
        console.error("Error in updateOfficials", error);
        res.status(500).json({message: "Internal Server Error"})
    }
}


export { getOfficials, getOfficialsByBarangay, getCaptain, getCouncilors, getSecretary, getTreasurer, getSKChairman, addOfficials,  deleteOfficials,  updateOfficials }