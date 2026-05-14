import {z} from 'zod';

export const eventSchema = z.object({
    title: z.string().min(1, "Event title is required"),
    description: z.string().optional(),
    eventStatus: z.enum(["UPCOMING", "ONGOING", "COMPLETED", "CANCELED"], {
        error: "Event status must be one of: UPCOMING, ONGOING, COMPLETED, CANCELED"
    }),
    link: z.string().optional(),
    venue: z.string().min(1, "Event venue is required"),
    date: z.string().min(1, "Event date is required"),
    category: z.string().optional(),
    endDate: z.string().optional(),
    publishAt: z.string().optional(),
    removeAt: z.string().optional(),
    latitude: z.string().min(1, "Latitude is required"),
    longitude: z.string().min(1, "Longitude is required"),
    featured: z.string().optional(),
});