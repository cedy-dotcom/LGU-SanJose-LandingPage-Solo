import { type } from 'os';
import {z} from 'zod';

export const utilityLocationSchema = z.object({
    name: z.string().trim().min(1, "Name is required"),
    description: z.string().optional(),
    type: z.enum(["BANK", "GOVERNMENT", "HOSPITAL", "FIRE_STATION", "POLICE_STATION", "SCHOOL", "CHURCH", "OTHER"], {
        error: "Type must be one of: BANK, GOVERNMENT, HOSPITAL, FIRE_STATION, POLICE_STATION, SCHOOL, CHURCH, OTHER"
    }),
    address: z.string().trim().min(1, "Address is required"),
    latitude: z.coerce.number({ message: "Latitude must be a valid number" }),
    longitude: z.coerce.number({ message: "Longitude must be a valid number" }),
    photo: z.string().optional(),
    email: z.string().email("Email must be a valid email address").optional().or(z.literal("")),
    website: z.string().url("Website must be a valid URL").optional().or(z.literal("")),
});