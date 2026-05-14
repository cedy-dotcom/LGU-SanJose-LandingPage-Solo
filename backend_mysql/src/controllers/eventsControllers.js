import { prisma } from "../config/db.js";
import fs from "fs";
import path from "path";

const getEvents = async (req, res) => {
    try {
        const now = new Date();
        const events = await prisma.events.findMany({
            where: {
                isArchived: false
            },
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
              publishAt: true,
              latitude: true,
              longitude: true,
              removeAt: true,
            },
            orderBy: {
                date: "asc"
            }
        });

        // Process events: calculate status and update DB if needed
        const eventsWithDynamicStatus = [];
        
        for (const event of events) {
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
            
            eventsWithDynamicStatus.push({
                ...event,
                eventStatus: dynamicStatus
            });
        }

        res.json({
            message: "success",
            data: eventsWithDynamicStatus
        })

    } catch (error) {
        console.error("Error fetching events: ", error);
        res.status(500).json({ message: "Internal Server error" });
    }
};

const addEvents = async (req, res) => {
    const { title, description, date, venue, eventStatus, category, endDate, link, featured, publishAt, removeAt, latitude, longitude } = req.body;

    try {
        if (!title || !date || !venue) {
            // Delete file if exists
            if (req.file) fs.unlinkSync(req.file.path);
            return res.status(400).json({ message: "Title, Date, and Venue are required!" });
        }

        if (!latitude || !longitude) {
            if (req.file) fs.unlinkSync(req.file.path);
            return res.status(400).json({ message: "Latitude and Longitude are required!" });
        }

        const photoPath = req.file ? `/uploads/${req.file.filename}` : null;
        const dateObj = new Date(date);
        const endDateObj = endDate && typeof endDate === 'string' && endDate.trim() ? new Date(endDate) : dateObj;

        if (removeAt) {
            const removeAtObj = new Date(removeAt);
            if (removeAtObj <= endDateObj) {
                if (req.file) fs.unlinkSync(req.file.path);
                return res.status(400).json({ message: "Remove At must be after the event ends!" });
            }
        }

        const events = await prisma.events.create({
            data: {
                title,
                description: description || null,
                date: dateObj,
                venue,
                photo: photoPath,
                eventStatus: eventStatus || "UPCOMING",
                category: category || null,
                endDate: endDateObj,
                link: link || null,
                featured: featured === "true" || featured === true,
                publishAt: publishAt ? new Date(publishAt) : null,
                removeAt: removeAt ? new Date(removeAt) : null,
                latitude: parseFloat(latitude),
                longitude: parseFloat(longitude)
            }
        });

        res.status(201).json({
            message: "Event successfully created",
            data: events
        })
    } catch (error) {
        // Delete file if something went wrong
        if (req.file) fs.unlinkSync(req.file.path);
        console.error("Error in addEvents:", error);
        res.status(500).json({ message: "Internal server error" });
    }
}

const deleteEvents = async (req, res) => {
    const { id } = req.params;

    if (!id) return res.status(400).json({ message: "ID not found" });

    try {
        const events = await prisma.events.findUnique({
            where: { id }
        });

        if (!events) {
            return res.status(404).json({ message: "Event not found" });
        }

        // 🖼️ delete photo from uploads if it exists
        if (events.photo) {
            const photoPath = path.join(process.cwd(), "src", events.photo);
            try {
                if (fs.existsSync(photoPath)) {
                    fs.unlinkSync(photoPath);
                    console.log("Photo deleted:", events.photo);
                } else {
                    console.log("Photo not found:", photoPath);
                }
            } catch (err) {
                console.error("Error deleting photo:", err);
            }
        }

        await prisma.events.delete({
            where: { id }
        });

        res.status(200).json({ message: "Successfully deleted" });

    } catch (error) {
        console.error("Error in deleteEvents:", error);
        res.status(500).json({ message: "Internal server error" });
    }
}

const updateEvents = async (req, res) => {
    const { id } = req.params;

    if (!id) {
        return res.status(400).json({ message: "ID is Required" });
    }

    try {
        const existingEvents = await prisma.events.findUnique({
            where: { id }
        })

        if (!existingEvents) {
            return res.status(404).json({ message: "Event not found" });
        }

        const { id: _, ...safeData } = req.body;

        let updateData = { ...safeData };

        // Convert empty strings to null for optional fields
        if (updateData.description === "") updateData.description = null;
        if (updateData.category === "") updateData.category = null;
        if (updateData.link === "") updateData.link = null;
        if (updateData.publishAt === "") updateData.publishAt = null;
        if (updateData.removeAt === "") updateData.removeAt = null;

        // Convert date strings to Date objects if provided
        if (updateData.date) {
            updateData.date = new Date(updateData.date);
        }

               // Auto-set endDate to match date if empty
        if (updateData.endDate === "" || !updateData.endDate) {
            updateData.endDate = updateData.date || existingEvents.date;
        } else {
            updateData.endDate = new Date(updateData.endDate);
        }

        if (updateData.publishAt) {
            updateData.publishAt = new Date(updateData.publishAt);
        }

        if (updateData.removeAt) {
            updateData.removeAt = new Date(updateData.removeAt);
        }

        // Convert featured string to boolean
        if ("featured" in updateData && updateData.featured !== null) {
            updateData.featured = updateData.featured === "true" || updateData.featured === true;
        }

        // Convert latitude and longitude to floats
        if (updateData.latitude) {
            updateData.latitude = parseFloat(updateData.latitude);
        } else if (updateData.latitude === "") {
            updateData.latitude = null;
        }

        if (updateData.longitude) {
            updateData.longitude = parseFloat(updateData.longitude);
        } else if (updateData.longitude === "") {
            updateData.longitude = null;
        }

        if (updateData.latitude === null || updateData.longitude === null) {
            return res.status(400).json({ message: "Latitude and Longitude are required!" });
        }

        if (updateData.removeAt && updateData.endDate) {
            const removeAtDate = new Date(updateData.removeAt);
            const endDateDate = new Date(updateData.endDate);
            if (removeAtDate <= endDateDate) {
                return res.status(400).json({ message: "Remove At must be after the event ends!" });
            }
        }

        if (req.file) {
            const newPhoto = `/uploads/${req.file.filename}`;

            updateData.photo = newPhoto;

            // ✅ delete old photo if it exists
            if (existingEvents?.photo) {
                const oldPath = path.join(
                    process.cwd(),
                    "src",
                    existingEvents.photo
                );

                try {
                    if (fs.existsSync(oldPath)) {
                        fs.unlinkSync(oldPath);
                        console.log("Old photo deleted:", existingEvents.photo);
                    } else {
                        console.log("Old photo not found:", oldPath);
                    }
                } catch (err) {
                    console.error("Error deleting old photo:", err);
                }
            }
        }

        await prisma.events.update({
            where: { id },
            data: updateData
        });

        res.status(200).json({ message: "Successfully Updated" });
    } catch (error) {
        console.error("Error in updateEvents:", error);
        res.status(500).json({ message: "Internal server error" });
    }
}

export { getEvents, addEvents, deleteEvents, updateEvents };
