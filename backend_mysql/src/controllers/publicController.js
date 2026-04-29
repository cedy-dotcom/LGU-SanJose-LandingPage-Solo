import { prisma } from "../config/db.js";


//Mayor 
const getCurrentMayor = async (req, res) => {
    try {
        
        const mayor = await prisma.mayor.findFirst({
            where: {
                status: "CURRENT"
            }
        });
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
const getViceMayor = async (req, res) => {
    try {
        const vice_mayor = await prisma.executives.findFirst({
            where: {
                status: "CURRENT",
                position: "VICE_MAYOR",
                
            }
        });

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

        res.json({
            message: "success",
            data: councilor
        });
    } catch (error) {
        console.error("Error Executive not found", error);
        res.status(500).json({message: "Internal Server Error"})
    }
}

//Tourism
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

//Barangay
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

const getCaptain = async (req, res) => {
    try {
        const captain = await prisma.barangayofficial.findFirst({
            where: {
                status: "CURRENT",
                position: "CAPTAIN"
            }
        })

        if(!captain){
                return res.status(404).json({message: "No Barangay Captain Found"})
            };

        res.json({
            message: "success",
            data: captain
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
                return res.status(404).json({message: "No Barangay secretary Found"})
            };

        res.json({
            message: "success",
            data: secretary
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
                return res.status(404).json({message: "No Barangay treasurer Found"})
            };

        res.json({
            message: "success",
            data: treasurer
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
                return res.status(404).json({message: "No Barangay sk chairman Found"})
            };

        res.json({
            message: "success",
            data: sk_chairman
        })
        
    } catch (error) {
        console.error("Error in getsk_chairman", error);
        res.status(500).json({message: "Internal Server Error"})
    }
}
    
const getOfficialsByBarangayId = async (req, res) => {
    try {
        const { barangayId } = req.params;

        const officials = await prisma.barangayofficial.findMany({
            where: {
                barangayId: barangayId,
                status: "CURRENT"
            }
        });

        res.json({
            message: "success",
            data: officials
        });
    } catch (error) {
        console.error("Error fetching officials by barangay:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

const getHomepage = async (req, res) => {
    try {
        const homepage = await prisma.homepage.findMany();

        res.json({
            message: "success",
            data: homepage
        });
    } catch (error) {
        console.error("Error fetching homepage:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

const getEvents = async (req, res) => {
    try {
        const now = new Date();
        const events = await prisma.events.findMany({
            select: {
              id: true,
              title: true,
              description: true,
              date: true,
              endDate: true,
              venue: true,
              photo: true,
              eventStatus: true,
              category: true,
              featured: true,
              isArchived: true,
              publishAt: true,
              latitude: true,
              longitude: true,
            },
            orderBy: {
                date: "asc"
            }
        });

        // Process events: calculate status, update DB if needed, and filter
        const processedEvents = [];
        
        for (const event of events) {
            // Skip archived and unpublished events
            if (event.isArchived) continue;
            if (event.publishAt && now < new Date(event.publishAt)) continue;
            
            // Calculate dynamic status
            let dynamicStatus = event.eventStatus;
            
            if (event.eventStatus !== "CANCELLED") {
                const eventStart = new Date(event.date);
                const eventEnd = new Date(event.endDate);
                
                if (now < eventStart) {
                    dynamicStatus = "UPCOMING";
                } else if (now >= eventStart && now < eventEnd) {
                    dynamicStatus = "ONGOING";
                } else if (now >= eventEnd) {
                    dynamicStatus = "COMPLETED";
                }
            }
            
            // Update database if status changed
            if (dynamicStatus !== event.eventStatus) {
                await prisma.events.update({
                    where: { id: event.id },
                    data: { eventStatus: dynamicStatus }
                });
            }
            
            processedEvents.push({
                ...event,
                eventStatus: dynamicStatus
            });
        }

        // Filter featured events: max 2, only non-completed, ordered by date
        const featuredNonCompleted = processedEvents
            .filter(event => event.featured && event.eventStatus !== "COMPLETED")
            .slice(0, 2) // Limit to 2
            .map(e => e.id); // Get IDs of the 2 featured events allowed

        // Return all events, enforcing max 2 featured
        const finalEvents = processedEvents.map(event => {
            // Only keep featured flag if it's in the top 2 featured non-completed events
            if (event.featured && !featuredNonCompleted.includes(event.id)) {
                return { ...event, featured: false };
            }
            // If it was featured but now completed, remove featured status
            if (event.featured && event.eventStatus === "COMPLETED") {
                return { ...event, featured: false };
            }
            return event;
        });

        res.json({
            message: "success",
            data: finalEvents
        });
    } catch (error) {
        console.error("Error fetching events:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

//Legislators
const getCurrentLegislators = async (req, res) => {
    try {
        const legislators = await prisma.legislative.findMany({
            where: {
                status: "CURRENT"
            }
        });

        res.json({
            message: "success",
            data: legislators
        });
    } catch (error) {
        console.error("Error fetching current legislators", error);
        res.status(500).json({message: "Internal Server Error"});
    }
}

const getPastLegislators = async (req, res) => {
    try {
        const legislators = await prisma.legislative.findMany({
            where: {
                status: "PAST"
            }
        });

        res.json({
            message: "success",
            data: legislators
        });
    } catch (error) {
        console.error("Error fetching past legislators", error);
        res.status(500).json({message: "Internal Server Error"});
    }
}
    
export { getCurrentMayor, getPastMayors, getViceMayor, getMunicipalCouncilor, getCurrentLegislators, getPastLegislators, getTouristSpot, getFestival, getNorthSector, getGulfSector, getRangasSector, getCentralSector, getCaptain, getCouncilors, getSecretary, getTreasurer, getSKChairman, getOfficialsByBarangayId, getHomepage, getEvents };