import { type } from 'os';
import {z} from 'zod';

export const utilityLocationSchema = z.object({
    name: z.string().trim().min(1, "Name is required"),
    description: z.string().trim().min(1, "Description is required").optional(),
    type: z.enum(["BANK", "GOVERNMENT", "HOSPITAL", "FIRE_STATION", "POLICE_STATION", "SCHOOL", "OTHER"], {
        error: "Type must be one of: BANK, GOVERNMENT, HOSPITAL, FIRE_STATION, POLICE_STATION, SCHOOL, OTHER"
    }),
    address: z.string().trim().min(1, "Address is required"),
    latitude: z.coerce.number({ message: "Latitude must be a valid number" }),
    longitude: z.coerce.number({ message: "Longitude must be a valid number" }),
    photo: z.url("Photo must be a valid URL").optional(),
    phone: z.string().trim().min(1, "Phone number is required").optional(),
    email: z.email("Email must be a valid email address").optional(),
    website: z.url("Website must be a valid URL").optional(),
    barangay: z.string().trim().min(1, "Barangay is required").optional(),
});