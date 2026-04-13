import { z } from "zod";

export const barangayOfficialsSchema = z.object({
    fullname: z.string().trim().min(1, "Full name is required"),
    position: z.enum(["CAPTAIN", "SECRETARY", "COUNCILOR", "TREASURER", "SK_CHAIRMAN"]),
    term: z.string().trim().min(1, "Term is required"),
    status: z.enum(["CURRENT", "PAST"]),
    barangayId: z.string().trim().uuid("Barangay ID must be a valid UUID"),
    startedAt: z.coerce.date({ message: "Started at must be a valid date" }).optional(),
    endedAt: z.coerce.date({ message: "Ended at must be a valid date" }).optional()
});