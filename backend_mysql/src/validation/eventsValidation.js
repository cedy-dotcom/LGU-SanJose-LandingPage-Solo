import {z} from 'zod';

export const eventSchema = z.object({
    title: z.string().min(1, "Event title is required"),
    description: z.string().min(1, "Event description is required").optional(),
    eventStatus: z.enum(["UPCOMING", "ONGOING", "COMPLETED", "CANCELED"], {
        error: "Event status must be one of: UPCOMING, ONGOING, COMPLETED, CANCELED"
    }),
    link: z.url("Event link must be a valid URL").optional(),
    venue: z.string().min(1, "Event venue is required"),
    date: z.coerce.date({ message: "Event date must be a valid date" }),
    category: z.enum(["FESTIVAL", "GOVERNMENT", "BARANGAY", "SPORTS", "EDUCATION", "OTHER"], {
        error: "Event category must be one of: FESTIVAL, GOVERNMENT, BARANGAY, SPORTS, EDUCATION, OTHER"
    }),
    endDate: z.coerce.date({ message: "Event end date must be a valid date" }).optional(),
    photo: z.url("Event photo must be a valid URL").optional(),
    publishAt: z.coerce.date({ message: "Publish at must be a valid date" }).optional(),
});