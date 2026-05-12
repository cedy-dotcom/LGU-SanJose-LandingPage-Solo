import { title } from 'process';
import {z} from 'zod';

export const tourismSchema = z.object({
    title: z.string().min(1, "Title is required"),
    photo: z.url("Photo must be a valid URL").optional(),
    synopsis: z.string().min(1, "Synopsis is required"),
    description: z.string().min(1, "Description is required"),
    type: z.enum(["TOURIST_SPOT", "FESTIVAL"], {
        error: "Type must be one of: TOURIST_SPOT, FESTIVAL"
    }),
    latitude: z.string().or(z.number()).optional(),
    longitude: z.string().or(z.number()).optional(),
    featured: z.string().or(z.boolean()).optional(),
});