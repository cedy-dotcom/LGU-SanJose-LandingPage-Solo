import {z} from 'zod';

export const mayorSchema = z.object({
    fullname: z.string().trim().min(1, "Full name is required"),
    photo: z.url("Photo must be a valid URL").optional(),
    term: z.string().trim().min(1, "Term is required"),
    status: z.enum(["CURRENT", "PAST"], {
        error: "Status must be either CURRENT or PAST"
    }),
    startedAt: z.coerce.date({ message: "Started at must be a valid date" }).optional(),
    endedAt: z.coerce.date({ message: "Ended at must be a valid date" }).optional()
});